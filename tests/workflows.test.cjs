'use strict';

// Integration tests execute the shipped modules and the real app event dispatcher.
// The tiny DOM shim supplies only browser surfaces; no workflow logic is copied here.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');

const dist = path.join(__dirname, '..', 'dist');
const plain = value => JSON.parse(JSON.stringify(value));

function boot() {
  const nodes = new Map(), listeners = {}, errors = [], storage = new Map();
  function node() {
    return {
      innerHTML: '', style: {}, children: [], dataset: {}, isConnected: true,
      append(child) { this.children.push(child); },
      setAttribute() {}, focus() {}, click() {}, remove() {},
      querySelector() { return null; }, querySelectorAll() { return []; }
    };
  }
  const document = {
    title: '', body: node(), activeElement: null,
    getElementById(id) { if (!nodes.has(id)) nodes.set(id, node()); return nodes.get(id); },
    createElement: node,
    querySelector() { return null; },
    addEventListener(type, fn) { (listeners[type] ||= []).push(fn); }
  };
  const context = vm.createContext({
    document, location: { hash: '#/dashboard' },
    localStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) },
    console: { log() {}, warn() {}, error: (...args) => errors.push(args.map(String).join(' ')) },
    structuredClone, Date, Intl, URL, Blob, crypto: webcrypto,
    setTimeout() { return 1; }, clearTimeout() {},
    FormData: class { constructor(form) { this.values = form.values; } get(key) { return this.values[key] ?? null; } },
    addEventListener() {}, scrollTo() {}
  });
  context.window = context;
  for (const file of ['ops.js', 'talent.js', 'governance.js', 'core.js', 'traceability.js', 'app.js']) {
    vm.runInContext(fs.readFileSync(path.join(dist, file), 'utf8'), context, { filename: file });
  }
  const C = context.HRM;
  function click(action, data = {}) {
    const el = { dataset: { action, ...data }, disabled: false };
    el.closest = () => el;
    for (const fn of listeners.click || []) fn({ target: el, preventDefault() {} });
    assert.deepEqual(errors, [], 'No swallowed app/action exception');
  }
  function form(name, values) {
    const el = { dataset: { form: name }, values, reportValidity: () => true };
    el.closest = () => el;
    for (const fn of listeners.submit || []) fn({ target: el, preventDefault() {} });
    assert.deepEqual(errors, [], 'No swallowed app/form exception');
  }
  return {
    C, ctx: context, nodes, errors, storage, click, form,
    role(value) { C.state.currentRole = value; },
    decide(request, decision = 'approved', reason = 'Đã kiểm tra bằng chứng và phạm vi yêu cầu.') {
      form('core-approval', { id: request.id, decision, reason });
    },
    request(type, relatedId) { return C.state.requests.find(r => r.type === type && (!relatedId || r.relatedId === relatedId) && r.status === 'pending'); }
  };
}

test('1. Full app boots; all route/role combinations render and real modal close actions resolve', () => {
  const app = boot(), { C, ctx } = app;
  assert.equal(C.user().id, 'E001');
  assert.equal(C.state.goals.length, 3);
  assert.ok(C.state.tasks.length >= 5);
  assert.ok(C.state.gov.dsrs.length > 0);
  assert.match(app.nodes.get('app').innerHTML, /Prototype · Dữ liệu mẫu/);
  const payslipGate = ctx.HRMOps.views.payslip(C);
  assert.match(payslipGate, /Mô phỏng xác thực thành công/);
  assert.match(payslipGate, /Không yêu cầu mật khẩu hoặc mã OTP thật/);
  assert.doesNotMatch(payslipGate, /type=["']password["']/);
  for (const role of ['employee', 'manager', 'hr', 'dpo', 'security', 'executive']) {
    app.role(role);
    for (const route of Object.keys(C.routeInfo)) {
      ctx.location.hash = '#/' + route;
      C.render();
      assert.doesNotMatch(app.nodes.get('app').innerHTML, /Không thể mở màn hình/);
    }
  }
  app.role('employee');
  app.click('ops-task-detail', { id: 'TK001' });
  assert.match(app.nodes.get('modal-root').innerHTML, /Trần Anh Thư/);
  assert.doesNotMatch(app.nodes.get('modal-root').innerHTML, /Lê Anh Thư|modal-close/);
  app.click('app-close');
  assert.equal(app.nodes.get('modal-root').innerHTML, '');
  C.save();
  const stored = JSON.parse(app.storage.get('hrm-srs13-prototype-v1'));
  assert.equal(stored.currentRole, 'employee');
  assert.deepEqual(app.errors, []);
});

test('2. Checkout is idempotent, independent of unfinished tasks, and blocked for an authoritative external source', () => {
  const app = boot(), { C } = app;
  const tasks = plain(C.state.tasks), oldEvents = C.state.attendance.events.length;
  app.click('ops-checkout');
  assert.equal(C.state.attendance.outTime, '17:30');
  assert.equal(C.state.attendance.events.length, oldEvents + 1);
  assert.deepEqual(plain(C.state.tasks), tasks, 'Checkout never auto-completes or blocks on tasks');
  app.click('ops-checkout');
  assert.equal(C.state.attendance.events.length, oldEvents + 1);
  const other = boot();
  other.role('hr');
  other.form('ops-attendance-source', { source: 'EXTERNAL_READONLY' });
  other.role('employee');
  const snapshot = plain(other.C.state.attendance);
  other.click('ops-checkout');
  assert.deepEqual(plain(other.C.state.attendance), snapshot);
});

test('3. Leave reserves capacity on submission, rejects overlap/excess, and consumes it exactly once after approval', () => {
  const app = boot(), { C, ctx } = app;
  const balance = () => plain(ctx.HRMOps.balance(C));
  assert.deepEqual(balance(), { opening: 12, used: 4, reserved: 2, available: 6 });
  app.form('ops-leave', { start: '2026-12-14', end: '2026-12-15', type: 'annual', reason: 'Kế hoạch nghỉ cá nhân mẫu.' });
  const leave = C.state.leaves[0], request = app.request('leave', leave.id);
  assert.equal(leave.days, 2);
  assert.deepEqual(balance(), { opening: 12, used: 4, reserved: 4, available: 4 });
  const count = C.state.leaves.length;
  app.form('ops-leave', { start: '2026-12-15', end: '2026-12-16', type: 'annual', reason: 'Đơn chồng ngày cần chặn.' });
  app.form('ops-leave', { start: '2026-12-21', end: '2026-12-31', type: 'annual', reason: 'Đơn vượt số dư cần chặn.' });
  assert.equal(C.state.leaves.length, count);
  app.role('manager'); app.decide(request);
  assert.equal(leave.status, 'approved');
  assert.deepEqual(balance(), { opening: 12, used: 6, reserved: 2, available: 4 });
  app.decide(request);
  assert.equal(C.state.leaveLedger.used, 6);
});

test('4. Withdraw releases a hold; cancelling approved leave refunds only after a new independent decision', () => {
  const app = boot(), { C, ctx } = app;
  app.click('ops-leave-withdraw', { id: 'LV001' });
  assert.equal(ctx.HRMOps.balance(C).reserved, 0);
  assert.equal(C.state.leaveLedger.used, 4);
  const original = C.state.leaves.find(l => l.id === 'LV002');
  app.click('ops-leave-withdraw', { id: original.id });
  const cancellation = app.request('leave_cancel', original.id);
  assert.ok(cancellation);
  assert.equal(original.status, 'approved');
  assert.equal(original.cancelPending, true);
  assert.equal(C.state.leaveLedger.used, 4, 'Requesting cancellation is not a refund');
  app.click('ops-leave-withdraw', { id: original.id });
  assert.equal(C.state.requests.filter(r => r.type === 'leave_cancel').length, 1);
  app.role('manager'); app.decide(cancellation);
  assert.equal(original.status, 'cancelled');
  assert.equal(C.state.leaveLedger.used, 2);
  app.decide(cancellation);
  assert.equal(C.state.leaveLedger.used, 2, 'Repeated decision cannot refund twice');
});

test('5. Unified approval enforces both requester separation and configured authority', () => {
  const app = boot(), { C } = app;
  const leave = app.request('leave');
  app.decide(leave);
  assert.equal(leave.status, 'pending');
  app.role('security'); app.decide(leave);
  assert.equal(leave.status, 'pending');
  app.role('manager');
  app.form('talent-probation', { name: 'Nhân sự thử việc mẫu', recommendation: 'Đạt yêu cầu' });
  const request = app.request('probation');
  assert.equal(request.requesterId, C.user().id);
  app.decide(request);
  assert.equal(request.status, 'pending');
  app.role('hr'); app.decide(request);
  assert.equal(request.status, 'approved');
});

test('6. Task acceptance enables versioned goal/IDP evidence without changing performance scores or progress', () => {
  const app = boot(), { C } = app;
  const task = C.state.tasks.find(t => t.id === 'TK001');
  const scores = plain({ self: C.state.selfReview, manager: C.state.reviewDraft, progress: C.state.goals.map(g => g.progress) });
  app.form('talent-evidence', { kind: 'goal', id: 'G01', task: task.id });
  assert.equal(C.state.goals[0].evidence.length, 0, 'Unaccepted task cannot be used');
  app.form('ops-task-submit', { id: task.id, evidence: 'Bản bàn giao hành trình onboarding đã hoàn tất.' });
  assert.equal(task.status, 'submitted');
  app.role('hr'); app.decide(app.request('task', task.id));
  assert.equal(task.status, 'submitted', 'Only assigned reviewer can accept');
  app.role('manager'); app.decide(app.request('task', task.id));
  assert.equal(task.status, 'accepted');
  assert.equal(task.acceptedVersion, 1);
  app.role('employee');
  app.form('talent-evidence', { kind: 'goal', id: 'G01', task: task.id });
  app.form('talent-evidence', { kind: 'goal', id: 'G01', task: task.id });
  app.form('talent-evidence', { kind: 'idp', id: 'IDP01', task: task.id });
  assert.equal(C.state.goals[0].evidence.length, 1);
  assert.equal(C.state.idpActivities[0].evidence.length, 1);
  assert.equal(C.state.goals[0].evidence[0].linkId, C.state.idpActivities[0].evidence[0].linkId);
  assert.equal(C.state.goals[0].evidence[0].version, 1);
  assert.deepEqual(plain({ self: C.state.selfReview, manager: C.state.reviewDraft, progress: C.state.goals.map(g => g.progress) }), scores);
});

test('7. Timesheets reject overlap/zero duration, lock submitted rows, and never rewrite attendance', () => {
  const app = boot(), { C } = app;
  const attendance = plain(C.state.attendance), initial = C.state.timeEntries.length;
  const data = { date: '2026-12-03', taskId: 'TK001', note: 'Hoàn thiện tài liệu đã giao.' };
  app.form('ops-time', { ...data, start: '10:00', end: '11:00' });
  app.form('ops-time', { ...data, start: '13:00', end: '13:00' });
  assert.equal(C.state.timeEntries.length, initial);
  app.form('ops-time', { ...data, start: '13:00', end: '14:30' });
  assert.equal(C.state.timeEntries.length, initial + 1);
  assert.equal(C.state.timeEntries.at(-1).minutes, 90);
  app.click('ops-time-submit');
  const request = app.request('timesheet');
  app.form('ops-time', { ...data, start: '15:00', end: '16:00' });
  app.click('ops-time-delete', { id: C.state.timeEntries[0].id });
  app.click('ops-time-submit');
  assert.equal(C.state.timeEntries.length, initial + 1);
  assert.equal(C.state.requests.filter(r => r.type === 'timesheet').length, 1);
  app.role('manager'); app.decide(request);
  assert.equal(C.state.timeStatus, 'approved');
  assert.ok(C.state.timeEntries.every(e => e.status === 'approved'));
  assert.deepEqual(plain(C.state.attendance), attendance);
});

test('8. Payroll source exceptions block locking; independent approval and retry preserve one immutable batch', () => {
  const app = boot(), { C } = app;
  app.role('hr');
  assert.match(app.ctx.HRMOps.views.payroll(C), /“Điều hành”/);
  app.click('ops-payroll-lock');
  assert.equal(C.state.payroll.status, 'open');
  app.form('ops-payroll-source', { source: 'EXTERNAL_READONLY', confirmed: 'on', resolved: 'on', mapped: 'on' });
  app.click('ops-payroll-lock');
  assert.equal(C.state.payroll.status, 'locked');
  app.form('ops-payroll-source', { source: 'HRM_DIRECT' });
  assert.equal(C.state.payroll.source, 'EXTERNAL_READONLY', 'Locked source snapshot cannot change');
  app.click('ops-payroll-send');
  assert.equal(C.state.payroll.batches.length, 0, 'Maker cannot approve own transfer');
  app.role('executive'); app.click('ops-payroll-send');
  assert.equal(C.state.payroll.batches.length, 1);
  const id = C.state.payroll.batches[0].id;
  app.click('ops-payroll-retry'); app.click('ops-payroll-retry');
  assert.equal(C.state.payroll.batches.length, 1);
  assert.equal(C.state.payroll.batches[0].id, id);
  assert.equal(C.state.payroll.batches[0].attempts, 3);
  assert.equal(C.state.payroll.status, 'sent');
});

test('9. Future offboarding does not deactivate early, and scheduled IAM revocation is independent of handover', () => {
  const app = boot(), { C } = app;
  app.form('core-offboard', { requestedDate: '2027-01-04', reason: 'Kế hoạch nghỉ việc mẫu để review quy trình.' });
  const offboard = C.state.offboarding;
  assert.equal(offboard.iamStatus, 'not_scheduled');
  assert.equal(C.state.profile.status, 'Active');
  app.role('hr');
  app.form('core-offboard-schedule', { lastWorkingDate: '2026-12-31', effectiveDate: '2027-01-04', basis: 'Quyết định mẫu đã xác minh căn cứ.' });
  assert.equal(offboard.lastWorkingDate, '2026-12-31');
  assert.equal(offboard.effectiveDate, '2027-01-04');
  assert.equal(offboard.iamStatus, 'scheduled');
  assert.equal(C.state.profile.status, 'Active');
  assert.ok(offboard.items.every(item => item.status === 'open'));
  app.role('security'); app.click('core-offboard-iam');
  assert.match(app.nodes.get('modal-root').innerHTML, /17h00/);
  app.click('core-offboard-iam-confirm');
  assert.equal(offboard.iamStatus, 'revoked');
  assert.ok(offboard.items.every(item => item.status === 'open'));
  assert.equal(C.state.profile.status, 'Active', 'Distinct future profile effective date remains respected');
});

test('10. Goal submission enforces 3–5 goals and 100%, then requires manager approval and freezes direct edits', () => {
  const app = boot(), { C } = app;
  const third = C.state.goals.pop();
  app.click('talent-goals-submit');
  assert.equal(C.state.goalPlanStatus, 'draft');
  C.state.goals.push(third);
  C.state.goals[0].weight = 39;
  app.click('talent-goals-submit');
  assert.equal(C.state.goalPlanStatus, 'draft');
  C.state.goals[0].weight = 40;
  app.click('talent-goals-submit');
  assert.equal(C.state.goalPlanStatus, 'pending');
  const request = app.request('goal');
  app.role('hr'); app.decide(request);
  assert.equal(request.status, 'pending', 'HR is not the configured goal approver');
  app.role('manager'); app.decide(request);
  assert.equal(C.state.goalPlanStatus, 'approved');
  app.role('employee');
  const goal = plain(C.state.goals[0]);
  app.form('talent-goal', { id: 'G01', title: 'Không được ghi đè bản đã duyệt', parent: 'Mẫu', metric: 'Mẫu', target: '100', weight: '40', due: '2027-06-30' });
  assert.deepEqual(plain(C.state.goals[0]), goal);
});

test('11. Unified inbox dispatches both compensation and probation requests to the talent decision handler', () => {
  const app = boot(), { C } = app;
  app.role('hr'); app.click('talent-reward-submit');
  const compensation = app.request('compensation');
  assert.ok(compensation, 'Talent creates compensation request, not a reward alias');
  app.decide(compensation);
  assert.equal(compensation.status, 'pending');
  app.role('executive'); app.decide(compensation);
  assert.equal(compensation.status, 'approved');
  assert.ok(C.state.rewardProposals.every(p => p.status === 'approved'));
  app.role('manager');
  app.form('talent-probation', { name: 'Ứng viên thử việc demo', recommendation: 'Đề xuất đạt thử việc sau rà soát.' });
  const probation = app.request('probation');
  assert.ok(probation);
  app.role('hr'); app.decide(probation);
  assert.equal(probation.status, 'approved');
});

test('12. DSR detail and decisions are scoped to owner/DPO; changing status never resets either deadline', () => {
  const app = boot(), { C } = app;
  app.form('gov-dsr-new', { right: 'delete', detail: 'Xin rà soát phạm vi dữ liệu cá nhân mẫu được xóa.' });
  const dsr = C.state.gov.dsrs[0], timing = plain({ receivedAt: dsr.receivedAt, responseDue: dsr.responseDue, executionDue: dsr.executionDue });
  assert.equal(dsr.ownerId, 'E001');
  assert.notEqual(dsr.responseDue, dsr.executionDue);
  app.role('manager'); app.click('gov-dsr-detail', { id: dsr.id });
  assert.equal(app.nodes.get('modal-root').innerHTML, '');
  app.form('gov-dsr-review', { id: dsr.id, status: 'completed', reason: 'Quản lý không có thẩm quyền xử lý DSR.' });
  assert.equal(dsr.status, 'received');
  app.role('dpo'); app.click('gov-dsr-detail', { id: dsr.id });
  assert.match(app.nodes.get('modal-root').innerHTML, /gov-dsr-review/);
  app.form('gov-dsr-review', { id: dsr.id, status: 'verifying', reason: 'Cần xác minh danh tính và phạm vi dữ liệu mẫu.' });
  assert.equal(dsr.status, 'verifying');
  app.form('gov-dsr-review', { id: dsr.id, status: 'completed', reason: 'Đã ghi nhận kết quả xử lý mô phỏng hợp lệ.' });
  assert.equal(dsr.status, 'completed');
  app.form('gov-dsr-review', { id: dsr.id, status: 'processing', reason: 'Không được ghi đè yêu cầu đã đóng trong demo.' });
  assert.equal(dsr.status, 'completed');
  assert.deepEqual(plain({ receivedAt: dsr.receivedAt, responseDue: dsr.responseDue, executionDue: dsr.executionDue }), timing);
});
