/* v1.2 Đợt 1 — lớp bổ sung cho M26 (bọc handler có sẵn, không đổi payroll-engine.js).
   PAY-BUG-02 / FR-PAY12-01: kiểm tra dữ liệu kỳ tại nguồn trước khi lưu; phút hưởng ∈ [0, phút lịch]; lịch 0 phút là lịch đặc biệt.
   FR-PAY12-02: lỗi hiện dưới từng trường + vùng tóm tắt có nút đi tới trường sai; không dùng thông báo nổi.
   PAY-UX-03 / FR-PAY12-03: xác nhận có tóm tắt trước Gửi duyệt / Duyệt / Công bố; mã xác nhận gắn bản + trạng thái + chữ ký bản tính.
   Trả lại nêu rõ người nhận (người lập). */
(() => {
  'use strict';
  const P = window.HRMPayrollInternal;
  if (!P || P.__v12) return;
  P.__v12 = true;
  const I = P.internals || {};
  const nf = n => new Intl.NumberFormat('vi-VN').format(n);
  const money = v => { try { return nf(BigInt(v || '0')) + ' ₫'; } catch { return '—'; } };
  const hm = m => { const h = Math.floor(m / 60), r = m % 60; return r ? `${nf(h)} giờ ${r} phút` : `${nf(h)} giờ`; };
  const periodLabel = p => /^\d{4}-\d{2}$/.test(p || '') ? p.slice(5) + '/' + p.slice(0, 4) : String(p || '');
  const STATUS = { Draft: 'Nháp', Calculated: 'Đã tính', Submitted: 'Chờ duyệt', Approved: 'Đã duyệt', Published: 'Đã công bố', Superseded: 'Đã thay thế' };

  /* ---------- Kiểm tra trường ---------- */
  function parseMoney(raw) {
    const s = String(raw ?? '').trim().replace(/\s+/g, '');
    if (!s) return { error: 'Nhập số tiền (VND), ví dụ 30.000.000.' };
    if (/^-/.test(s)) return { error: 'Số tiền không được âm.' };
    if (/^\d{1,3}(\.\d{3})+$/.test(s)) return { value: s.replace(/\./g, '') };
    if (/^(0|[1-9]\d{0,17})$/.test(s)) return { value: s };
    return { error: 'Số tiền phải là VND nguyên, viết 30.000.000 hoặc 30000000; không có phần lẻ.' };
  }
  function parseCount(raw, label, max = 1000000) {
    const s = String(raw ?? '').trim().replace(/\s+/g, '');
    if (!s) return { error: `Nhập ${label}.` };
    if (/^-/.test(s)) return { error: `${label[0].toUpperCase() + label.slice(1)} không được âm.` };
    const n = /^\d{1,3}(\.\d{3})+$/.test(s) ? Number(s.replace(/\./g, '')) : /^\d+$/.test(s) ? Number(s) : NaN;
    if (!Number.isSafeInteger(n)) return { error: `${label[0].toUpperCase() + label.slice(1)} phải là số nguyên, không có phần lẻ.` };
    if (n > max) return { error: `${label[0].toUpperCase() + label.slice(1)} vượt giới hạn mẫu (${nf(max)}).` };
    return { value: n };
  }
  const MONEY = ['regularSalary', 'overtimeSalaryBasis', 'taxableAllowance', 'taxableBonus', 'reimbursement', 'insuranceBase', 'advanceRepayment'];
  const COUNTS = [['scheduledMinutes', 'phút theo lịch'], ['paidMinutes', 'phút được hưởng lương'], ['dependentCount', 'số người phụ thuộc', 20], ['otWeekday', 'phút làm thêm ngày thường'], ['otRest', 'phút làm thêm ngày nghỉ'], ['otHoliday', 'phút làm thêm ngày lễ'], ['otNight', 'phút làm thêm ban đêm']];
  const LABELS = { regularSalary: 'Lương tháng', overtimeSalaryBasis: 'Căn cứ lương làm thêm', taxableAllowance: 'Phụ cấp chịu thuế', taxableBonus: 'Thưởng chịu thuế', reimbursement: 'Hoàn chi có chứng từ', insuranceBase: 'Căn cứ đóng bảo hiểm', advanceRepayment: 'Hoàn tạm ứng', scheduledMinutes: 'Phút theo lịch', paidMinutes: 'Phút được hưởng lương', dependentCount: 'Người phụ thuộc', otWeekday: 'Làm thêm ngày thường', otRest: 'Làm thêm ngày nghỉ', otHoliday: 'Làm thêm ngày lễ', otNight: 'Làm thêm ban đêm', sourceSnapshotRef: 'Mã bản công', effectiveFrom: 'Áp dụng từ ngày', reason: 'Căn cứ / lý do', insuranceRegion: 'Vùng', taxResidency: 'Cư trú thuế' };
  function paidOverMessage(paid, sched) { return `Công hưởng lương là ${nf(paid)} phút, vượt ${nf(paid - sched)} phút so với lịch ${nf(sched)} phút. Kiểm tra lịch và phần làm thêm. (${hm(paid)} so với ${hm(sched)}.)`; }
  function validatePeriod(fd) {
    const errors = {}, values = {};
    for (const k of MONEY) { const r = parseMoney(fd.get(k)); if (r.error) errors[k] = r.error; else values[k] = r.value; }
    for (const [k, label, max] of COUNTS) { const r = parseCount(fd.get(k), label, max); if (r.error) errors[k] = r.error; else values[k] = r.value; }
    if (!errors.scheduledMinutes && values.scheduledMinutes === 0) errors.scheduledMinutes = 'Lịch của kỳ là 0 phút: đây là lịch đặc biệt (nghỉ cả kỳ, vào làm hoặc nghỉ việc giữa kỳ…). Mẫu chưa hỗ trợ; không lưu, không chia cho 0 và không tự gán đủ công. Chuyển C&B xử lý riêng.';
    if (!errors.scheduledMinutes && !errors.paidMinutes && values.paidMinutes > values.scheduledMinutes) errors.paidMinutes = paidOverMessage(values.paidMinutes, values.scheduledMinutes);
    if (!String(fd.get('sourceSnapshotRef') ?? '').trim()) errors.sourceSnapshotRef = 'Nhập mã bản công được xác nhận của kỳ.';
    return { errors, values };
  }
  let last = null;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  function showErrors(C, f, form, errors) {
    last = { form, errors: { ...errors }, at: Date.now() };
    if (f && typeof f.querySelector === 'function') {
      for (const old of f.querySelectorAll('.pay12-error,.pay12-summary')) old.remove();
      for (const el of f.querySelectorAll('[aria-invalid="true"]')) { el.removeAttribute('aria-invalid'); el.setCustomValidity?.(''); }
      const items = [];
      for (const [name, message] of Object.entries(errors)) {
        const input = f.querySelector(`[name="${name}"]`); if (!input) continue;
        const id = 'pay12-err-' + name, hint = input.getAttribute('aria-describedby') || '';
        input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', [id, ...hint.split(' ').filter(x => x && x !== id)].join(' '));
        const small = document.createElement('small'); small.className = 'pay12-error'; small.id = id; small.textContent = message;
        input.insertAdjacentElement ? input.insertAdjacentElement('afterend', small) : input.after(small);
        items.push(`<li><button type="button" class="text-link" data-action="pay12-focus" data-field="${esc(name)}">${esc(LABELS[name] || name)}</button>: ${esc(message)}</li>`);
      }
      const box = document.createElement('div'); box.className = 'pay12-summary'; box.setAttribute('role', 'alert'); box.tabIndex = -1;
      box.innerHTML = `<strong>Chưa lưu · ${items.length} trường cần sửa</strong><p>Giá trị bạn nhập vẫn được giữ. Chọn tên trường để đi tới chỗ cần sửa.</p><ul>${items.join('')}</ul>`;
      f.prepend(box); box.focus?.(); box.scrollIntoView?.({ block: 'nearest' });
    }
    return false;
  }
  // Biểu mẫu dữ liệu kỳ: bỏ ràng buộc HTML để thông báo của lớp kiểm tra (đúng trường, đúng câu) được hiện; thêm gợi ý tối đa.
  function enhanceProfileForm(body) {
    let out = String(body);
    const sched = Number((out.match(/name="scheduledMinutes" type="number" value="(\d+)"/) || [])[1]);
    out = out.replace(/<input class="input" name="(\w+)" type="(number|text)" value="([^"]*)"([^>]*)>/g, (m, name, type, value, rest) => {
      if (!MONEY.includes(name) && !COUNTS.some(([k]) => k === name)) return m;
      const clean = rest.replace(/\s(min|max|step|pattern)="[^"]*"/g, '');
      const shown = MONEY.includes(name) && /^\d+$/.test(value) ? nf(BigInt(value)) : value;
      const hint = name === 'paidMinutes' && Number.isInteger(sched) && sched > 0 ? `<small class="pay12-hint" id="pay12-hint-paidMinutes">Tối đa ${nf(sched)} phút (${hm(sched)}) theo lịch</small>` : '';
      return `<input class="input" name="${name}" type="text" inputmode="numeric" value="${shown}"${clean}${hint ? ' aria-describedby="pay12-hint-paidMinutes"' : ''}>${hint}`;
    });
    out = out.replace('Nhập số tiền VND không có dấu phân cách, ví dụ 30000000.', 'Nhập số tiền VND, ví dụ 30.000.000 hoặc 30000000.');
    return out;
  }
  const withModal = (C, transform, fn) => { const real = C.openModal; C.openModal = (t, b, o) => real(t, transform(b), o); try { return fn(); } finally { C.openModal = real; } };
  const A = P.actions, F = P.forms;
  const origEdit = A['pay-profile-edit'];
  A['pay-profile-edit'] = (C, e) => withModal(C, b => /data-form="pay-profile"/.test(b) && !/name="mode" value="long"/.test(b) ? enhanceProfileForm(b) : b, () => origEdit(C, e));
  const origProfile = F['pay-profile'];
  F['pay-profile'] = (C, fd, f) => {
    if (!String(fd.get('runId') ?? '').trim()) return origProfile(C, fd, f);
    if (C.user().role !== 'hr') return origProfile(C, fd, f);
    const { errors, values } = validatePeriod(fd);
    if (Object.keys(errors).length) return showErrors(C, f, 'pay-profile', errors);
    last = null;
    const map = { ...Object.fromEntries(MONEY.map(k => [k, values[k]])), ...Object.fromEntries(COUNTS.map(([k]) => [k, String(values[k])])) };
    const proxy = { get: k => (k in map ? map[k] : fd.get(k)), has: k => (k in map) || (fd.has ? fd.has(k) : fd.get(k) != null) };
    return origProfile(C, proxy, f);
  };
  A['pay12-focus'] = (C, e) => { const el = document.querySelector?.(`#modal-root [name="${e.dataset.field}"]`); el?.focus?.(); el?.scrollIntoView?.({ block: 'center' }); };

  /* ---------- Bước xác nhận ---------- */
  const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
  const sig = r => { try { return I.signature ? I.signature(r) : JSON.stringify({ i: r.input, p: r.policySnapshot, r: r.result }); } catch { return 'invalid'; } };
  const tokenFor = r => r ? `${r.id}|${r.status}|${fnv(sig(r))}` : '';
  const state = C => I.init(C);
  const runBy = (C, id) => state(C).runs.find(r => r.id === id);
  const latestOf = (C, r) => state(C).runs.filter(x => I.keyOf(x.input) === I.keyOf(r.input)).sort((a, b) => b.input.revision - a.input.revision)[0];
  const STEPS = {
    'pay-submit': { from: 'Calculated', to: 'Submitted', role: 'hr', title: 'Xác nhận gửi duyệt', label: r => `Gửi duyệt bản V${r.input.revision}`, done: 'đã được gửi duyệt', effect: r => `Bản V${r.input.revision} được khóa để Điều hành duyệt độc lập. Người lập và người gửi không được tự duyệt. Muốn thay đổi phải tạo bản điều chỉnh.` },
    'pay-approve': { from: 'Submitted', to: 'Approved', role: 'executive', title: 'Xác nhận duyệt kỳ lương', label: r => `Duyệt bản V${r.input.revision}`, done: 'đã được duyệt', effect: r => `Bạn xác nhận bản tính V${r.input.revision} đúng với chữ ký bản tính hiện tại. Sau đó Nhân sự mới được công bố phiếu. Duyệt bảng lương không phải duyệt chi và chưa chuyển tiền.` },
    'pay-publish': { from: 'Approved', to: 'Published', role: 'hr', title: 'Xác nhận công bố phiếu lương', label: r => `Công bố ${r.input.employees.length} phiếu`, done: 'đã được công bố', effect: r => `Mỗi nhân viên xem được phiếu của chính mình. Bản đang công bố trước đó của kỳ (nếu có) chuyển sang Đã thay thế. Công bố không đánh dấu đã thanh toán và không chuyển tiền.` }
  };
  function preflight(C, name, r) {
    const st = STEPS[name], u = C.user();
    if (!r || u.role !== st.role || r.status !== st.from) return false;
    if (name === 'pay-approve' && [r.creatorId, r.submittedBy].includes(u.id)) return false;
    if (name === 'pay-publish' && (!r.approval || [r.creatorId, r.submittedBy].includes(r.approval.actorId) || r.approval.signature !== r.calculationSignature)) return false;
    return true;
  }
  function summary(C, r, name) {
    const s = state(C), t = r.result?.totals || {}, prev = r.previousRunId ? runBy(C, r.previousRunId) : null, pt = prev?.result?.ok ? prev.result.totals : null;
    const diff = (a, b) => { const d = BigInt(a || '0') - BigInt(b || '0'); return (d > 0n ? '+' : '') + money(String(d)); };
    const open = s.questions.filter(q => q.status !== 'answered' && I.keyOf(runBy(C, q.runId)?.input || {}) === I.keyOf(r.input));
    const big = [];
    for (const out of r.result?.results || []) {
      const before = prev?.result?.results?.find(x => x.employeeId === out.employeeId);
      if (!prev) break;
      if (!before?.ok) { big.push(`${out.employeeName}: phát sinh mới`); continue; }
      const a = BigInt(before.amounts.netPay || '0'), b = BigInt(out.amounts?.netPay || '0'), d = b > a ? b - a : a - b;
      if (a === 0n ? b !== 0n : d * 100n >= a * 30n) big.push(`${out.employeeName}: thực nhận ${money(String(a))} → ${money(String(b))}`);
    }
    const row = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
    return `<dl class="pay12-confirm-grid">${row('Pháp nhân', esc(r.input.legalEntityId))}${row('Nhóm lương', esc(r.input.payGroupId))}${row('Kỳ', 'Kỳ ' + periodLabel(r.input.period))}${row('Phiên bản', 'V' + r.input.revision + ' · ' + STATUS[r.status])}${row('Số người', r.input.employees.length)}${row('Tổng thu nhập', money(t.grossEarnings))}${row('Tổng thực nhận', money(t.netPay))}${row('Ngày trả dự kiến', C.date(r.input.paymentDate))}</dl>
      <h3 class="pay12-confirm-h">Chênh lệch so với bản trước</h3><p>${pt ? `So với V${prev.input.revision}: tổng thu nhập ${diff(t.grossEarnings, pt.grossEarnings)}, tổng thực nhận ${diff(t.netPay, pt.netPay)}.` : 'Bản đầu tiên của kỳ, chưa có bản trước để so sánh.'}</p>
      <h3 class="pay12-confirm-h">Ngoại lệ còn mở</h3><p>${open.length ? `${open.length} thắc mắc chưa phản hồi: ${open.map(q => esc(q.title)).join('; ')}.` : 'Không có thắc mắc chưa phản hồi.'}</p>
      <h3 class="pay12-confirm-h">Biến động lớn (từ 30% thực nhận, ngưỡng minh họa)</h3><p>${prev ? (big.length ? esc(big.join('; ')) : 'Không có.') : 'Chưa có bản trước để so sánh.'}</p>
      <div class="pay-note warning"><strong>Sau khi xác nhận:</strong> ${STEPS[name].effect(r)}</div>`;
  }
  for (const name of Object.keys(STEPS)) {
    const original = A[name], st = STEPS[name];
    A[name] = (C, e) => {
      const r = runBy(C, e.dataset.id), token = e.dataset.confirm;
      if (!token) {
        if (!preflight(C, name, r)) return original(C, e);
        if (I.validSnapshot && !I.validSnapshot(C, r)) return;
        const t = tokenFor(r);
        C.openModal(st.title + ' · V' + r.input.revision, `<div class="pay12-confirm">${summary(C, r, name)}<div class="modal-actions">${C.button('Hủy', 'app-close', {}, 'secondary')}${C.button(st.label(r), name, { id: r.id, confirm: t })}</div></div>`, { wide: true });
        return;
      }
      if (!r) { C.closeModal(); return C.toast('Không tìm thấy phiên bản. Hãy chọn lại kỳ lương.', 'danger'); }
      if (token !== tokenFor(r)) {
        C.closeModal();
        const [, tStatus] = token.split('|');
        if (tStatus === st.from && [st.to, 'Published', 'Superseded'].includes(r.status) && token.split('|')[2] === fnv(sig(r)).slice(0)) return C.toast(`Bản V${r.input.revision} ${st.done}; không thực hiện lần nữa.`, 'info');
        const now = latestOf(C, r);
        return C.toast(`Dữ liệu bản V${r.input.revision} đã thay đổi trong lúc xác nhận nên chưa thực hiện. Bản hiện tại: V${now.input.revision} · ${STATUS[now.status]}. Mở lại để xem tóm tắt mới.`, 'danger');
      }
      C.closeModal();
      return original(C, { ...e, dataset: { ...e.dataset, confirm: '' } });
    };
  }
  // Trả lại: nêu rõ người nhận (người lập); lý do vẫn bắt buộc như biểu mẫu cũ.
  const origReturn = A['pay-return'];
  A['pay-return'] = (C, e) => {
    const r = runBy(C, e.dataset.id);
    return withModal(C, b => r ? String(b).replace(/(<input type="hidden" name="id" value="[^"]*">)/, `$1<p class="pay12-recipient">Gửi trả về: <strong>${esc(r.creatorName)}</strong> (người lập bảng) · bản V${r.input.revision}. Bản đã tính được giữ nguyên để đối chiếu.</p>`) : b, () => origReturn(C, e));
  };
  window.HRMPayV12 = { parseMoney, parseCount, validatePeriod, paidOverMessage, showErrors, lastErrors: () => last && { ...last, errors: { ...last.errors } }, clearErrors: () => { last = null; }, tokenFor, summary, enhanceProfileForm, hm };
})();
