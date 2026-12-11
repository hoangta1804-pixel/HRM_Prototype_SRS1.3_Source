-- HRM M26 / PAY-1.0 Candidate — PostgreSQL 15+ reference DDL.
-- DESIGN PROPOSAL ONLY. This file has NOT been applied to a database.
-- Exactly 11 logical entities DATA-60..DATA-70. Existing employee/IAM/helpdesk
-- tables are external dependencies; authoritative FK mappings must be added
-- after reviewing the host HRM schema. No production access policy is granted.
-- All timestamps are instants; business dates/months use Asia/Ho_Chi_Minh.
-- Monetary API values are canonical integer VND strings. Storage uses
-- numeric(20,0) or validated canonical strings inside JSONB. Never float/double.
-- Structural CHECKs do not establish cross-table ownership, legal approvals,
-- complete batch totals, immutable history or transactional publication.

BEGIN;
CREATE SCHEMA IF NOT EXISTS hrm_payroll;
REVOKE ALL ON SCHEMA hrm_payroll FROM PUBLIC;

-- Required for equality + range exclusion below; DBA must approve/install it.
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- DATA-60 — Shared owner registry for BOTH M25 and M26, not two independent locks.
CREATE TABLE hrm_payroll.payroll_scope (
    scope_id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL,
    legal_entity_id text NOT NULL,
    pay_group_id text NOT NULL,
    period date NOT NULL CHECK (EXTRACT(DAY FROM period) = 1),
    mode text NOT NULL CHECK (mode IN ('INTERNAL','EXTERNAL')),
    current_run_id uuid,
    row_version bigint NOT NULL DEFAULT 1 CHECK (row_version >= 1),
    created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by_subject text NOT NULL,
    UNIQUE (tenant_id, scope_id),
    UNIQUE (tenant_id, legal_entity_id, pay_group_id, period)
);
COMMENT ON TABLE hrm_payroll.payroll_scope IS 'DATA-60; BR-71. current_run_id means the currently published internal run, not a new draft. Mode change requires approved cutover and reconciliation.';

-- DATA-61 — Immutable salary terms, kept separate from period-specific facts.
CREATE TABLE hrm_payroll.salary_profile (
    profile_id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL,
    legal_entity_id text NOT NULL,
    pay_group_id text NOT NULL,
    employee_id text NOT NULL,
    version integer NOT NULL CHECK (version >= 1),
    effective_from date NOT NULL,
    effective_to date,
    effective_range daterange GENERATED ALWAYS AS
      (daterange(effective_from, effective_to, '[)')) STORED,
    lifecycle_state text NOT NULL DEFAULT 'DRAFT'
      CHECK (lifecycle_state IN ('DRAFT','ACTIVE','SUPERSEDED')),
    monthly_salary numeric(20,0) NOT NULL CHECK (monthly_salary >= 0),
    terms_json jsonb NOT NULL CHECK (jsonb_typeof(terms_json) = 'object'),
    terms_hash text NOT NULL CHECK (terms_hash ~ '^[a-f0-9]{64}$'),
    approval_evidence_ref text NOT NULL,
    supersedes_profile_id uuid,
    row_version bigint NOT NULL DEFAULT 1 CHECK (row_version >= 1),
    created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by_subject text NOT NULL,
    created_by_employee_id text NOT NULL,
    activated_at timestamptz,
    activated_by_subject text,
    UNIQUE (tenant_id, profile_id),
    UNIQUE (tenant_id, legal_entity_id, employee_id, version),
    CHECK (effective_to IS NULL OR effective_to > effective_from),
    CHECK (supersedes_profile_id IS NULL OR supersedes_profile_id <> profile_id),
    CHECK (COALESCE(jsonb_typeof(terms_json->'regularSalary') = 'string'
      AND terms_json->>'regularSalary' = monthly_salary::text, false)),
    CHECK (NOT (terms_json ?| ARRAY[
      'period','insuranceMonth','paymentDate','paidMinutes','scheduledMinutes',
      'overtimeMinutes','normalNightMinutes','taxableBonus','taxableAllowance',
      'reimbursement','advanceRepayment','damageDeduction','otherDeduction',
      'sourceSnapshotRef','sourceApproved'])),
    FOREIGN KEY (tenant_id, supersedes_profile_id)
      REFERENCES hrm_payroll.salary_profile(tenant_id, profile_id),
    EXCLUDE USING gist (
      tenant_id WITH =, legal_entity_id WITH =, employee_id WITH =,
      effective_range WITH &&
    ) WHERE (lifecycle_state = 'ACTIVE')
);
COMMENT ON TABLE hrm_payroll.salary_profile IS 'DATA-61; BR-72/74. [from,to) effective dates; no overlapping ACTIVE terms per employee/legal entity. Once referenced, terms/effective dates/hash cannot change. A schedule correction supersedes old intervals and inserts approved replacement intervals atomically; history stays immutable.';

-- DATA-62 — Parameter content is append-only once created; reviews are metadata.
CREATE TABLE hrm_payroll.payroll_policy_version (
    tenant_id uuid NOT NULL,
    policy_id text NOT NULL,
    version integer NOT NULL CHECK (version >= 1),
    state text NOT NULL DEFAULT 'DRAFT_DEMO'
      CHECK (state IN ('DRAFT_DEMO','PENDING_REVIEW','APPROVED','RETIRED')),
    legal_approval_state text NOT NULL DEFAULT 'PENDING_REVIEW'
      CHECK (legal_approval_state IN ('PENDING_REVIEW','APPROVED','REJECTED')),
    currency text NOT NULL DEFAULT 'VND' CHECK (currency = 'VND'),
    parameters_json jsonb NOT NULL CHECK (jsonb_typeof(parameters_json) = 'object'),
    source_refs jsonb NOT NULL CHECK
      (jsonb_typeof(source_refs) = 'array' AND jsonb_array_length(source_refs) > 0),
    checksum text NOT NULL CHECK (checksum ~ '^[a-f0-9]{64}$'),
    row_version bigint NOT NULL DEFAULT 1 CHECK (row_version >= 1),
    created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    maker_subject text NOT NULL,
    maker_employee_id text NOT NULL,
    approved_at timestamptz,
    approver_subject text,
    approver_employee_id text,
    approval_evidence_refs jsonb,
    PRIMARY KEY (tenant_id, policy_id, version),
    CHECK (state <> 'APPROVED' OR
      (legal_approval_state = 'APPROVED' AND approved_at IS NOT NULL
       AND approver_subject IS NOT NULL AND approver_employee_id IS NOT NULL
       AND approver_subject <> maker_subject
       AND approver_employee_id <> maker_employee_id
       AND approval_evidence_refs IS NOT NULL))
);
COMMENT ON TABLE hrm_payroll.payroll_policy_version IS 'DATA-62; BR-73/76/77/78. Rule dates are separately defined for PIT payment date, insurance month and work period inside parameters_json. Approval flags are server decisions, never body claims; this demo engine still blocks production.';

-- DATA-63 — Work period is on scope; insurance month/payment date are explicit.
CREATE TABLE hrm_payroll.payroll_run (
    run_id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL,
    scope_id uuid NOT NULL,
    revision integer NOT NULL CHECK (revision >= 1),
    state text NOT NULL DEFAULT 'DRAFT' CHECK (state IN (
      'DRAFT','SNAPSHOTTED','CALCULATING','CALCULATION_FAILED','CALCULATED',
      'SUBMITTED','RETURNED','APPROVED','PUBLISHED','SUPERSEDED','CANCELLED')),
    purpose text NOT NULL DEFAULT 'DEMO' CHECK (purpose = 'DEMO'),
    insurance_month date NOT NULL CHECK (EXTRACT(DAY FROM insurance_month) = 1),
    payment_date date NOT NULL,
    policy_id text NOT NULL,
    policy_version integer NOT NULL,
    maker_subject text NOT NULL,
    maker_employee_id text NOT NULL,
    row_version bigint NOT NULL DEFAULT 1 CHECK (row_version >= 1),
    input_hash text CHECK (input_hash ~ '^[a-f0-9]{64}$'),
    result_hash text CHECK (result_hash ~ '^[a-f0-9]{64}$'),
    engine_version text,
    calculation_valid boolean,
    totals_json jsonb,
    approved_result_hash text CHECK (approved_result_hash ~ '^[a-f0-9]{64}$'),
    created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (tenant_id, run_id),
    UNIQUE (tenant_id, run_id, revision),
    UNIQUE (tenant_id, scope_id, run_id),
    UNIQUE (tenant_id, scope_id, revision),
    FOREIGN KEY (tenant_id, scope_id)
      REFERENCES hrm_payroll.payroll_scope(tenant_id, scope_id),
    FOREIGN KEY (tenant_id, policy_id, policy_version)
      REFERENCES hrm_payroll.payroll_policy_version(tenant_id, policy_id, version),
    CHECK ((calculation_valid IS TRUE AND totals_json IS NOT NULL
            AND jsonb_typeof(totals_json) = 'object' AND result_hash IS NOT NULL)
       OR (calculation_valid IS DISTINCT FROM TRUE AND totals_json IS NULL)),
    CHECK (state NOT IN ('CALCULATED','SUBMITTED','APPROVED','PUBLISHED','SUPERSEDED')
       OR calculation_valid IS TRUE),
    CHECK (state NOT IN ('APPROVED','PUBLISHED','SUPERSEDED')
       OR (approved_result_hash IS NOT NULL AND approved_result_hash = result_hash))
);
CREATE UNIQUE INDEX payroll_one_working_revision
    ON hrm_payroll.payroll_run(tenant_id, scope_id)
    WHERE state IN ('DRAFT','SNAPSHOTTED','CALCULATING','CALCULATION_FAILED',
                    'CALCULATED','SUBMITTED','RETURNED','APPROVED');
ALTER TABLE hrm_payroll.payroll_scope ADD CONSTRAINT payroll_scope_current_run_fk
    FOREIGN KEY (tenant_id, scope_id, current_run_id)
    REFERENCES hrm_payroll.payroll_run(tenant_id, scope_id, run_id)
    DEFERRABLE INITIALLY DEFERRED;
COMMENT ON TABLE hrm_payroll.payroll_run IS 'DATA-63; BR-71/80/81/82. One active draft/review branch per scope; current published run stays current during revision preparation. For RETURNED/FAILED correction, cancel old working branch in the same transaction that creates the next revision. No Paid state in M26 MVP.';

-- DATA-64 — A single sealed revision snapshot, never re-read mutable source data.
CREATE TABLE hrm_payroll.payroll_snapshot (
    snapshot_id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL,
    run_id uuid NOT NULL,
    source_snapshot_ref text NOT NULL,
    source_version bigint NOT NULL CHECK (source_version >= 1),
    salary_profile_refs jsonb NOT NULL CHECK
      (jsonb_typeof(salary_profile_refs) = 'array' AND jsonb_array_length(salary_profile_refs) > 0),
    period_input_sources jsonb NOT NULL CHECK
      (jsonb_typeof(period_input_sources) = 'array' AND jsonb_array_length(period_input_sources) > 0),
    period_inputs jsonb NOT NULL CHECK
      (jsonb_typeof(period_inputs) = 'array' AND jsonb_array_length(period_inputs) > 0),
    canonical_inputs text NOT NULL,
    input_hash text NOT NULL CHECK (input_hash ~ '^[a-f0-9]{64}$'),
    engine_version text NOT NULL,
    sealed_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    sealed_by_subject text NOT NULL,
    UNIQUE (tenant_id, snapshot_id),
    UNIQUE (tenant_id, run_id),
    FOREIGN KEY (tenant_id, run_id)
      REFERENCES hrm_payroll.payroll_run(tenant_id, run_id)
);
COMMENT ON TABLE hrm_payroll.payroll_snapshot IS 'DATA-64; BR-72. period_inputs holds approved period facts, separate from immutable salary_profile terms. JSON source references must be resolved, authorized and version-pinned by the server. canonical_inputs is sensitive; encrypt at rest, never log it. Canonicalization alone is not a signature.';

-- DATA-65 — Invalid results cannot provide payable numeric totals.
CREATE TABLE hrm_payroll.payroll_employee_result (
    result_id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL,
    run_id uuid NOT NULL,
    employee_id text NOT NULL,
    is_valid boolean NOT NULL,
    amounts_json jsonb,
    diagnostic_amounts_json jsonb,
    gross_earnings numeric(20,0),
    net_pay numeric(20,0),
    employer_cost numeric(20,0),
    errors jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(errors) = 'array'),
    warnings jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(warnings) = 'array'),
    input_hash text NOT NULL CHECK (input_hash ~ '^[a-f0-9]{64}$'),
    engine_version text NOT NULL,
    computed_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (tenant_id, result_id),
    UNIQUE (tenant_id, run_id, employee_id),
    UNIQUE (tenant_id, result_id, run_id, employee_id),
    FOREIGN KEY (tenant_id, run_id)
      REFERENCES hrm_payroll.payroll_run(tenant_id, run_id),
    CHECK ((is_valid AND jsonb_array_length(errors) = 0
       AND amounts_json IS NOT NULL AND jsonb_typeof(amounts_json) = 'object'
       AND gross_earnings IS NOT NULL AND gross_earnings >= 0
       AND net_pay IS NOT NULL AND net_pay >= 0
       AND employer_cost IS NOT NULL AND employer_cost >= 0)
     OR (NOT is_valid AND jsonb_array_length(errors) > 0
       AND amounts_json IS NULL AND gross_earnings IS NULL
       AND net_pay IS NULL AND employer_cost IS NULL)),
    CHECK (diagnostic_amounts_json IS NULL OR jsonb_typeof(diagnostic_amounts_json) = 'object')
);
COMMENT ON TABLE hrm_payroll.payroll_employee_result IS 'DATA-65; BR-73/80. Separate diagnostic amounts from valid payable amounts. Complete employee set and equality of JSON/columns/components/totals are transactional server invariants, not proved by this row CHECK.';

-- DATA-66 — Positive magnitude + explicit direction avoids ambiguous sign rules.
CREATE TABLE hrm_payroll.payroll_component (
    component_id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL,
    result_id uuid NOT NULL,
    component_code text NOT NULL,
    line_no integer NOT NULL CHECK (line_no >= 1),
    direction text NOT NULL CHECK (direction IN
      ('EARNING','REIMBURSEMENT','EMPLOYEE_DEDUCTION','EMPLOYER_COST','INFORMATION')),
    amount numeric(20,0) NOT NULL CHECK (amount >= 0),
    formula text NOT NULL,
    source_ref text,
    tax_treatment text NOT NULL CHECK (tax_treatment IN
      ('TAXABLE','EXEMPT_QUALIFYING_OT','REIMBURSEMENT','DEDUCTION','EMPLOYER_COST','NOT_APPLICABLE')),
    UNIQUE (tenant_id, component_id),
    UNIQUE (tenant_id, result_id, component_code, line_no),
    FOREIGN KEY (tenant_id, result_id)
      REFERENCES hrm_payroll.payroll_employee_result(tenant_id, result_id)
);
COMMENT ON TABLE hrm_payroll.payroll_component IS 'DATA-66; BR-75..79. Classification, formula and authoritative evidence remain required; a name such as allowance does not prove exemption or salary-base eligibility.';

-- DATA-67 — Immutable decision events, bound to exact revision and result hash.
CREATE TABLE hrm_payroll.payroll_decision (
    decision_id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL,
    run_id uuid NOT NULL,
    revision integer NOT NULL,
    action text NOT NULL CHECK (action IN ('SUBMIT','APPROVE','RETURN')),
    actor_subject text NOT NULL,
    actor_employee_id text NOT NULL,
    maker_subject_snapshot text NOT NULL,
    maker_employee_snapshot text NOT NULL,
    reviewed_hash text NOT NULL CHECK (reviewed_hash ~ '^[a-f0-9]{64}$'),
    reason text NOT NULL CHECK (char_length(reason) >= 10),
    decided_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (tenant_id, decision_id),
    FOREIGN KEY (tenant_id, run_id, revision)
      REFERENCES hrm_payroll.payroll_run(tenant_id, run_id, revision),
    CHECK (action <> 'APPROVE' OR
      (actor_subject <> maker_subject_snapshot AND actor_employee_id <> maker_employee_snapshot))
);
CREATE UNIQUE INDEX payroll_one_approval_per_revision
    ON hrm_payroll.payroll_decision(tenant_id, run_id, revision)
    WHERE action = 'APPROVE';
COMMENT ON TABLE hrm_payroll.payroll_decision IS 'DATA-67; BR-81. Actor/maker identity columns are server-filled from verified IAM and locked run. Equality to authoritative maker/current hash/valid state requires transaction; body fields are not trusted. Append-only decision log.';

-- DATA-68 — Exactly one CURRENT publication per scope + employee, not per run.
CREATE TABLE hrm_payroll.payslip_publication (
    publication_id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL,
    scope_id uuid NOT NULL,
    run_id uuid NOT NULL,
    result_id uuid NOT NULL,
    employee_id text NOT NULL,
    publication_version integer NOT NULL CHECK (publication_version >= 1),
    is_current boolean NOT NULL,
    supersedes_id uuid,
    result_hash text NOT NULL CHECK (result_hash ~ '^[a-f0-9]{64}$'),
    published_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    published_by_subject text NOT NULL,
    superseded_at timestamptz,
    row_version bigint NOT NULL DEFAULT 1 CHECK (row_version >= 1),
    UNIQUE (tenant_id, publication_id),
    UNIQUE (tenant_id, publication_id, scope_id, employee_id),
    UNIQUE (tenant_id, run_id, employee_id),
    UNIQUE (tenant_id, scope_id, employee_id, publication_version),
    FOREIGN KEY (tenant_id, scope_id, run_id)
      REFERENCES hrm_payroll.payroll_run(tenant_id, scope_id, run_id),
    FOREIGN KEY (tenant_id, result_id, run_id, employee_id)
      REFERENCES hrm_payroll.payroll_employee_result(tenant_id, result_id, run_id, employee_id),
    FOREIGN KEY (tenant_id, supersedes_id, scope_id, employee_id)
      REFERENCES hrm_payroll.payslip_publication(tenant_id, publication_id, scope_id, employee_id),
    CHECK (supersedes_id IS NULL OR supersedes_id <> publication_id),
    CHECK ((is_current AND superseded_at IS NULL)
        OR (NOT is_current AND superseded_at IS NOT NULL))
);
CREATE UNIQUE INDEX payroll_one_current_payslip
    ON hrm_payroll.payslip_publication(tenant_id, scope_id, employee_id)
    WHERE is_current;
CREATE INDEX payroll_employee_payslip_lookup
    ON hrm_payroll.payslip_publication(tenant_id, employee_id, published_at DESC);
COMMENT ON TABLE hrm_payroll.payslip_publication IS 'DATA-68; BR-82/83. Partial unique index enforces at most one current row; transaction must ensure the complete employee set and exactly one current row after publication. Publication is not proof of payment. Ownership comes from verified JWT to employee mapping.';

-- DATA-69 — Preserve old run and link the new draft. No silent replacement.
CREATE TABLE hrm_payroll.payroll_revision_link (
    revision_link_id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL,
    scope_id uuid NOT NULL,
    old_run_id uuid NOT NULL,
    new_run_id uuid NOT NULL,
    reason text NOT NULL CHECK (char_length(reason) >= 10),
    delta_json jsonb CHECK (delta_json IS NULL OR jsonb_typeof(delta_json) = 'object'),
    payment_handling_ref text,
    created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by_subject text NOT NULL,
    UNIQUE (tenant_id, revision_link_id),
    UNIQUE (tenant_id, new_run_id),
    FOREIGN KEY (tenant_id, scope_id, old_run_id)
      REFERENCES hrm_payroll.payroll_run(tenant_id, scope_id, run_id),
    FOREIGN KEY (tenant_id, scope_id, new_run_id)
      REFERENCES hrm_payroll.payroll_run(tenant_id, scope_id, run_id),
    CHECK (old_run_id <> new_run_id)
);
COMMENT ON TABLE hrm_payroll.payroll_revision_link IS 'DATA-69; BR-84. New revision must be greater than old and acyclic, checked under the scope lock. Signed delta JSON is explanatory, not a bank instruction. Actual paid corrections are outside the reference-engine MVP.';

-- DATA-70 — Shared operation ledger for commands, jobs, exports, query links
-- and audit metadata. Sensitive response replay is encrypted, not in audit JSON.
CREATE TABLE hrm_payroll.payroll_operation_record (
    operation_id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL,
    scope_id uuid,
    run_id uuid,
    publication_id uuid,
    record_kind text NOT NULL CHECK
      (record_kind IN ('COMMAND','JOB','EXPORT','QUERY','AUDIT')),
    actor_subject text NOT NULL,
    actor_employee_id text,
    action text NOT NULL,
    object_type text NOT NULL,
    object_id text NOT NULL,
    idempotency_scope_key text NOT NULL,
    idempotency_key text,
    payload_hash text NOT NULL CHECK (payload_hash ~ '^[a-f0-9]{64}$'),
    state text NOT NULL CHECK
      (state IN ('RECEIVED','QUEUED','RUNNING','SUCCEEDED','FAILED','RECORDED')),
    row_version bigint NOT NULL DEFAULT 1 CHECK (row_version >= 1),
    result_ref jsonb CHECK (result_ref IS NULL OR jsonb_typeof(result_ref) = 'object'),
    response_status smallint CHECK (response_status BETWEEN 100 AND 599),
    response_ciphertext bytea,
    export_manifest jsonb CHECK (export_manifest IS NULL OR jsonb_typeof(export_manifest) = 'object'),
    ticket_ref text,
    reason text,
    correlation_id uuid NOT NULL,
    created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at timestamptz,
    UNIQUE (tenant_id, operation_id),
    FOREIGN KEY (tenant_id, scope_id)
      REFERENCES hrm_payroll.payroll_scope(tenant_id, scope_id),
    FOREIGN KEY (tenant_id, run_id)
      REFERENCES hrm_payroll.payroll_run(tenant_id, run_id),
    FOREIGN KEY (tenant_id, scope_id, run_id)
      REFERENCES hrm_payroll.payroll_run(tenant_id, scope_id, run_id),
    FOREIGN KEY (tenant_id, publication_id)
      REFERENCES hrm_payroll.payslip_publication(tenant_id, publication_id),
    CHECK (run_id IS NULL OR scope_id IS NOT NULL),
    CHECK (record_kind NOT IN ('JOB','EXPORT') OR (run_id IS NOT NULL AND scope_id IS NOT NULL)),
    CHECK (record_kind <> 'QUERY' OR publication_id IS NOT NULL),
    CHECK (idempotency_key IS NULL OR char_length(idempotency_key) BETWEEN 16 AND 128),
    CHECK (record_kind <> 'AUDIT' OR
      (state = 'RECORDED' AND response_ciphertext IS NULL
       AND export_manifest IS NULL AND ticket_ref IS NULL))
);
CREATE UNIQUE INDEX payroll_idempotency_key
    ON hrm_payroll.payroll_operation_record
      (tenant_id, actor_subject, idempotency_scope_key, action, idempotency_key)
    WHERE idempotency_key IS NOT NULL;
CREATE UNIQUE INDEX payroll_one_live_calculation_job
    ON hrm_payroll.payroll_operation_record(tenant_id, scope_id)
    WHERE record_kind = 'JOB' AND action = 'CALCULATE'
      AND state IN ('QUEUED','RUNNING');
COMMENT ON TABLE hrm_payroll.payroll_operation_record IS 'DATA-70; BR-85/86. Idempotency scope is server derived. Audit rows contain references/hashes only, not canonical salary input or plaintext response bodies. Jobs/exports/query records require salary access; security readers need a restricted audit projection. QUERY links existing FR-HRM-141 helpdesk rather than inventing another ticket master.';

-- Deny-by-default bootstrap. NO allow policy is created in this proposal.
-- Production runtime MUST NOT be the owner, superuser, or BYPASSRLS role.
-- FORCE RLS does not constrain superusers/BYPASSRLS; REVOKE TRUNCATE and direct
-- SQL access from runtime/client roles as part of the reviewed privilege plan.
DO $$
DECLARE table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'payroll_scope','salary_profile','payroll_policy_version','payroll_run',
    'payroll_snapshot','payroll_employee_result','payroll_component',
    'payroll_decision','payslip_publication','payroll_revision_link',
    'payroll_operation_record'
  ] LOOP
    EXECUTE format('ALTER TABLE hrm_payroll.%I ENABLE ROW LEVEL SECURITY', table_name);
    EXECUTE format('ALTER TABLE hrm_payroll.%I FORCE ROW LEVEL SECURITY', table_name);
    EXECUTE format('REVOKE ALL ON hrm_payroll.%I FROM PUBLIC', table_name);
  END LOOP;
END $$;

COMMIT;

-- TODO before execution/deployment, not claimed complete:
-- 1. Map authoritative tenant/employee/legal entity/pay group/IAM foreign keys.
-- 2. Add reviewed access policies, command service privileges and immutable-row
--    triggers/stored commands; do not add permissive USING(true) policies.
-- 3. Implement atomic full-publication and paid-month/history checks under locks.
-- 4. Verify migrations, exclusion constraints, RLS and retry behavior on PG15+.
-- 5. Define encryption, key access, retention and backup/restore with DPO/CISO.
