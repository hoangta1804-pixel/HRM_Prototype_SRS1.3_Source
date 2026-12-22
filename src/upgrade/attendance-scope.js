/* v1.2.1 · P0 — Lớp dữ liệu công theo chủ sở hữu và mục đích đọc. Dữ liệu giả, chạy trên trình duyệt.
   read(C, mãNhânViên, mụcĐích) với mục đích: self · reconcile · approval · export.
   - self: chỉ nhân viên liên kết với tài khoản đang đăng nhập.
   - reconcile: cần C&B VÀ phân công nhóm còn hiệu lực trong reconAssignments; thu hồi là mất quyền.
   - approval: quản lý trực tiếp của nhân viên (theo bảng quản lý mẫu).
   - export: chưa có luồng → luôn từ chối.
   HR Admin và Điều hành không có quyền đọc công người khác mặc nhiên.
   Mọi lần đọc người khác ghi attendanceAccessLog {at, by, target, purpose, result}; không ghi giờ công hay số tiền.
   Kết quả luôn là bản sao. Đây là kiểm soát ở lớp dữ liệu giả; phía máy chủ chưa kiểm chứng. */
(() => {
  'use strict';
  const PURPOSES = ['self', 'reconcile', 'approval', 'export'];
  const copy = v => v == null ? v : JSON.parse(JSON.stringify(v));
  const SEED = () => ({
    schemaVersion: 1,
    // Tài khoản → hồ sơ nhân sự. E006 (Điều hành mẫu) chưa liên kết hồ sơ.
    links: { E001: 'E001', E002: 'E002', E003: 'E003', E004: 'E004', E005: 'E005', E008: 'E008' },
    // Lịch riêng từng người; lịch E001 là state.shifts có sẵn (kèm ca hành chính mặc định ngày thường).
    schedules: {
      E002: [{ date: '2026-12-03', start: '08:30', end: '17:30', name: 'Hành chính', version: 1 }],
      E003: [{ date: '2026-12-03', start: '09:00', end: '18:00', name: 'Hành chính linh hoạt', version: 1 }]
    },
    defaultWeekdayShift: ['E001'],
    // Bản ghi công riêng từng người; công E001 là state.attendance có sẵn.
    records: {
      E003: { date: '2026-12-03', inTime: '09:12', outTime: null, source: 'HRM_DIRECT', events: [{ id: 'EV-DEMO-E003-01', type: 'in', time: '09:12', date: '2026-12-03' }] }
    },
    managers: { E001: 'E002' }
  });
  function ensure(C) {
    const s = C.state;
    if (!s.attendanceBook || s.attendanceBook.schemaVersion !== 1) s.attendanceBook = SEED();
    if (!Array.isArray(s.reconAssignments)) s.reconAssignments = [{ id: 'RA-DEMO-01', cbId: 'E008', group: 'MONTHLY-DEMO', members: ['E001', 'E002', 'E005'], active: true, from: '2026-12-01' }];
    if (!Array.isArray(s.attendanceAccessLog)) s.attendanceAccessLog = [];
    return s.attendanceBook;
  }
  const dayOf = C => C.state.upg?.clock || C.today;
  const isWeekend = d => { const x = new Date(d + 'T12:00:00+07:00').getUTCDay(); return x === 0 || x === 6; };
  const linkedOf = (C, accountId) => ensure(C).links[accountId] || null;
  function scheduleOf(C, emp) { const book = ensure(C); return emp === 'E001' ? (C.state.shifts || []) : (book.schedules[emp] || []); }
  function recordOf(C, emp) { const book = ensure(C); return emp === 'E001' ? C.state.attendance : book.records[emp] || null; }
  function shiftOn(C, emp, day) {
    const own = scheduleOf(C, emp).find(x => x.date === day);
    if (own) return own;
    return ensure(C).defaultWeekdayShift.includes(emp) && !isWeekend(day) ? { date: day, start: '08:30', end: '17:30', name: 'Hành chính', version: 1 } : null;
  }
  function decide(C, emp, purpose) {
    const u = C.user(), has = c => (C.has ? C.has(c) : false);
    if (!PURPOSES.includes(purpose)) return 'Mục đích đọc không hợp lệ.';
    if (purpose === 'export') return 'Chưa có luồng xuất dữ liệu công; yêu cầu bị từ chối.';
    if (purpose === 'self') return linkedOf(C, u.id) === emp ? null : 'Chỉ đọc được công của chính bạn.';
    if (purpose === 'reconcile') {
      if (!has('cb')) return 'Đối soát kỳ công cần quyền C&B.';
      return C.state.reconAssignments.some(a => a.active && a.cbId === u.id && a.members.includes(emp)) ? null : 'Bạn chưa được phân công đối soát nhóm của nhân viên này.';
    }
    if (purpose === 'approval') return has('line_manager') && ensure(C).managers[emp] === u.id ? null : 'Chỉ quản lý trực tiếp đọc công để duyệt.';
    return 'Không có quyền.';
  }
  function read(C, emp, purpose = 'self') {
    ensure(C);
    const u = C.user(), own = linkedOf(C, u.id), reason = decide(C, emp, purpose), other = emp !== own;
    if (other) C.state.attendanceAccessLog.push({ at: new Date().toISOString(), by: u.id, target: String(emp || ''), purpose, result: reason ? 'denied' : 'allowed' });
    if (reason) return { ok: false, reason, employeeId: emp, purpose };
    const day = dayOf(C), rec = recordOf(C, emp);
    return { ok: true, employeeId: emp, purpose, day, linked: true, shift: copy(shiftOn(C, emp, day)), record: rec && rec.date === day ? copy(rec) : null, anyRecord: copy(rec), schedule: copy(scheduleOf(C, emp)) };
  }
  // Trang Hôm nay và ô "Ca hôm nay" dùng chung: trạng thái của chính tài khoản đang đăng nhập.
  function today(C) {
    const u = C.user(), emp = linkedOf(C, u.id), day = dayOf(C);
    if (!emp) return { state: 'unlinked', linked: false, day };
    const r = read(C, emp, 'self');
    if (!r.ok) return { state: 'unlinked', linked: false, day };
    const state = !r.shift ? 'no_schedule' : r.record && (r.record.inTime || r.record.outTime) ? 'recorded' : 'scheduled';
    return { ...r, state };
  }
  function revoke(C, id) { ensure(C); const a = C.state.reconAssignments.find(x => x.id === id); if (a) a.active = false; return Boolean(a); }

  /* ---------- Trang Hôm nay ---------- */
  const STATE_TEXT = {
    unlinked: ['Tài khoản chưa liên kết hồ sơ nhân sự', 'Tài khoản này chưa liên kết hồ sơ nhân sự nên không có lịch và công cá nhân. Liên hệ HR Admin nếu cần liên kết.', 'neutral'],
    no_schedule: ['Bạn chưa có lịch làm việc hôm nay', 'Chưa có ca nào được xếp cho bạn trong ngày. Lịch mới sẽ hiện tại đây sau khi được xếp.', 'neutral'],
    scheduled: ['Bạn có ca hôm nay, chưa ghi nhận công', 'Giờ vào và giờ ra sẽ hiện tại đây sau khi được ghi nhận.', 'info'],
    recorded: ['Đã ghi nhận công hôm nay', 'Giờ công bên dưới là của chính bạn.', 'success']
  };
  const longDay = d => { try { return new Date(d + 'T12:00:00+07:00').toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: 'long', timeZone: 'Asia/Ho_Chi_Minh' }); } catch { return d; } };
  function view(C) {
    const t = today(C), h = C.h, [title, message, tone] = STATE_TEXT[t.state];
    const rec = t.record, sh = t.shift;
    const stat = (label, value, sub) => `<div class="stat-card"><span class="stat-label">${h(label)}</span><strong class="stat-value">${h(value)}</strong><span class="muted">${h(sub)}</span></div>`;
    const cb = C.has && C.has('cb') && (!C.canView || C.canView('payroll'));
    const action = cb ? C.button('Mở Đối soát kỳ công', 'app-go', { route: 'payroll' }, 'secondary') : '';
    const heading = `<div class="page-heading"><div><div class="eyebrow">CÔNG &amp; CA</div><h1>Ngày làm việc của tôi</h1><p class="page-subtitle">${h(longDay(t.day))} · Giờ Việt Nam</p></div><div class="heading-actions">${action}</div></div>`;
    const next = `<section class="ux-next-action ${tone}" aria-label="Trạng thái hôm nay" data-today-state="${t.state}"><div><span class="eyebrow">Hôm nay</span><h2>${h(title)}</h2><p>${h(message)}</p></div></section>`;
    const stats = t.state === 'unlinked' || t.state === 'no_schedule' ? '' : `<div class="stats-grid ops-summary">${stat('Ca làm việc', sh ? sh.start + '–' + sh.end : '—', sh ? 'Ca ' + sh.name : '')}${stat('Vào ca', rec?.inTime || 'Chưa ghi', rec ? 'Ghi nhận trực tiếp' : 'Chưa có sự kiện')}${stat('Ra ca', rec?.outTime || 'Chưa ghi', rec?.outTime ? 'Đã kết thúc ca' : 'Chưa có sự kiện')}</div>`;
    const events = rec?.events?.length ? `<section class="card"><div class="card-header"><h2>Ghi nhận hôm nay</h2></div><div class="card-body"><div class="ops-timeline">${rec.events.map(e => `<div class="timeline-row"><span class="timeline-dot"></span><div class="grow"><strong>${e.type === 'in' ? 'Vào ca' : 'Ra ca'}</strong><p class="muted">${h(e.time)}</p></div>${C.badge('Đã ghi nhận', 'success')}</div>`).join('')}</div></div></section>` : '';
    const scope = `<p class="muted upg-today-note">Trang này chỉ hiển thị công của chính bạn. Tự chấm công cho vai trò này đang chờ quyết định nghiệp vụ nên chưa có nút Vào ca / Ra ca.${cb ? ' Đối soát công của nhân viên theo nhóm được phân công nằm ở Đối soát kỳ công.' : ''}</p>`;
    return heading + next + stats + events + scope;
  }
  // Nhân viên (E001) giữ nguyên toàn bộ luồng cá nhân; vai trò khác chỉ thấy công của chính mình.
  const ops = window.HRMOps;
  if (ops?.views?.attendance && !ops.views.attendance.__scoped) {
    const original = ops.views.attendance;
    ops.views.attendance = C => { ensure(C); return C.user().role === 'employee' && linkedOf(C, C.user().id) === 'E001' ? original(C) : view(C); };
    ops.views.attendance.__scoped = true;
  }
  // Ca theo ngày của chính tài khoản đang đăng nhập (mục đích self), dùng cho Lịch làm việc.
  const ownShift = (C, day) => { const emp = linkedOf(C, C.user().id); return emp ? copy(shiftOn(C, emp, day)) : null; };
  const ownSchedule = C => { const emp = linkedOf(C, C.user().id); return emp ? copy(scheduleOf(C, emp)) : []; };
  window.HRMAttendanceScope = { PURPOSES, ensure, read, today, revoke, linkedOf, view, ownShift, ownSchedule };
})();
