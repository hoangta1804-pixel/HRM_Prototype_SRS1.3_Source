/* v1.2.1 · PAY-UX-04 — Tách Dữ liệu kỳ khỏi Hồ sơ lương. Dữ liệu giả; bộ tính payroll-engine.js không đổi.
   - profiles: chỉ dữ liệu dài hạn + effectiveFrom/effectiveTo/history (mỗi lần lưu là một phiên bản theo ngày áp dụng).
   - periodInputs[YYYY-MM][mãNV]: {status CONFIRMED|UNCONFIRMED, origin MIGRATED|IMPORT, values, lines[] (sourceTxId)}.
   - Chuyển đổi dữ liệu cũ một lần, có chạy thử, có báo cáo trước/sau và hoàn tác; không chạm kỳ đã tạo.
   - Lập kỳ chỉ lấy dữ liệu của đúng kỳ; từ chối mã bản công của kỳ khác; kỳ chưa có nguồn để trống phút công.
   - Tính lương bị chặn khi có người thiếu nguồn công hoặc chính sách không phủ kỳ. */
(() => {
  'use strict';
  const P = window.HRMPayrollInternal;
  if (!P || P.__periodData) return;
  P.__periodData = true;
  const I = P.internals || {};
  const clone = v => v == null ? v : JSON.parse(JSON.stringify(v));
  const PERIOD_KEYS = ['scheduledMinutes', 'paidMinutes', 'unpaidWorkingDays', 'overtimeMinutes', 'taxableBonus', 'reimbursement', 'reimbursementEvidenceRef', 'advanceRepayment', 'advanceAuthorizationRef', 'sourceSnapshotRef', 'sourceApproved'];
  const LONG_KEYS = ['regularSalary', 'overtimeSalaryBasis', 'taxableAllowance', 'insuranceBase', 'insuranceRegion', 'taxResidency', 'dependentCount'];
  const VERSION_KEYS = ['effectiveFrom', 'effectiveTo', 'history', 'version', 'reason'];
  const MONEY_PERIOD = ['taxableBonus', 'reimbursement', 'advanceRepayment'];
  const OT_CODES = ['WEEKDAY', 'WEEKLY_REST', 'PUBLIC_HOLIDAY', 'NIGHT'];
  const emptyPeriod = () => ({ scheduledMinutes: null, paidMinutes: null, unpaidWorkingDays: 0, overtimeMinutes: { WEEKDAY: 0, WEEKLY_REST: 0, PUBLIC_HOLIDAY: 0, NIGHT: 0 }, taxableBonus: '0', reimbursement: '0', reimbursementEvidenceRef: '', advanceRepayment: '0', advanceAuthorizationRef: '', sourceSnapshotRef: '', sourceApproved: false });
  const periodOfRef = ref => { const m = /^ATT-DEMO-(\d{4})(0[1-9]|1[0-2])-/.exec(String(ref || '')); return m ? m[1] + '-' + m[2] : null; };
  const periodLabel = p => /^\d{4}-\d{2}$/.test(p || '') ? p.slice(5) + '/' + p.slice(0, 4) : String(p || '');
  const pick = (o, keys) => Object.fromEntries(keys.filter(k => k in o).map(k => [k, clone(o[k])]));
  const bounds = period => { const [y, m] = period.split('-').map(Number); const last = new Date(Date.UTC(y, m, 0)).getUTCDate(); return [period + '-01', period + '-' + String(last).padStart(2, '0')]; };
  const dayBefore = d => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() - 1); return x.toISOString().slice(0, 10); };
  const viDate = d => /^\d{4}-\d{2}-\d{2}$/.test(d || '') ? d.split('-').reverse().join('/') : '—';
  const sumMoney = (rows, keys) => rows.reduce((t, r) => keys.reduce((s, k) => s + BigInt(/^\d+$/.test(String(r[k] ?? '')) ? r[k] : '0'), t), 0n);
  const minutesOf = r => (Number.isInteger(r.paidMinutes) ? r.paidMinutes : 0) + OT_CODES.reduce((s, k) => s + (Number(r.overtimeMinutes?.[k]) || 0), 0);
  const rawState = C => I.init ? I.init(C) : C.state.payrollInternal;

  /* ---------- Chuyển đổi dữ liệu cũ ---------- */
  function summarize(groups) {
    const out = {};
    for (const [period, rows] of Object.entries(groups)) out[period] = { people: rows.length, minutes: rows.reduce((s, r) => s + minutesOf(r), 0), money: String(sumMoney(rows, MONEY_PERIOD)) };
    return out;
  }
  function plan(s) {
    const before = {}, after = {}, inputs = {}, pending = [];
    for (const p of s.profiles) {
      if (!PERIOD_KEYS.some(k => k in p)) continue;
      const values = pick(p, PERIOD_KEYS), period = periodOfRef(p.sourceSnapshotRef), key = period || 'Chưa rõ kỳ';
      (before[key] ||= []).push(values);
      if (period) {
        const existing = s.periodInputs?.[period]?.[p.employeeId];
        const entry = existing || { status: values.sourceApproved ? 'CONFIRMED' : 'UNCONFIRMED', origin: 'MIGRATED', values, lines: [{ sourceTxId: 'MIG-' + period.replace('-', '') + '-' + p.employeeId, kind: 'migration', at: '2026-12-18' }] };
        (inputs[period] ||= {})[p.employeeId] = entry; (after[key] ||= []).push(entry.values);
      } else { pending.push({ employeeId: p.employeeId, employeeName: p.employeeName, values }); (after[key] ||= []).push(values); }
    }
    const b = summarize(before), a = summarize(after);
    return { inputs, pending, report: { before: b, after: a, balanced: JSON.stringify(b) === JSON.stringify(a), people: s.profiles.length, pending: pending.length } };
  }
  function migrate(C, { dryRun = false } = {}) {
    const s = rawState(C);
    if (s.periodMigration?.done) return { ...clone(s.periodMigration.report), alreadyDone: true };
    const runsBefore = JSON.stringify(s.runs);
    const { inputs, pending, report } = plan(s);
    if (dryRun) return { ...report, dryRun: true };
    if (!s.profilesBeforeMigration) s.profilesBeforeMigration = clone(s.profiles);
    s.periodInputs ||= {};
    for (const [period, rows] of Object.entries(inputs)) for (const [id, entry] of Object.entries(rows)) (s.periodInputs[period] ||= {})[id] ||= entry;
    s.migrationPending = [...(s.migrationPending || []).filter(x => !pending.some(p => p.employeeId === x.employeeId)), ...pending];
    for (const p of s.profiles) {
      for (const k of PERIOD_KEYS) delete p[k];
      p.effectiveFrom ||= '2026-01-01'; if (!('effectiveTo' in p)) p.effectiveTo = null; p.history ||= []; p.version ||= 1; p.reason ||= 'Dữ liệu mẫu ban đầu';
    }
    if (JSON.stringify(s.runs) !== runsBefore) throw new Error('Chuyển đổi không được chạm kỳ đã tạo');
    s.periodMigration = { done: true, at: new Date().toISOString(), report };
    return clone(report);
  }
  function rollback(C) {
    const s = rawState(C);
    if (!s.profilesBeforeMigration) return false;
    s.profiles = clone(s.profilesBeforeMigration);
    for (const period of Object.keys(s.periodInputs || {})) { for (const [id, e] of Object.entries(s.periodInputs[period])) if (e.origin === 'MIGRATED') delete s.periodInputs[period][id]; if (!Object.keys(s.periodInputs[period]).length) delete s.periodInputs[period]; }
    s.migrationPending = []; delete s.profilesBeforeMigration;
    s.periodMigration = { done: false, rolledBack: true, at: new Date().toISOString() };
    return true;
  }
  // Chạy một lần khi mở bất kỳ màn/hành động nào của M26 (trừ khi đã hoàn tác có chủ ý).
  function ensure(C) {
    const s = rawState(C);
    s.periodInputs ||= {}; s.migrationPending ||= [];
    if (!s.periodMigration?.done && !s.periodMigration?.rolledBack) migrate(C);
    return s;
  }

  /* ---------- Hồ sơ dài hạn theo hiệu lực ---------- */
  function versionAt(profile, date) {
    if (!profile.effectiveFrom || profile.effectiveFrom <= date) return pick(profile, LONG_KEYS);
    const old = [...(profile.history || [])].reverse().find(h => h.effectiveFrom <= date && (!h.effectiveTo || h.effectiveTo >= date));
    return old ? clone(old.values) : pick(profile, LONG_KEYS);
  }
  function saveVersion(C, profile, values, effectiveFrom, reason) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(effectiveFrom || '')) return 'Chọn ngày áp dụng hợp lệ.';
    if (profile.effectiveFrom && effectiveFrom <= profile.effectiveFrom) return `Ngày áp dụng phải sau ngày bắt đầu của phiên bản hiện tại (${viDate(profile.effectiveFrom)}); không cho hai phiên bản chồng thời gian.`;
    if (String(reason || '').trim().length < 5) return 'Ghi căn cứ hoặc lý do thay đổi (ít nhất 5 ký tự).';
    profile.history ||= [];
    profile.history.push({ version: profile.version || 1, effectiveFrom: profile.effectiveFrom || null, effectiveTo: dayBefore(effectiveFrom), values: pick(profile, LONG_KEYS), reason: profile.reason || '', by: C.user().id, at: new Date().toISOString() });
    Object.assign(profile, clone(values));
    profile.effectiveFrom = effectiveFrom; profile.effectiveTo = null; profile.version = (profile.version || 1) + 1; profile.reason = String(reason).trim();
    return null;
  }
  // Phân đoạn lương theo phiên bản hồ sơ; ngày giáp ranh thuộc phiên bản mới. days: [{date, minutes}].
  function salarySegments(profile, days) {
    const versions = [...(profile.history || []).map(h => ({ from: h.effectiveFrom || '0000-01-01', salary: h.values.regularSalary })), { from: profile.effectiveFrom || '0000-01-01', salary: profile.regularSalary }].sort((a, b) => a.from.localeCompare(b.from));
    const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date)), out = [];
    if (!sorted.length) return out;
    const [first, lastDay] = bounds(sorted[0].date.slice(0, 7));
    for (const d of sorted) {
      const v = [...versions].reverse().find(x => x.from <= d.date); if (!v) continue;
      const last = out.at(-1);
      if (last && last.__from === v.from) last.paidMinutes += d.minutes;
      else out.push({ startDate: v.from > first ? v.from : first, endDate: lastDay, monthlySalary: v.salary, paidMinutes: d.minutes, __from: v.from });
    }
    out.forEach((s, i) => { if (i < out.length - 1) s.endDate = dayBefore(out[i + 1].startDate); });
    return out.map(({ __from, ...s }) => s);
  }

  /* ---------- Nhập phát sinh kỳ ---------- */
  const IMPORT_FIELDS = [...PERIOD_KEYS.filter(k => k !== 'overtimeMinutes'), ...OT_CODES.map(k => 'ot.' + k)];
  const normMoney = v => { const s = String(v ?? '').trim(); if (/^\d{1,3}(\.\d{3})+$/.test(s)) return s.replace(/\./g, ''); return /^(0|[1-9]\d{0,17})$/.test(s) ? s : null; };
  function importLines(C, period, lines) {
    const s = ensure(C), result = { added: 0, duplicates: 0, errors: [] };
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(period || '')) { result.errors.push({ index: -1, message: 'Kỳ phải có dạng YYYY-MM.' }); return result; }
    const book = (s.periodInputs[period] ||= {});
    (lines || []).forEach((line, index) => {
      const err = m => result.errors.push({ index, row: index + 1, field: line?.field, message: m });
      if (!line || !String(line.sourceTxId || '').trim()) return err('Thiếu mã giao dịch nguồn (sourceTxId).');
      if (!s.profiles.some(p => p.employeeId === line.employeeId)) return err('Mã nhân viên không có trong hồ sơ lương.');
      if (!IMPORT_FIELDS.includes(line.field)) return err('Cột không được nhập ở dữ liệu kỳ: ' + line.field);
      const dup = Object.values(book).some(e => e.lines.some(x => x.sourceTxId === line.sourceTxId));
      if (dup) { result.duplicates++; return; }
      let value = line.value;
      if (['scheduledMinutes', 'paidMinutes', 'unpaidWorkingDays'].includes(line.field) || line.field.startsWith('ot.')) { if (!/^\d+$/.test(String(value)) || Number(value) > 1000000) return err('Số phút/ngày phải là số nguyên không âm.'); value = Number(value); }
      else if (MONEY_PERIOD.includes(line.field)) { value = normMoney(value); if (value === null) return err('Số tiền phải là VND nguyên không âm.'); }
      else if (line.field === 'sourceApproved') value = value === true || value === 'true' || value === 'on';
      else if (line.field === 'sourceSnapshotRef') { const rp = periodOfRef(value); if (rp && rp !== period) return err(`Mã bản công ${value} thuộc kỳ ${periodLabel(rp)}, không dùng cho kỳ ${periodLabel(period)}`); value = String(value); }
      else value = String(value ?? '');
      const entry = (book[line.employeeId] ||= { status: 'UNCONFIRMED', origin: 'IMPORT', values: emptyPeriod(), lines: [] });
      if (line.field.startsWith('ot.')) entry.values.overtimeMinutes[line.field.slice(3)] = value;
      else if (MONEY_PERIOD.includes(line.field)) entry.values[line.field] = String(BigInt(entry.values[line.field] || '0') + BigInt(value));
      else entry.values[line.field] = value;
      if (line.field === 'sourceApproved') entry.status = value ? 'CONFIRMED' : 'UNCONFIRMED';
      entry.lines.push({ sourceTxId: String(line.sourceTxId), field: line.field, at: new Date().toISOString(), by: C.user().id });
      result.added++;
    });
    return result;
  }

  /* ---------- Lập kỳ và chặn tính ---------- */
  const noSource = e => e.paidMinutes == null || e.scheduledMinutes == null || !e.sourceSnapshotRef;
  function employeesFor(C, period) {
    const s = ensure(C), book = s.periodInputs[period] || {}, start = period + '-01';
    return s.profiles.map(p => {
      const base = clone(p); for (const k of VERSION_KEYS) delete base[k];
      Object.assign(base, versionAt(p, start));
      const entry = book[p.employeeId];
      Object.assign(base, entry ? clone(entry.values) : emptyPeriod());
      return base;
    });
  }
  function policyCovers(policy, period) {
    if (!policy || !/^\d{4}-\d{2}$/.test(period || '')) return false;
    const [first, last] = bounds(period);
    return ['insurance', 'overtime', 'minimumSalary'].every(k => policy[k] && policy[k].effectiveFrom <= first && policy[k].effectiveTo >= last);
  }
  const fail = (C, text) => { C.toast(text, 'danger'); return false; };
  const fieldText = (C, f, name, message) => { if (C.fieldError && f) C.fieldError(f, name, message); return fail(C, message); };

  const forms = P.forms, actions = P.actions, views = P.views;
  const origNew = forms['pay-new'];
  forms['pay-new'] = (C, fd, f) => {
    const s = ensure(C), period = String(fd.get('period') ?? '').trim(), ref = String(fd.get('sourceSnapshotRef') ?? '').trim(), refPeriod = periodOfRef(ref);
    if (/^\d{4}-(0[1-9]|1[0-2])$/.test(period) && refPeriod && refPeriod !== period) return fieldText(C, f, 'sourceSnapshotRef', `Mã bản công ${ref} thuộc kỳ ${periodLabel(refPeriod)}, không dùng cho kỳ ${periodLabel(period)}`);
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(period)) return origNew(C, fd, f);
    const saved = s.profiles, before = s.runs.length;
    s.profiles = employeesFor(C, period);
    try { origNew(C, fd, f); } finally { s.profiles = saved; }
    if (s.runs.length > before) {
      const run = s.runs[0], book = s.periodInputs[period] || {};
      for (const e of run.input.employees) if (!book[e.employeeId]) Object.assign(e, { sourceSnapshotRef: '', sourceApproved: false, scheduledMinutes: null, paidMinutes: null });
      if (!Object.keys(book).length) run.input.sourceApproved = false;
      run.periodSource = Object.keys(book).length ? 'PERIOD_INPUTS' : 'NONE';
    }
    C.save();
  };
  const origCalc = actions['pay-calculate'];
  actions['pay-calculate'] = (C, e) => {
    ensure(C);
    const r = I.runBy ? I.runBy(C, e.dataset.id) : null;
    if (r && r.status === 'Draft' && C.user().role === 'hr') {
      const missing = r.input.employees.filter(noSource);
      if (missing.length) return fail(C, `Chưa có nguồn công cho ${missing.length} người (${missing.map(x => x.employeeName).join(', ')}). Dừng ở Chuẩn bị; nhập dữ liệu kỳ ${periodLabel(r.input.period)} trước khi tính.`);
      if (!policyCovers(r.policySnapshot, r.input.period)) return fail(C, `Chính sách mẫu V${r.policySnapshot.version} không phủ kỳ ${periodLabel(r.input.period)}. Dừng ở Chuẩn bị; không tự kéo dài chính sách mẫu.`);
    }
    return origCalc(C, e);
  };
  // Hộp tạo kỳ: điền sẵn mã công của đúng kỳ mặc định (không mang mã của kỳ khác).
  const origNewModal = actions['pay-new'];
  actions['pay-new'] = (C, e) => {
    ensure(C);
    const real = C.openModal;
    C.openModal = (title, body, opts) => real(title, String(body).replace('</form>', `<p class="pay-form-hint pay12-hint">Mỗi kỳ chỉ lấy dữ liệu kỳ của chính kỳ đó. Mã bản công thuộc kỳ khác sẽ bị từ chối; kỳ chưa có nguồn được tạo ở bước Chuẩn bị với phút công để trống.</p></form>`), opts);
    try { return origNewModal(C, e); } finally { C.openModal = real; }
  };

  /* ---------- Hồ sơ lương dài hạn ---------- */
  const money = v => { try { return new Intl.NumberFormat('vi-VN').format(BigInt(v || '0')) + ' ₫'; } catch { return '—'; } };
  function longForm(C, p) {
    const h = C.h, f = (label, name, value, extra = '') => `<label class="field"><span>${h(label)}</span><input class="input" name="${name}" value="${h(value ?? '')}" ${extra}></label>`;
    const m = (label, name) => f(label + ' (VND)', name, p[name] ? new Intl.NumberFormat('vi-VN').format(BigInt(p[name])) : '', 'inputmode="numeric" required maxlength="24"');
    const sel = (label, name, opts) => `<label class="field"><span>${h(label)}</span><select class="select" name="${name}">${opts.map(([v, t]) => `<option value="${v}"${String(p[name]) === v ? ' selected' : ''}>${h(t)}</option>`).join('')}</select></label>`;
    return `<form data-form="pay-profile"><input type="hidden" name="employeeId" value="${h(p.employeeId)}"><input type="hidden" name="runId" value=""><input type="hidden" name="mode" value="long"><p><strong>${h(p.employeeName)}</strong> · ${h(p.employeeId)} · phiên bản ${p.version || 1} áp dụng từ ${viDate(p.effectiveFrom)}</p><div class="pay-note info">Hồ sơ lương chỉ giữ dữ liệu dài hạn. Công, làm thêm, thưởng, hoàn chi, hoàn ứng là <strong>dữ liệu kỳ</strong> và không sửa ở đây. Mỗi lần lưu tạo phiên bản mới; phiên bản cũ đóng đến ngày trước ngày áp dụng.</div>
      <fieldset class="form-section"><legend>Lương và phụ cấp định kỳ</legend><div class="pay-form-grid">${m('Lương tháng', 'regularSalary')}${m('Căn cứ lương làm thêm', 'overtimeSalaryBasis')}${m('Phụ cấp định kỳ chịu thuế', 'taxableAllowance')}</div></fieldset>
      <fieldset class="form-section"><legend>Bảo hiểm và thuế</legend><div class="pay-form-grid">${m('Căn cứ đóng bảo hiểm', 'insuranceBase')}${sel('Vùng đóng BHTN', 'insuranceRegion', ['I', 'II', 'III', 'IV'].map(x => [x, 'Vùng ' + x]))}${sel('Cư trú thuế', 'taxResidency', [['RESIDENT', 'Cư trú'], ['NONRESIDENT', 'Không cư trú — chưa hỗ trợ']])}${f('Người phụ thuộc đã xác nhận', 'dependentCount', p.dependentCount, 'inputmode="numeric" required maxlength="2"')}</div></fieldset>
      <fieldset class="form-section"><legend>Hiệu lực</legend><div class="pay-form-grid">${f('Áp dụng từ ngày', 'effectiveFrom', '', 'type="date" required')}${f('Căn cứ / lý do thay đổi', 'reason', '', 'required minlength="5" maxlength="300"')}</div></fieldset>
      <div class="modal-actions">${C.button('Hủy', 'app-close', {}, 'secondary')}<button class="btn btn-primary" type="submit">Lưu phiên bản mới</button></div></form>`;
  }
  const origEdit = actions['pay-profile-edit'];
  actions['pay-profile-edit'] = (C, e) => {
    const s = ensure(C);
    if (e.dataset.runId || C.user().role !== 'hr') return origEdit(C, e);
    const p = s.profiles.find(x => x.employeeId === e.dataset.id);
    if (!p) return fail(C, 'Không tìm thấy hồ sơ.');
    C.openModal('Sửa hồ sơ lương · ' + p.employeeName, longForm(C, p), { wide: true });
  };
  const origProfile = forms['pay-profile'];
  forms['pay-profile'] = (C, fd, f) => {
    const s = ensure(C);
    if (String(fd.get('runId') ?? '').trim()) return origProfile(C, fd, f);
    if (C.user().role !== 'hr') return fail(C, 'Vai trò hiện tại không có quyền thực hiện thao tác lương này.');
    const p = s.profiles.find(x => x.employeeId === String(fd.get('employeeId') ?? ''));
    if (!p) return fail(C, 'Không tìm thấy hồ sơ.');
    const V = window.HRMPayV12, errors = {}, values = {};
    for (const k of ['regularSalary', 'overtimeSalaryBasis', 'taxableAllowance', 'insuranceBase']) { const r = V ? V.parseMoney(fd.get(k)) : { value: normMoney(fd.get(k)) }; if (r.error || r.value == null) errors[k] = r.error || 'Số tiền phải là VND nguyên không âm.'; else values[k] = r.value; }
    const dep = String(fd.get('dependentCount') ?? '').trim();
    if (!/^\d+$/.test(dep) || Number(dep) > 20) errors.dependentCount = /^-/.test(dep) ? 'Số người phụ thuộc không được âm.' : 'Số người phụ thuộc là số nguyên từ 0 đến 20.'; else values.dependentCount = Number(dep);
    const region = String(fd.get('insuranceRegion') ?? ''), tax = String(fd.get('taxResidency') ?? '');
    if (!['I', 'II', 'III', 'IV'].includes(region)) errors.insuranceRegion = 'Chọn vùng hợp lệ.'; else values.insuranceRegion = region;
    if (!['RESIDENT', 'NONRESIDENT'].includes(tax)) errors.taxResidency = 'Chọn phạm vi thuế hợp lệ.'; else values.taxResidency = tax;
    const from = String(fd.get('effectiveFrom') ?? '').trim(), reason = String(fd.get('reason') ?? '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(from)) errors.effectiveFrom = 'Chọn ngày áp dụng.';
    else if (p.effectiveFrom && from <= p.effectiveFrom) errors.effectiveFrom = `Ngày áp dụng phải sau ${viDate(p.effectiveFrom)} (ngày bắt đầu phiên bản hiện tại); không cho chồng thời gian.`;
    if (reason.length < 5) errors.reason = 'Ghi căn cứ hoặc lý do (ít nhất 5 ký tự).';
    if (Object.keys(errors).length) return V ? V.showErrors(C, f, 'pay-profile', errors) : fail(C, Object.values(errors)[0]);
    const err = saveVersion(C, p, values, from, reason);
    if (err) return fail(C, err);
    s.profileVersion = (s.profileVersion || 1) + 1;
    C.audit('Tạo phiên bản hồ sơ lương', p.employeeId + ' · từ ' + from); C.save(); C.closeModal(); C.render();
    C.toast(`Đã lưu phiên bản ${p.version} của hồ sơ ${p.employeeName}, áp dụng từ ${viDate(from)}. Kỳ đã tạo không đổi.`, 'success');
  };
  views['salary-profiles'] = C => {
    if (!['hr', 'executive'].includes(C.user().role)) { C.toast('Vai trò hiện tại không có quyền thực hiện thao tác lương này.', 'danger'); return ''; }
    const s = ensure(C), hr = C.user().role === 'hr', h = C.h;
    const head = `<div class="page-heading"><div><div class="eyebrow">TIỀN LƯƠNG</div><h1>Hồ sơ lương</h1><p class="page-subtitle">Dữ liệu dài hạn theo phiên bản hiệu lực. Công và phát sinh tháng nằm ở Dữ liệu kỳ.</p></div><div class="heading-actions">${C.button('Xem chính sách', 'app-go', { route: 'payroll-policy' }, 'secondary')}${hr ? C.button('Tạo kỳ lương', 'pay-new') : ''}</div></div>`;
    const table = `<div class="table-wrap card"><table class="table"><thead><tr><th scope="col">Nhân viên</th><th scope="col">Lương · phụ cấp định kỳ</th><th scope="col">Căn cứ BH · vùng</th><th scope="col">Thuế · người phụ thuộc</th><th scope="col">Hiệu lực</th><th scope="col">Thao tác</th></tr></thead><tbody>${s.profiles.map(p => `<tr><td><strong>${h(p.employeeName)}</strong><small class="pay-sub">${h(p.employeeId)}</small></td><td class="pay-num">${money(p.regularSalary)}<small class="pay-sub">Phụ cấp ${money(p.taxableAllowance)}</small></td><td class="pay-num">${money(p.insuranceBase)}<small class="pay-sub">Vùng ${h(p.insuranceRegion)}</small></td><td>${p.taxResidency === 'RESIDENT' ? 'Cư trú' : 'Không cư trú'}<small class="pay-sub">${p.dependentCount} người phụ thuộc</small></td><td>Từ ${viDate(p.effectiveFrom)}<small class="pay-sub">Phiên bản ${p.version || 1}${(p.history || []).length ? ' · ' + p.history.length + ' bản cũ' : ''}</small></td><td>${hr ? C.button('Sửa hồ sơ', 'pay-profile-edit', { id: p.employeeId }, 'secondary') : C.badge('Chỉ xem', 'neutral')}</td></tr>`).join('')}</tbody></table></div>`;
    const periods = Object.keys(s.periodInputs).sort().reverse();
    const periodCard = `<section class="card pay-card"><div class="card-header"><h2>Dữ liệu kỳ</h2></div><div class="card-body">${periods.length ? `<div class="table-wrap"><table class="table"><thead><tr><th scope="col">Kỳ</th><th scope="col">Số người có dữ liệu</th><th scope="col">Đã xác nhận</th><th scope="col">Nguồn</th></tr></thead><tbody>${periods.map(k => { const rows = Object.values(s.periodInputs[k]); return `<tr><td>Kỳ ${periodLabel(k)}</td><td>${rows.length} / ${s.profiles.length}</td><td>${rows.filter(r => r.status === 'CONFIRMED').length}</td><td>${[...new Set(rows.map(r => r.origin === 'MIGRATED' ? 'Chuyển từ hồ sơ cũ' : 'Nhập phát sinh'))].join(', ')}</td></tr>`; }).join('')}</tbody></table></div>` : '<p class="muted">Chưa có dữ liệu kỳ nào.</p>'}<p class="muted">Kỳ chưa có dữ liệu vẫn tạo được ở bước Chuẩn bị, phút công để trống và chưa tính được. Màn nhập/đồng bộ dữ liệu kỳ trên giao diện chưa làm (chờ C&B xác nhận).</p></div></section>`;
    const m = s.periodMigration, rep = m?.report;
    const mig = rep ? `<details class="pay-details ux-disclosure"><summary>Chuyển đổi dữ liệu cũ · ${rep.balanced ? 'đã cân' : 'CHƯA CÂN'}${s.migrationPending.length ? ' · ' + s.migrationPending.length + ' dòng chưa rõ kỳ' : ''}</summary><div class="ux-disclosure-body"><div class="table-wrap"><table class="table"><thead><tr><th scope="col">Kỳ</th><th scope="col">Trước (người · phút · tiền phát sinh)</th><th scope="col">Sau</th></tr></thead><tbody>${Object.keys({ ...rep.before, ...rep.after }).map(k => { const b = rep.before[k], a = rep.after[k], t = x => x ? `${x.people} · ${new Intl.NumberFormat('vi-VN').format(x.minutes)} phút · ${money(x.money)}` : '—'; return `<tr><td>${h(/^\d{4}-\d{2}$/.test(k) ? 'Kỳ ' + periodLabel(k) : k)}</td><td>${t(b)}</td><td>${t(a)}</td></tr>`; }).join('')}</tbody></table></div><p class="muted">Chạy một lần, không chạm kỳ đã tạo. Có thể hoàn tác bằng HRMPayrollPeriod.rollback trong bản mẫu.</p></div></details>` : '';
    return `<div class="pay-module">${head}${table}${periodCard}${mig}</div>`;
  };

  // Mọi màn/hành động M26 đều chạy chuyển đổi một lần trước khi xử lý.
  for (const group of [views, actions, forms]) for (const [name, fn] of Object.entries(group)) {
    if (fn.__ensured) continue;
    const wrapped = function (C, ...rest) { try { ensure(C); } catch (err) { console.error(err); } return fn.call(this, C, ...rest); };
    wrapped.__ensured = true; group[name] = wrapped;
  }
  window.HRMPayrollPeriod = { PERIOD_KEYS, LONG_KEYS, ensure, migrate, rollback, importLines, salarySegments, saveVersion, versionAt, employeesFor, policyCovers, periodOfRef, emptyPeriod, noSource };
})();
