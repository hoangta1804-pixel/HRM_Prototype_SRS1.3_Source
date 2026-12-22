/* PeopleOS HRM — khung ứng dụng theo SRS-POS-UPG 1.1 trên prototype SRS 1.3. Dữ liệu giả. */
(() => {
  'use strict';
  /*ICONS*/
  ICONS.minus = 'M5 12h14';
  ICONS.sidebar = 'M4 4h16v16H4zM9 4v16'; ICONS.chevl = 'm15 18-6-6 6-6'; ICONS.chevr = 'm9 18 6-6-6-6'; ICONS.down ||= 'm6 9 6 6 6-6';
  const ENV = window.PEOPLEOS_ENV || 'demo';
  const personas = {
    employee: { id: 'E001', name: 'Nguyễn Minh Anh', short: 'Minh Anh', initials: 'MA', role: 'employee', title: 'Product Designer', unit: 'Sản phẩm', caps: ['employee'] },
    manager: { id: 'E002', name: 'Trần Anh Thư', short: 'Anh Thư', initials: 'AT', role: 'manager', title: 'Product Lead', unit: 'Sản phẩm', caps: ['employee', 'line_manager'] },
    hr: { id: 'E003', name: 'Lê Hoàng Lan', short: 'Hoàng Lan', initials: 'HL', role: 'hr', title: 'HR Admin', unit: 'Nhân sự', caps: ['employee', 'hr_admin', 'export'] },
    cb: { id: 'E008', name: 'Đặng Ngọc Mai', short: 'Ngọc Mai', initials: 'NM', role: 'hr', title: 'C&B · People Partner', unit: 'Nhân sự', caps: ['employee', 'cb', 'payroll_publisher'] },
    dpo: { id: 'E004', name: 'Phạm Thu Hà', short: 'Thu Hà', initials: 'TH', role: 'dpo', title: 'Phụ trách bảo vệ dữ liệu', unit: 'Tuân thủ', caps: ['employee', 'dpo'] },
    security: { id: 'E005', name: 'Vũ Đức Minh', short: 'Đức Minh', initials: 'DM', role: 'security', title: 'Quản trị bảo mật', unit: 'Công nghệ', caps: ['employee', 'security'] },
    executive: { id: 'E006', name: 'Đỗ Gia Huy', short: 'Gia Huy', initials: 'GH', role: 'executive', title: 'Ban điều hành', unit: 'Điều hành', caps: ['employee', 'line_manager', 'executive', 'payroll_approver'] }
  };
  const roleLabels = { employee: 'Nhân viên', manager: 'Quản lý', hr: 'Nhân sự', cb: 'Nhân sự (C&B)', dpo: 'DPO', security: 'Bảo mật', executive: 'Điều hành' };
  const functionalLabels = { employee: 'Nhân viên', manager: 'Nhân viên, Quản lý trực tiếp', hr: 'Nhân viên, HR Admin (không có C&B)', cb: 'Nhân viên, C&B, Người công bố bảng lương', dpo: 'Nhân viên, DPO', security: 'Nhân viên, Bảo mật', executive: 'Nhân viên, Quản lý trực tiếp, Điều hành, Người duyệt bảng lương' };
  const ALL = null;
  // [id, nhãn, icon, module, vai trò chức năng được xem (null = mọi người có hồ sơ)]
  const routeList = [
    ['dashboard', 'Tổng quan', 'home', 'M13', ALL], ['attendance', 'Hôm nay', 'clock', 'M20', ALL], ['shifts', 'Lịch làm việc', 'calendar', 'M20', ALL], ['leave', 'Nghỉ phép', 'calendar', 'M21', ALL],
    ['tasks', 'Công việc', 'tasks', 'M22', ALL], ['projects', 'Dự án', 'folder', 'M23', ALL], ['timesheet', 'Ghi thời gian', 'clock', 'M24', ALL], ['approvals', 'Hộp yêu cầu', 'inbox', 'M13', ALL],
    ['employees', 'Nhân sự', 'people', 'M02', ['line_manager', 'hr_admin']], ['profile', 'Hồ sơ', 'user', 'M13', ALL], ['competencies', 'Khung năng lực', 'layers', 'M03', ALL], ['rolemaps', 'Yêu cầu vị trí', 'target', 'M03', ALL],
    ['recruitment', 'Tuyển dụng', 'briefcase', 'M04', ['line_manager', 'hr_admin']], ['probation', 'Thử việc', 'user', 'M04', ['line_manager', 'hr_admin']], ['goals', 'Mục tiêu', 'target', 'M05', ALL], ['checkins', 'Check-in & phản hồi', 'message', 'M05', ALL],
    ['reviews', 'Đánh giá', 'chart', 'M06', ALL], ['feedback360', 'Phản hồi 360°', 'people', 'M06', ALL], ['calibration', 'Hiệu chuẩn', 'layers', 'M07', ['hr_admin', 'executive']], ['results', 'Kết quả đánh giá', 'award', 'M07', ALL], ['appeals', 'Phúc khảo', 'message', 'M08', ALL],
    ['idp', 'Phát triển', 'sparkles', 'M09', ALL], ['learning', 'Đào tạo & chứng chỉ', 'award', 'M09', ALL], ['career', 'Cơ hội nghề nghiệp', 'route', 'M10', ALL], ['succession', 'Kế nhiệm', 'people', 'M11', ['executive']],
    ['rewards', 'Đãi ngộ', 'money', 'M12', ['line_manager', 'cb']], ['recognition', 'Nội bộ', 'heart', 'M14', ALL], ['surveys', 'Khảo sát gắn kết', 'message', 'M15', ALL], ['handbook', 'Sổ tay & tài liệu', 'book', 'M16', ALL], ['helpdesk', 'Trung tâm hỗ trợ', 'help', 'M16', ALL],
    ['payroll', 'Đối soát kỳ công', 'money', 'M25', ['cb']], ['payslip', 'Phiếu lương của tôi', 'file', 'M25', ALL], ['payroll-internal', 'Tính lương & đãi ngộ', 'money', 'M26', ['cb', 'payroll_approver']], ['salary-profiles', 'Hồ sơ lương', 'people', 'M26', ['cb']], ['payroll-policy', 'Chính sách tính lương', 'settings', 'M26', ['cb']],
    ['analytics', 'Báo cáo', 'chart', 'M17', ['executive', 'hr_admin']], ['import', 'Dữ liệu & đồng bộ', 'upload', 'M01', ['hr_admin']], ['privacy', 'Quyền riêng tư', 'shield', 'M19', ALL], ['security', 'Quản trị truy cập', 'lock', 'M18', ['security']], ['audit', 'Nhật ký hoạt động', 'list', 'M18', ['security', 'dpo']],
    ['incidents', 'Sự cố dữ liệu', 'alert', 'M19', ['security', 'dpo']], ['workflows', 'Tuyến duyệt', 'route', 'M18', ['security', 'hr_admin']], ['ai', 'Quản trị AI', 'sparkles', 'M19', ['dpo']], ['offboarding', 'Nghỉ việc & bàn giao', 'logout', 'M02', ALL], ['coverage', 'Phạm vi prototype', 'grid', '', ALL],
    ['commitments', 'Cam kết với tôi', 'flag', 'UPG', ALL], ['delegations', 'Ủy quyền', 'route', 'UPG', ['line_manager', 'hr_admin', 'security']], ['hr-commitments', 'Cam kết', 'flag', 'UPG', ['hr_admin', 'cb']], ['commitment-report', 'Chỉ số cam kết', 'chart', 'UPG', ['hr_admin', 'executive']],
    ['employee-detail', 'Hồ sơ nhân sự', 'user', 'UPG', ALL], ['commitment-detail', 'Cam kết', 'flag', 'UPG', ALL], ['request-detail', 'Yêu cầu', 'inbox', 'UPG', ALL], ['idp-detail', 'Kế hoạch phát triển', 'sparkles', 'UPG', ALL]
  ];
  const routes = Object.fromEntries(routeList.map(([id, label, icon, module, caps]) => [id, { id, label, icon, module, caps }]));
  // Đường dẫn mới (mục 3.3). Đường dẫn cũ #/{id} được chuyển sang đây sau khi kiểm tra quyền (FR-UPG-006).
  const PATHS = { dashboard: 'tong-quan', approvals: 'hop-yeu-cau', shifts: 'lich-lam-viec', attendance: 'lich-lam-viec?bang=hom-nay', leave: 'lich-lam-viec?bang=nghi-phep', tasks: 'cong-viec', projects: 'cong-viec/du-an', timesheet: 'cong-viec/ghi-thoi-gian',
    goals: 'muc-tieu', checkins: 'muc-tieu/check-in', reviews: 'danh-gia', feedback360: 'danh-gia/360', results: 'danh-gia/ket-qua', appeals: 'danh-gia/phuc-khao', calibration: 'danh-gia/hieu-chuan',
    idp: 'phat-trien/idp', competencies: 'phat-trien/nang-luc', rolemaps: 'phat-trien/yeu-cau-vi-tri', learning: 'phat-trien/dao-tao', career: 'phat-trien/nghe-nghiep',
    recognition: 'noi-bo', surveys: 'noi-bo/khao-sat', handbook: 'noi-bo/so-tay', helpdesk: 'noi-bo/ho-tro',
    profile: 'ca-nhan/ho-so', commitments: 'ca-nhan/cam-ket', payslip: 'ca-nhan/phieu-luong', privacy: 'ca-nhan/quyen-rieng-tu', delegations: 'ca-nhan/uy-quyen', offboarding: 'ca-nhan/nghi-viec',
    employees: 'nhan-su', 'hr-commitments': 'nhan-su/cam-ket', recruitment: 'nhan-su/tuyen-dung', probation: 'nhan-su/thu-viec', import: 'nhan-su/du-lieu',
    'payroll-internal': 'tinh-luong', 'salary-profiles': 'tinh-luong/ho-so-luong', 'payroll-policy': 'tinh-luong/chinh-sach', payroll: 'tinh-luong/doi-soat-cong', rewards: 'tinh-luong/dai-ngo',
    incidents: 'dpo/su-co', ai: 'dpo/quan-tri-ai', security: 'quan-tri-truy-cap', audit: 'quan-tri-truy-cap/nhat-ky', workflows: 'quan-tri-truy-cap/tuyen-duyet',
    analytics: 'bao-cao', 'commitment-report': 'bao-cao/cam-ket', succession: 'bao-cao/ke-nhiem', coverage: 'demo/pham-vi' };
  const BY_PATH = Object.fromEntries(Object.entries(PATHS).map(([id, p]) => [p, id]));
  const DETAIL = [[/^nhan-su\/(E\d{3})$/, 'employee-detail'], [/^cam-ket\/(CK-\d{4}-\d{5})$/, 'commitment-detail'], [/^hop-yeu-cau\/([A-Za-z0-9-]+)$/, 'request-detail'], [/^phat-trien\/idp\/(IDP-[A-Za-z0-9-]+)$/, 'idp-detail']];
  const ALLOWED_PARAMS = ['bang', 'tab', 'v'];
  // Nhóm màn hình cùng ngữ cảnh: hiển thị thành tab ở đầu trang.
  const hubs = {
    lich: { label: 'Lịch làm việc', tabs: [['attendance', 'Hôm nay'], ['shifts', 'Lịch'], ['leave', 'Nghỉ phép']] },
    congviec: { label: 'Công việc', tabs: [['tasks', 'Việc được giao'], ['projects', 'Dự án'], ['timesheet', 'Ghi thời gian']] },
    muctieu: { label: 'Mục tiêu', tabs: [['goals', 'Tiến độ mục tiêu'], ['checkins', 'Check-in & phản hồi']] },
    danhgia: { label: 'Đánh giá', tabs: [['reviews', 'Tự đánh giá'], ['feedback360', '360°'], ['results', 'Kết quả'], ['appeals', 'Phúc khảo'], ['calibration', 'Hiệu chuẩn']] },
    phattrien: { label: 'Phát triển', tabs: [['idp', 'IDP'], ['competencies', 'Khung năng lực'], ['rolemaps', 'Yêu cầu vị trí'], ['learning', 'Đào tạo & chứng chỉ'], ['career', 'Cơ hội nghề nghiệp']] },
    noibo: { label: 'Nội bộ', tabs: [['recognition', 'Ghi nhận'], ['surveys', 'Khảo sát'], ['handbook', 'Sổ tay'], ['helpdesk', 'Hỗ trợ']] },
    canhan: { label: 'Cá nhân', tabs: [['profile', 'Hồ sơ'], ['commitments', 'Cam kết với tôi'], ['payslip', 'Phiếu lương'], ['privacy', 'Quyền riêng tư'], ['delegations', 'Ủy quyền'], ['offboarding', 'Nghỉ việc']] },
    nhansu: { label: 'Nhân sự', portal: true, icon: 'people', tabs: [['employees', 'Hồ sơ'], ['hr-commitments', 'Cam kết'], ['recruitment', 'Tuyển dụng'], ['probation', 'Thử việc'], ['import', 'Dữ liệu'], ['workflows', 'Tuyến duyệt']] },
    tinhluong: { label: 'Tính lương & đãi ngộ', portal: true, icon: 'money', tabs: [['payroll-internal', 'Kỳ lương'], ['salary-profiles', 'Hồ sơ lương'], ['payroll-policy', 'Chính sách'], ['payroll', 'Đối soát kỳ công'], ['rewards', 'Đãi ngộ']] },
    dpo: { label: 'Quyền riêng tư (DPO)', portal: true, icon: 'shield', cap: 'dpo', tabs: [['privacy', 'Vụ việc'], ['incidents', 'Sự cố dữ liệu'], ['ai', 'Quản trị AI'], ['audit', 'Nhật ký']] },
    truycap: { label: 'Quản trị truy cập', portal: true, icon: 'lock', cap: 'security', tabs: [['security', 'Phân quyền'], ['delegations', 'Ủy quyền'], ['audit', 'Nhật ký'], ['incidents', 'Sự cố dữ liệu'], ['workflows', 'Tuyến duyệt']] },
    baocao: { label: 'Báo cáo', portal: true, icon: 'chart', tabs: [['analytics', 'Tổng hợp'], ['commitment-report', 'Chỉ số cam kết'], ['succession', 'Kế nhiệm']] }
  };
  // Điều hướng sản phẩm: tối đa 6 nhóm cấp một (mục 3.2).
  const navTree = [
    { route: 'dashboard' }, { route: 'approvals' },
    { key: 'work', label: 'Công việc', items: [['shifts', 'Lịch làm việc'], ['tasks', 'Công việc']] },
    { key: 'grow', label: 'Phát triển', items: [['goals', 'Mục tiêu'], ['reviews', 'Đánh giá'], ['idp', 'Năng lực & IDP']] },
    { route: 'recognition', label: 'Nội bộ' },
    { route: 'profile', label: 'Cá nhân' }
  ];
  const modules = [window.HRMUpgrade, window.HRMPayrollInternal, window.HRMOps, window.HRMTalent, window.HRMGov, window.HRMCore].filter(Boolean), KEY = 'peopleos-upg11-v1';
  let pendingCodes = [];
  function seed() {
    const d = { schemaVersion: 2, currentRole: 'employee', requests: [], audit: [] };
    for (const m of modules) { const v = structuredClone(m.defaults || {}), req = v.requests || []; delete v.requests; Object.assign(d, v); d.requests.push(...req); }
    if (!d.upg) d.upg = { clock: '2026-12-03', seq: { RQ: 0 }, idMap: {} };
    normalizeCodes(d); pendingCodes = [];
    return d;
  }
  // Mã yêu cầu thống nhất RQ-YYYY-NNNNN (FR-UPG-032, mục 10.3); mã cũ giữ làm bí danh tìm kiếm.
  function normalizeCodes(d) {
    const s = d.upg; s.seq ||= {}; s.idMap ||= {};
    const map = {};
    for (const r of d.requests || []) {
      if (/^RQ-\d{4}-\d{5}$/.test(r.id)) continue;
      s.seq.RQ = (s.seq.RQ || 0) + 1;
      const code = `RQ-2026-${String(s.seq.RQ).padStart(5, '0')}`;
      map[r.id] = code; s.idMap[r.id] = code; r.legacyId = r.id; r.id = code; pendingCodes.push({ code, by: r.requesterId });
    }
    if (!Object.keys(map).length) return;
    const walk = o => { if (!o || typeof o !== 'object') return; for (const k of Object.keys(o)) { const v = o[k]; if (k === 'legacyId' || k === 'idMap') continue; if (typeof v === 'string' && map[v]) o[k] = map[v]; else if (typeof v === 'object') walk(v); } };
    for (const k of Object.keys(d)) if (k !== 'requests' && k !== 'upg') walk(d[k]);
    for (const r of d.requests) for (const k of Object.keys(r)) if (k !== 'id' && k !== 'legacyId' && typeof r[k] === 'string' && map[r[k]]) r[k] = map[r[k]];
  }
  let state;
  try { const old = JSON.parse(localStorage.getItem(KEY) || 'null'); state = old?.schemaVersion === 2 ? { ...seed(), ...old } : seed(); } catch { state = seed(); }
  if (!personas[state.currentRole]) state.currentRole = 'employee';
  function readStored() { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s?.schemaVersion === 2 ? s : null; } catch { return null; } }
  function adoptStored(s) { const role = state.currentRole; state = { ...seed(), ...s }; state.currentRole = role; }
  const STATUS_VI = { approved: 'đã duyệt', rejected: 'đã từ chối', returned: 'đã trả lại', withdrawn: 'đã rút', cancelled: 'đã hủy' };
  let demoOpen = false, mobileOpen = false, previousFocus = null, modalDirty = false, modalReturnFocus = null, pendingTransition = null, routeNotice = '', session = 1;
  const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fold = v => String(v || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').trim();
  const icon = (name, size = 20) => `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name] || ICONS.grid}"/></svg>`;
  const badge = (text, tone = 'neutral') => `<span class="badge ${h(tone)}">${h(text)}</span>`;
  const button = (label, action, attrs = {}, variant = 'primary') => `<button type="button" class="btn btn-${h(variant)}" data-action="${h(action)}" ${Object.entries(attrs).map(([k, v]) => k === 'disabled' ? (v ? 'disabled' : '') : k === 'title' || k === 'role' || k.startsWith('aria-') ? `${h(k)}="${h(v)}"` : `data-${h(k.replace(/[A-Z]/g, c => '-' + c.toLowerCase()))}="${h(v)}"`).join(' ')}>${h(label)}</button>`;
  const list = value => Array.isArray(value) ? value : [];
  const user = () => personas[state.currentRole];
  const has = cap => user().caps.includes(cap);
  const UP = () => window.HRMUpgrade;
  /* ---------- Định tuyến ---------- */
  function parseHash() {
    const raw = String(location.hash || '').replace(/^#?\/?/, ''), [path, query = ''] = raw.split('?');
    const params = new URLSearchParams(query);
    if (!path) return { id: 'dashboard', param: null, params };
    if (path === 'lich-lam-viec') return { id: params.get('bang') === 'hom-nay' ? 'attendance' : params.get('bang') === 'nghi-phep' ? 'leave' : 'shifts', param: null, params };
    if (BY_PATH[path]) return { id: BY_PATH[path], param: null, params };
    for (const [re, id] of DETAIL) { const m = path.match(re); if (m) return { id, param: m[1], params }; }
    if (routes[path] && PATHS[path]) return { id: path, legacy: true, param: null, params };
    return { id: null, unknown: path, params };
  }
  function currentRoute() { return parseHash().id || 'dashboard'; }
  const pathOf = id => PATHS[id] || id;
  function canView(route) {
    const r = routes[route]; if (!r) return false;
    if (!r.caps) return true;
    return r.caps.some(c => has(c)) || (route === 'rewards' && false);
  }
  /* ---------- Quyền với yêu cầu (đơn từ cũ) ---------- */
  const DELEGABLE_TYPES = ['leave', 'leave_cancel', 'timesheet', 'shift', 'attendance'];
  function eligibleRequest(r) {
    const u = user(), up = UP();
    if (r.requesterId === u.id) return false;
    const mgr = up ? up.managerOf(r.requesterId) : null;
    if (DELEGABLE_TYPES.includes(r.type)) return mgr === u.id || Boolean(up?.viaDelegation(u.id, mgr, 'leave') && mgr !== r.requesterId);
    if (r.type === 'task') return list(state.tasks).some(t => t.id === r.relatedId && t.reviewerId === u.id);
    if (r.type === 'profile') return has('hr_admin') || Boolean(up?.delegationsTo(u.id, 'profile').some(d => personaById(d.fromId)?.caps.includes('hr_admin')));
    if (r.type === 'handbook') return has('executive');
    if (r.type === 'idp') return false;
    if (['gov-access', 'gov-workflow'].includes(r.type)) return has('executive');
    if (r.allowedRoles && !r.allowedRoles.includes(u.role) || r.excludedRoles?.includes(u.role) || r.approverId && r.approverId !== u.id) return false;
    if (['compensation', 'reward'].includes(r.type) && u.role === 'hr' && !has('cb')) return false;
    if (u.role === 'hr' && has('cb') && !['compensation', 'reward'].includes(r.type)) return false;
    return ['goal', 'goal_change', 'appeal', 'compensation', 'probation', 'reward', 'training'].includes(r.type) && ['manager', 'hr', 'executive', 'dpo', 'security'].includes(u.role) && Boolean(r.allowedRoles?.includes(u.role));
  }
  const personaById = id => Object.values(personas).find(p => p.id === id);
  function visibleRequests() { const uid = user().id; return list(state.requests).filter(r => r.requesterId === uid || eligibleRequest(r)); }
  function actionableRequests() {
    const uid = user().id;
    return visibleRequests().filter(r => {
      if (r.status !== 'pending' || r.requesterId === uid || !eligibleRequest(r)) return false;
      if (r.type === 'task') return list(state.tasks).some(t => t.id === r.relatedId && t.status === 'submitted');
      if (r.type === 'leave') return list(state.leaves).some(l => l.id === r.relatedId && l.status === 'pending');
      if (r.type === 'leave_cancel') return list(state.leaves).some(l => l.id === r.relatedId && l.status === 'approved' && l.cancelPending);
      if (r.type === 'timesheet') return state.timeStatus === 'submitted';
      if (r.type === 'handbook') return Boolean(state.handbookDraft && state.handbookDraft.authorId !== uid);
      return true;
    });
  }
  const inboxCount = () => UP() ? UP().pendingCount() : actionableRequests().length;
  function workflow(steps, current) {
    return `<ol class="ux-workflow" aria-label="Các bước thực hiện">${steps.map((step, i) => { const s = typeof step === 'string' ? { label: step } : step; return `<li class="ux-workflow-step ${i < current ? 'complete' : i === current ? 'active' : 'pending'}"${i === current ? ' aria-current="step"' : ''}><span class="ux-step-number" aria-hidden="true">${i < current ? icon('check', 16) : i + 1}</span><span><strong>${h(s.label)}</strong>${s.description ? `<small>${h(s.description)}</small>` : ''}<span class="sr-only">${i < current ? ' · Đã qua bước này' : i === current ? ' · Bước hiện tại' : ' · Bước tiếp theo'}</span></span></li>`; }).join('')}</ol>`;
  }
  const emptyState = ({ title, message, action = '' }) => `<div class="empty ux-empty">${icon('inbox', 28)}<h3>${h(title)}</h3><p>${h(message)}</p>${action}</div>`;
  function save() { normalizeCodes(state); try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { toast('Trình duyệt chưa lưu được thay đổi. Giữ trang này mở để tiếp tục; thay đổi có thể mất khi tải lại.', 'warning'); } }
  function audit(action, object) { state.audit.unshift({ id: 'A' + Date.now() + Math.random().toString(36).slice(2, 5), actor: user().name, actorId: user().id, role: roleLabels[state.currentRole], action, object: String(object || ''), time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }), date: state.upg?.clock || '2026-12-03' }); save(); }
  // Thông báo nhanh: 5 giây, kèm mã yêu cầu và liên kết Xem; lỗi không tự tắt (mục 8.5).
  function toast(message, tone = 'success') {
    const root = document.getElementById('toast-root'), el = document.createElement('div'); el.className = 'toast ' + tone;
    const isError = ['error', 'danger', 'warning'].includes(tone);
    el.setAttribute('role', isError ? 'alert' : 'status');
    const mine = pendingCodes.filter(c => c.by === user().id).map(c => c.code); pendingCodes = [];
    const codeText = mine.length && !isError ? ` Mã yêu cầu ${mine.join(', ')}.` : '';
    el.innerHTML = icon(isError ? 'alert' : tone === 'info' ? 'info' : 'checkcircle') + `<span>${h(message + codeText)}</span>` + (mine.length && !isError ? `<button type="button" class="text-link" data-action="app-go-path" data-path="hop-yeu-cau/${h(mine[0])}">Xem</button>` : '') + (isError ? `<button type="button" class="icon-button" data-action="app-toast-close" aria-label="Đóng thông báo">${icon('close', 16)}</button>` : '');
    // Một sự kiện một thông báo: bản trùng nội dung đang hiện được thay, không xếp chồng.
    const same = list(root.children ? [...root.children] : []).find(x => x.dataset?.key === message); if (same) same.remove?.(); if (el.dataset) el.dataset.key = message;
    root.append(el); if (!isError) setTimeout(() => el.remove(), 5000);
  }
  function closeModal() { document.getElementById('modal-root').innerHTML = ''; document.body.style.overflow = ''; modalDirty = false; pendingTransition = null; if (previousFocus?.isConnected) previousFocus.focus(); previousFocus = null; }
  function requestClose(preservePending = false) {
    if (preservePending !== true) pendingTransition = null;
    const modal = document.querySelector('.modal-body');
    if (!modalDirty || !modal) { closeModal(); return; }
    if (modal.querySelector('.ux-unsaved')) return;
    const warning = document.createElement('div'); warning.className = 'ux-unsaved'; warning.setAttribute('role', 'alert');
    warning.innerHTML = `<strong>Bạn có thông tin chưa lưu</strong><p>Tiếp tục nhập hoặc bỏ phần thay đổi trong biểu mẫu này.</p><div class="action-stack">${button('Tiếp tục nhập', 'app-keep-editing', {}, 'secondary')}${button('Bỏ thay đổi', 'app-discard', {}, 'danger')}</div>`;
    modal.prepend(warning); warning.querySelector('button')?.focus();
  }
  function requestTransition(callback) { if (typeof callback !== 'function') return; if (!modalDirty || !document.querySelector('.modal-body')) { callback(); return; } pendingTransition = callback; requestClose(true); }
  // Ô ngày của trình duyệt hiển thị theo ngôn ngữ trình duyệt; luôn kèm dòng "Ngày đã chọn: dd/mm/yyyy" (VĐ-06).
  const viDate = v => /^\d{4}-\d{2}-\d{2}$/.test(v || '') ? v.split('-').reverse().join('/') : '';
  const echoText = v => viDate(v) ? 'Ngày đã chọn: ' + ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'][new Date(v + 'T00:00:00Z').getUTCDay()] + ', ' + viDate(v) : 'Định dạng ngày: dd/mm/yyyy';
  function dateEcho(root) {
    for (const input of root?.querySelectorAll?.('form input[type=date]') || []) {
      if (input.dataset.echo) continue; input.dataset.echo = '1';
      const echo = document.createElement('small'); echo.className = 'upg-date-echo'; echo.id = (input.id || input.name || 'date') + '-echo-' + Math.random().toString(36).slice(2, 6);
      echo.setAttribute('aria-live', 'polite'); echo.textContent = echoText(input.value);
      input.after?.(echo);
    }
  }
  function enhance(root) { setTimeout(() => { const r = root || document.getElementById('app'); window.HRMUX?.enhance(r); dateEcho(r); if (r?.querySelectorAll) window.HRMV4?.dates(r); }, 0); }
  // Lỗi ở đúng trường: đánh dấu trường và hiện thông báo cạnh trường (dùng lớp kiểm tra chung ux.js).
  function fieldError(form, name, message) {
    const input = form?.querySelector?.(`[name="${name}"]`); if (!input?.setCustomValidity) return;
    input.setCustomValidity(message); window.HRMUX?.validateForm?.(form);
  }
  function openModal(title, body, opts = {}) {
    if (!document.querySelector('.modal')) previousFocus = document.activeElement;
    // PAY-BUG-01: dọn thông báo nổi của màn trước để không che nút Lưu/Hủy; thông báo mới khi có hộp thoại hiện ở đầu màn hình (payroll-v12.css).
    const toasts = document.getElementById('toast-root'); if (toasts) toasts.innerHTML = '';
    modalDirty = false; pendingTransition = null; modalReturnFocus = document.activeElement;
    document.getElementById('modal-root').innerHTML = `<div class="modal-backdrop" data-action="app-dismiss-backdrop"><section class="modal ${opts.wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="modal-title"><header class="modal-header"><h2 id="modal-title">${h(title)}</h2><button type="button" class="icon-button" data-action="app-close" aria-label="Đóng hộp thoại">${icon('close')}</button></header><div class="modal-body">${prune(body)}</div></section></div>`;
    window.HRMV4?.decorate(document.getElementById('modal-root'));
    document.body.style.overflow = 'hidden'; enhance(document.getElementById('modal-root'));
    setTimeout(() => { const target = document.querySelector('#modal-root input:not([type=hidden]):not(:disabled),#modal-root textarea:not(:disabled),#modal-root select:not(:disabled),#modal-root .modal-body button:not(:disabled),#modal-root .modal-header button'); target?.focus(); }, 20);
  }
  function setHash(path) { location.hash = '/' + path; }
  function goPath(path) { closeModal(); mobileOpen = false; if (location.hash === '#/' + path) render(); else setHash(path); window.scrollTo({ top: 0, behavior: 'instant' }); }
  function go(id) { if (!routes[id]) id = 'dashboard'; goPath(pathOf(id)); }
  const forbiddenPage = () => `<section class="lock-panel" role="alert">${icon('lock')}<h1>Bạn không có quyền truy cập trang này</h1><p class="muted">Nếu bạn cần quyền, hãy gửi yêu cầu quyền theo quy trình.</p>${button('Về Tổng quan', 'app-go', { route: 'dashboard' })}</section>`;
  const C = {
    get state() { return state; }, user, h, icon, badge, button, save, audit, toast, openModal, closeModal, requestTransition, go, goPath, render, visibleRequests, actionableRequests, workflow, emptyState, forbiddenPage,
    today: '2026-12-03', date: v => v ? new Date(v.length === 10 ? v + 'T12:00:00+07:00' : v).toLocaleDateString('vi-VN') : '—', money: n => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(Number(n) || 0),
    fieldError, requireRole: (...roles) => { if (roles.includes(user().role)) return true; toast('Bạn không có quyền thực hiện thao tác này.', 'warning'); return false; }, roleLabel: r => roleLabels[r] || r, routeInfo: routes, canView, has, param: () => parseHash().param, pathOf, inboxCount,
    download: (name, text, type = 'text/plain') => { const blob = new Blob([text], { type }), url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 2000); }
  };
  window.HRM = C;
  UP()?.bind(C);
  /* ---------- Điều hướng ---------- */
  function hubOf(id) {
    if (id === 'privacy' && has('dpo')) return state.gov?.privacyTab === 'register' ? 'dpo' : 'canhan';
    const pref = has('dpo') ? ['dpo'] : has('security') ? ['truycap'] : [];
    for (const k of [...pref, ...Object.keys(hubs)]) { const hub = hubs[k]; if (hub.cap && !has(hub.cap)) continue; if (hub.tabs.some(([r]) => r === id)) return k; }
    return null;
  }
  const portalVisible = k => (!hubs[k].cap || has(hubs[k].cap)) && hubs[k].tabs.some(([r]) => canView(r));
  const portalEntry = k => hubs[k].tabs.find(([r]) => canView(r))?.[0];
  // Cổng DPO mở Sổ yêu cầu; thẻ Quyền riêng tư cá nhân mở Yêu cầu của tôi (hai điểm vào khác nhau).
  const hubHref = (k, r) => pathOf(r) + (k === 'dpo' && r === 'privacy' ? '?tab=register' : '');
  // Chỉ đồng bộ khi địa chỉ đổi; nút chuyển trong trang (cùng địa chỉ) giữ lựa chọn của người dùng.
  let lastHash = null;
  function syncPrivacyTab() {
    const hash = String(location.hash || ''); if (hash === lastHash) return; lastHash = hash;
    if (currentRoute() !== 'privacy' || !has('dpo') || !state.gov) return;
    state.gov.privacyTab = parseHash().params.get('tab') === 'register' ? 'register' : 'mine';
  }
  // Nhóm menu: chỉ nhóm đang dùng mở sẵn; lựa chọn mở/thu gọn lưu theo từng tài khoản (upg.navPrefs).
  const navPrefs = () => ((state.upg ||= {}).navPrefs ||= {})[user().id] ||= {};
  // Sidebar 224px thu về 64px (≥1024px), lưu theo từng tài khoản (v3).
  const sideCollapsed = () => ((state.upg ||= {}).sidebar ||= {})[user().id] === 'collapsed';
  function navLink(route, label, current, hubKey) {
    if (!canView(route)) return '';
    const r = routes[route], active = current === route || hubKey && !navRoutes().includes(current) && hubOf(current) === hubKey && hubs[hubKey].tabs.some(([t]) => t === current) && navFirstOfHub(hubKey) === route;
    const count = route === 'approvals' ? inboxCount() : 0;
    return `<a class="nav-link ${active ? 'active' : ''}" href="#/${pathOf(route)}" data-route="${route}" title="${h(label || r.label)}" data-tip="${h(label || r.label)}" ${active ? 'aria-current="page"' : ''}>${icon(r.icon)}<span>${h(label || r.label)}</span>${count ? `<span class="nav-count" aria-label="${count} việc chờ xử lý">${count}</span>` : ''}</a>`;
  }
  const navRoutes = () => navTree.flatMap(n => n.items ? n.items.map(i => i[0]) : [n.route]);
  const navFirstOfHub = k => navRoutes().find(r => hubOf(r) === k && canView(r));
  function navHtml() {
    const cur = currentRoute(), detailHub = { 'employee-detail': 'nhansu', 'commitment-detail': 'canhan', 'request-detail': null, 'idp-detail': 'phattrien' }[cur];
    const curHub = detailHub !== undefined ? detailHub : hubOf(cur);
    const item = (route, label) => navLink(route, label, cur, curHub && hubOf(route) === curHub ? curHub : null);
    const groups = navTree.map(n => {
      if (!n.items) return item(n.route, n.label);
      const links = n.items.filter(([r]) => canView(r)); if (!links.length) return '';
      if (sideCollapsed()) return `<div class="v3-nav-flat" role="group" aria-label="${h(n.label)}">${links.map(([r, l]) => item(r, l)).join('')}</div>`;
      const pref = navPrefs()[n.key], inUse = links.some(([r]) => r === cur || curHub && hubOf(r) === curHub);
      return `<details class="ux-nav-group" data-nav-group="${n.key}" ${(pref === undefined ? inUse : pref) ? 'open' : ''}><summary><span>${h(n.label)}</span>${icon('down', 15)}</summary><div class="ux-nav-items">${links.map(([r, l]) => item(r, l)).join('')}</div></details>`;
    }).join('');
    const portals = Object.keys(hubs).filter(k => hubs[k].portal && portalVisible(k));
    const portalHtml = portals.length ? `<div class="upg-portals"><p class="upg-portal-label">Cổng nghiệp vụ</p>${portals.map(k => { const entry = portalEntry(k), active = curHub === k; return `<a class="nav-link ${active ? 'active' : ''}" href="#/${hubHref(k, entry)}" data-route="${entry}" title="${h(hubs[k].label)}" data-tip="${h(hubs[k].label)}" ${active ? 'aria-current="page"' : ''}>${icon(hubs[k].icon)}<span>${h(hubs[k].label)}</span></a>`; }).join('')}</div>` : '';
    return groups + portalHtml;
  }
  function tabsHtml(id) {
    const k = hubOf(id); if (!k) return '';
    const tabs = hubs[k].tabs.filter(([r]) => canView(r)); if (tabs.length < 2) return '';
    return `<nav class="upg-tabs" aria-label="${h(hubs[k].label)}">${tabs.map(([r, l]) => `<a class="upg-tab ${r === id ? 'active' : ''}" href="#/${hubHref(k, r)}" ${r === id ? 'aria-current="page"' : ''}>${h(l)}</a>`).join('')}</nav>`;
  }
  function breadcrumbHtml(id) {
    const parent = { 'employee-detail': ['employees', 'Nhân sự'], 'commitment-detail': ['commitments', 'Cam kết'], 'request-detail': ['approvals', 'Hộp yêu cầu'], 'idp-detail': ['idp', 'Phát triển'] }[id];
    if (!parent) return '';
    return `<nav class="upg-breadcrumb" aria-label="Vị trí"><a href="#/${pathOf(parent[0])}">${h(parent[1])}</a><span aria-hidden="true">›</span><span>${h(parseHash().param || '')}</span></nav>`;
  }
  function mobileLinks() {
    return [['dashboard', 'Tổng quan'], ['approvals', 'Hộp yêu cầu'], ['shifts', 'Lịch làm việc'], ['profile', 'Cá nhân']].filter(([r]) => canView(r)).map(([route, label]) => { const cur = currentRoute(), active = cur === route || (route === 'shifts' && hubOf(cur) === 'lich') || (route === 'profile' && hubOf(cur) === 'canhan'); return `<a class="v3-mobile-nav-item ${active ? 'active' : ''}" href="#/${pathOf(route)}" ${active ? 'aria-current="page"' : ''}>${icon(routes[route].icon, 19)}<span>${h(label)}</span>${route === 'approvals' && inboxCount() ? `<span class="nav-count">${inboxCount()}</span>` : ''}</a>`; }).join('');
  }
  // Bản demo: nhãn trên thanh trên, công cụ trong menu riêng; chỉ render khi ENV === 'demo' (v3).
  function demoChip() {
    if (ENV !== 'demo') return '';
    return `<button type="button" class="v3-demo-chip" id="upg-demo-toggle" data-action="app-demo-toggle" aria-expanded="${demoOpen}" aria-controls="upg-demo-panel" aria-haspopup="true">${icon('settings', 16)}<span>Bản demo</span>${icon('down', 14)}</button>`;
  }
  function demoPanel() {
    if (ENV !== 'demo') return '';
    return `<div class="upg-demo-panel v3-demo-menu" id="upg-demo-panel" role="region" aria-label="Menu bản demo" ${demoOpen ? '' : 'hidden'}>
        <p class="v3-demo-head"><strong>Dữ liệu mẫu</strong> · không phải dữ liệu thật<br><span class="upg-demo-user">Người dùng mẫu: ${h(roleLabels[state.currentRole])} · ${h(user().name)}</span></p>
        <div class="upg-demo-tools">
          <label class="field" for="role-switch"><span>Đổi người dùng mẫu</span><select class="role-picker" id="role-switch" data-change="app-role">${Object.entries(personas).map(([key, p]) => `<option value="${key}" ${state.currentRole === key ? 'selected' : ''}>${h(roleLabels[key])} · ${h(p.name)} (${p.id})</option>`).join('')}</select></label>
          <p class="upg-demo-hint">Vai trò chức năng: ${h(functionalLabels[state.currentRole])}</p>
          <label class="field" for="demo-clock"><span>Đồng hồ mô phỏng</span><input id="demo-clock" type="date" value="${h(state.upg?.clock || C.today)}" data-change="app-clock"></label>
          <div class="upg-demo-actions"><button type="button" class="btn btn-secondary" data-action="upg-run-job">Chạy job nhắc 07:00</button><button type="button" class="btn btn-secondary" data-action="app-go-path" data-path="demo/pham-vi">Phạm vi prototype</button></div>
        </div>
        <div class="upg-demo-danger"><button type="button" class="btn btn-secondary" data-action="app-reset">Đặt lại dữ liệu mẫu…</button><small>Luôn hỏi xác nhận trước khi xóa dữ liệu trải nghiệm.</small></div>
      </div>`;
  }
  const isMac = () => /Mac|iPhone|iPad/.test((typeof navigator !== 'undefined' && (navigator.userAgentData?.platform || navigator.platform)) || '');
  // Bỏ nút/liên kết trong trang trỏ tới màn người dùng không được mở; quyền vẫn kiểm tra lại khi mở trang (S-04).
  function routeOfPath(p) {
    const [path, q = ''] = String(p || '').replace(/&amp;/g, '&').replace(/^#?\/?/, '').split('?');
    if (path === 'lich-lam-viec') { const b = new URLSearchParams(q).get('bang'); return b === 'hom-nay' ? 'attendance' : b === 'nghi-phep' ? 'leave' : 'shifts'; }
    if (BY_PATH[path]) return BY_PATH[path];
    for (const [re, id] of DETAIL) if (re.test(path)) return id;
    return routes[path] ? path : null;
  }
  const blocked = r => Boolean(r && routes[r] && !canView(r));
  function prune(html) {
    return String(html).replace(/<button\b[^>]*>[\s\S]*?<\/button>/g, m => {
      const a = m.match(/data-action="([^"]+)"/)?.[1];
      if (a === 'app-go') return blocked(m.match(/data-route="([^"]+)"/)?.[1]) ? '' : m;
      if (a === 'app-go-path' || a === 'upg-go-path') return blocked(routeOfPath(m.match(/data-path="([^"]+)"/)?.[1])) ? '' : m;
      return m;
    }).replace(/<a\b[^>]*href="#\/([^"]*)"[^>]*>[\s\S]*?<\/a>/g, (m, p) => blocked(routeOfPath(p)) ? '' : m);
  }
  // Dải phạm vi: người xử lý đang xem dữ liệu của một nhân viên cụ thể (mục 5 · 39T/41T/47T).
  // v1.2.1 P0: Hôm nay chỉ hiện công của chính tài khoản (attendance-scope.js) nên không còn dải “Đang xem”.
  const SCOPE_ROUTES = ['leave', 'timesheet'];
  function scopeBanner(id) {
    if (!SCOPE_ROUTES.includes(id) || !['manager', 'hr', 'executive'].includes(user().role)) return '';
    const owner = personas.employee;
    return `<div class="upg-banner info upg-scope" role="note">${icon('user', 16)}<span><strong>Đang xem: ${h(owner.name)} (${owner.id})</strong> · dữ liệu của nhân viên, không phải của bạn. Quyền xem giữ theo cấu hình hiện có.</span></div>`;
  }
  function render(depth = 0) {
    syncPrivacyTab();
    const parsed = parseHash();
    if (depth > 2) { parsed.legacy = false; parsed.unknown = null; parsed.id ||= 'dashboard'; }
    if (parsed.legacy) {
      const keep = new URLSearchParams(); for (const k of ALLOWED_PARAMS) if (parsed.params.get(k)) keep.set(k, parsed.params.get(k));
      const target = pathOf(parsed.id) + (keep.toString() ? (pathOf(parsed.id).includes('?') ? '&' : '?') + keep : '');
      if (location.replace) { location.replace('#/' + target); if (location.hash !== '#/' + target) location.hash = '/' + target; } else location.hash = '/' + target;
      return render(depth + 1);
    }
    if (parsed.unknown) { routeNotice = 'Đường dẫn đã thay đổi. Bạn đang ở Tổng quan.'; location.hash = '/tong-quan'; return render(depth + 1); }
    const id = parsed.id, r = routes[id], u = user(); document.title = (r?.label || 'Không tìm thấy') + ' · PeopleOS'; let content = '';
    const hubLabel = hubs[hubOf(id)]?.label;
    if (hubLabel && hubLabel !== r.label) document.title = r.label + ' · ' + hubLabel + ' · PeopleOS';
    try {
      if (!canView(id)) { state.upg?.deniedLog?.push({ at: state.upg.clock, by: u.id, what: 'Màn hình', object: id }); content = forbiddenPage(); }
      else { const m = modules.find(m => typeof m.views?.[id] === 'function'); content = m ? m.views[id](C) : emptyState({ title: 'Màn hình chưa được nối', message: 'Chức năng này cần được nhóm phát triển kiểm tra.', action: button('Về Tổng quan', 'app-go', { route: 'dashboard' }) }); }
    } catch (e) { console.error(e); content = emptyState({ title: 'Không thể mở màn hình', message: 'Dữ liệu vẫn được giữ lại. Thử mở lại màn hình hoặc quay về Tổng quan.', action: button('Thử mở lại', 'app-retry') + button('Về Tổng quan', 'app-go', { route: 'dashboard' }, 'secondary') }); }
    const notice = routeNotice ? `<div class="upg-banner info" role="status">${icon('info', 16)}<span>${h(routeNotice)}</span></div>` : ''; routeNotice = '';
    const pend = inboxCount();
    const collapsed = sideCollapsed();
    document.getElementById('app').innerHTML = prune(`<div class="app-shell ${collapsed ? 'is-collapsed' : ''}"><div class="mobile-backdrop ${mobileOpen ? 'open' : ''}" data-action="app-menu-close"></div>
      <aside class="sidebar ${mobileOpen ? 'mobile-open' : ''}" id="main-navigation" aria-label="Điều hướng chính">
        <div class="ux-brand-row"><a class="brand" href="#/tong-quan"><span class="brand-mark">P</span><span class="brand-title">PeopleOS</span></a><button type="button" class="icon-button v3-collapse" data-action="app-sidebar-toggle" aria-pressed="${collapsed}" aria-label="${collapsed ? 'Mở rộng menu' : 'Thu gọn menu'}" title="${collapsed ? 'Mở rộng menu' : 'Thu gọn menu'}">${icon(collapsed ? 'chevr' : 'chevl', 18)}</button><button type="button" class="icon-button mobile-nav-close" data-action="app-menu-close" aria-label="Đóng điều hướng">${icon('close')}</button></div>
        <nav class="nav-scroll" aria-label="Chức năng">${navHtml()}</nav>
        <div class="sidebar-bottom"><a class="sidebar-user text-link full" href="#/${pathOf('profile')}" data-tip="${h(u.name)}" title="${h(u.name)}"><span class="avatar">${h(u.initials)}</span><span class="grow"><strong>${h(u.name)}</strong><small>${h(u.title)}</small></span></a></div>
      </aside>
      <div class="main-shell"><header class="topbar">
        <button type="button" class="icon-button mobile-menu" data-action="app-menu" aria-label="Mở điều hướng" aria-expanded="${mobileOpen}" aria-controls="main-navigation">${icon('menu')}</button>
        ${breadcrumbHtml(id) || '<span class="upg-top-spacer"></span>'}<span class="mobile-title">PeopleOS</span>
        <div class="top-actions"><button type="button" class="search-trigger" data-action="app-search" aria-label="Tìm kiếm (${isMac() ? '⌘' : 'Ctrl'} K)" aria-keyshortcuts="${isMac() ? 'Meta+K' : 'Control+K'}">${icon('search', 18)}<span>Tìm màn hình, hồ sơ, yêu cầu</span><kbd>${isMac() ? '⌘ K' : 'Ctrl K'}</kbd></button>${demoChip()}
        <button type="button" class="icon-button" data-action="app-notifications" aria-label="Thông báo${pend ? ' · ' + pend + ' việc cần xử lý' : ''}">${icon('bell')}${pend ? '<span class="notification-dot"></span>' : ''}</button>
        <button type="button" class="icon-button" data-action="app-guide" aria-label="Trợ giúp">${icon('help')}</button></div>
      </header>${demoPanel()}<main class="page-content" id="main" tabindex="-1">${notice}${tabsHtml(id)}${scopeBanner(id)}${content}<nav class="v3-mobile-nav" aria-label="Lối tắt trên điện thoại">${mobileLinks()}</nav></main></div></div>`);
    window.HRMV4?.decorate(document.getElementById('app'));
    enhance();
  }
  /* ---------- Tìm kiếm, thông báo, trợ giúp ---------- */
  function searchResults(q) {
    q = fold(q);
    const candidates = routeList.filter(x => canView(x[0]) && PATHS[x[0]] && x[0] !== 'coverage').map(x => ({ path: pathOf(x[0]), title: x[1], subtitle: hubs[hubOf(x[0])]?.label || 'Màn hình', icon: x[2] }));
    for (const t of list(state.tasks).filter(t => t.ownerId === user().id || t.reviewerId === user().id)) candidates.push({ id: t.id, path: 'cong-viec', title: t.title || 'Công việc', subtitle: 'Công việc · ' + t.id, icon: 'tasks', action: 'app-search-task' });
    if (UP()) candidates.push(...UP().searchRecords());
    const res = candidates.filter(x => fold(x.title + ' ' + x.path + ' ' + x.subtitle).includes(q)).slice(0, 12);
    return res.length ? res.map(x => `<button type="button" class="search-result" data-action="${x.action || 'app-go-path'}" data-path="${h(x.path)}"${x.id ? ` data-id="${h(x.id)}"` : ''}>${icon(x.icon)}<span>${h(x.title)}<small>${h(x.subtitle)}</small></span></button>`).join('') : emptyState({ title: 'Chưa tìm thấy kết quả', message: 'Thử tên ngắn hơn, có dấu hoặc không dấu, hoặc mã như RQ-2026-00001.' });
  }
  function notifications() {
    const items = UP() ? UP().inboxTab('pending') : [], extra = UP()?.notifications() || { soon: [], due: [] };
    const unread = list(state.handbookDocs).filter(d => d.status === 'published' && d.ackRequired && !list(state.handbookAcks).some(a => a.id === d.id && a.version === d.version && a.userId === user().id));
    const sec = (title, rows) => rows.length ? `<section class="ux-notice-item"><strong>${h(title)} (${rows.length})</strong><ul>${rows.slice(0, 6).map(x => `<li>${h(x)}</li>`).join('')}</ul></section>` : '';
    const body = sec('Cần xử lý', items.map(i => `${i.typeLabel} · ${i.title}`)) + sec('Sắp hạn', [...extra.due, ...extra.soon]) + sec('Thông tin', unread.map(d => `Tài liệu cần xác nhận đã đọc: ${d.title} · v${d.version}`));
    openModal('Thông báo', (body || emptyState({ title: 'Bạn đã xem hết thông báo', message: 'Việc mới sẽ xuất hiện tại đây.' })) + (items.length ? button('Mở Hộp yêu cầu', 'app-go', { route: 'approvals' }, 'secondary') : ''));
  }
  function guide() {
    const rows = [['Xin nghỉ', 'Mở Công việc › Lịch làm việc, chọn một ngày chưa qua rồi chọn Xin nghỉ. Mã yêu cầu hiện ngay khi gửi.', 'shifts', 'Xem lịch làm việc'], ['Duyệt việc', 'Mở Hộp yêu cầu › Chờ tôi xử lý. Lý do chỉ bắt buộc khi từ chối hoặc trả lại.', 'approvals', 'Xem Hộp yêu cầu'], ['Kế hoạch phát triển cá nhân (IDP)', 'Mở Phát triển › Năng lực & IDP. Nút chính ở đầu trang luôn là bước tiếp theo.', 'idp', 'Xem kế hoạch'], ['Cam kết với tôi', 'Mở Cá nhân › Cam kết với tôi để xác nhận, theo dõi hạn hoặc phản đối.', 'commitments', 'Xem cam kết']].filter(x => canView(x[2]));
    openModal('Trợ giúp', `<div class="onboarding-cards">${rows.map(([t, d, r, l]) => `<section class="scenario-card"><h3>${h(t)}</h3><p>${h(d)}</p>${button(l, 'app-go', { route: r }, 'secondary')}</section>`).join('')}</div>`, { wide: true });
  }
  /* ---------- Lớp kiểm tra quyền thao tác tập trung (mô phỏng máy chủ) ---------- */
  const PAYROLL_SELF = ['pay-show-external-slip', 'pay-show-internal-slip', 'pay-question-new', 'pay-question', 'pay-slip-select', 'pay-slip-unlock', 'pay-slip-lock', 'pay-slip-download'];
  function guard(m, name) {
    if (m === window.HRMPayrollInternal && !PAYROLL_SELF.includes(name) && !(has('cb') || has('payroll_approver'))) return 'ERR_FORBIDDEN';
    if (/^ops-payroll-/.test(name) && !(has('cb') || has('payroll_approver'))) return 'ERR_FORBIDDEN';
    if (name === 'core-person' && !(has('hr_admin') || has('line_manager'))) return 'ERR_FORBIDDEN';
    return null;
  }
  function deny(code) { state.upg?.deniedLog?.push({ at: state.upg.clock, by: user().id, what: 'Thao tác', object: code }); save(); toast(code + ' · Bạn không có quyền thực hiện thao tác này.', 'error'); }
  function resetSession() {
    session++;
    if (state.coreUI) Object.assign(state.coreUI, { employeeSearch: '', approvalFilter: 'pending', approvalSearch: '', approvalType: 'all', ticketSearch: '' });
    if (state.opsUI) Object.assign(state.opsUI, { taskFilter: 'all', taskSearch: '', taskScope: 'mine' });
    if (state.upg?.ui) state.upg.ui.calDay = '';
    if (state.upg?.ui) Object.assign(state.upg.ui, { inboxTab: 'pending', inboxType: 'all', inboxStatus: 'all', inboxQ: '', inboxFrom: '', inboxTo: '', inboxPage: 1, empQ: '', empPage: 1, hcStatus: 'all', hcDue: 'all', hcQ: '' });
    // Đổi tài khoản mẫu xóa trạng thái xác thực phiếu lương (phiếu ngoài và phiếu nội bộ).
    if (state.payslip) state.payslip.mfa = false;
    if (state.payrollInternal) Object.assign(state.payrollInternal, { slipAccess: null, slipRunId: null, showExternalSlip: false });
    demoOpen = false; modalDirty = false; closeModal(); document.getElementById('toast-root').innerHTML = '';
  }
  const actions = {
    'app-go': el => requestTransition(() => go(el.dataset.route)), 'app-go-path': el => requestTransition(() => goPath(el.dataset.path)), 'app-close': requestClose, 'modal-close': requestClose,
    'app-toast-close': el => el.closest?.('.toast')?.remove(),
    'app-discard': () => { const next = pendingTransition; closeModal(); next?.(); }, 'app-keep-editing': () => { pendingTransition = null; document.querySelector('.ux-unsaved')?.remove(); if (modalReturnFocus?.isConnected) modalReturnFocus.focus(); },
    'app-retry': () => render(),
    'app-sidebar-toggle': () => { const m = ((state.upg ||= {}).sidebar ||= {}); m[user().id] = sideCollapsed() ? 'expanded' : 'collapsed'; save(); render(); setTimeout(() => document.querySelector('.v3-collapse')?.focus(), 0); },
    'app-demo-toggle': () => { demoOpen = !demoOpen; render(); setTimeout(() => document.getElementById(demoOpen ? 'role-switch' : 'upg-demo-toggle')?.focus(), 0); }, 'app-skip': () => document.getElementById('main')?.focus(),
    'app-menu': () => { mobileOpen = !mobileOpen; render(); setTimeout(() => document.querySelector('.mobile-nav-close')?.focus(), 0); },
    'app-menu-close': () => { mobileOpen = false; render(); setTimeout(() => document.querySelector('.mobile-menu')?.focus(), 0); },
    'app-dismiss-backdrop': el => { if (el === eventTarget) requestClose(); },
    'app-search': () => requestTransition(() => openModal('Tìm kiếm', `<label class="field" for="global-search"><span>Bạn muốn tìm gì?</span><input class="input" id="global-search" data-input="app-search" placeholder="Ví dụ: nghỉ phép, Minh Anh, RQ-2026-00001" autocomplete="off" aria-controls="search-results"></label><div class="search-results" id="search-results">${searchResults('')}</div>`)),
    'app-search-task': el => { closeModal(); const t = list(state.tasks).find(x => x.id === el.dataset.id), u = user(); if (!t || !(t.ownerId === u.id || t.reviewerId === u.id)) return toast('Công việc không còn trong phạm vi tìm kiếm.', 'warning'); window.HRMOps.actions['ops-task-detail'](C, { dataset: { id: t.id } }); },
    'app-notifications': notifications, 'app-guide': guide,
    'app-reset': () => openModal('Đặt lại dữ liệu mẫu', `<p>Các thao tác trải nghiệm trong trình duyệt này sẽ được đưa về dữ liệu ban đầu.</p><div class="form-actions">${button('Giữ dữ liệu hiện tại', 'app-close', {}, 'secondary')}${button('Xác nhận đặt lại', 'app-reset-confirm', {}, 'danger')}</div>`),
    'app-reset-confirm': () => { state = seed(); save(); resetSession(); go('dashboard'); render(); toast('Đã đặt lại dữ liệu mẫu.'); }
  };
  let eventTarget = null;
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-action]'); if (!el || el.disabled) return; eventTarget = e.target;
    if (el.dataset.action === 'app-dismiss-backdrop' && e.target !== el) return;
    const name = el.dataset.action, fn = actions[name];
    if (fn) { e.preventDefault(); fn(el); return; }
    const m = modules.find(m => typeof m.actions?.[name] === 'function');
    if (m) { e.preventDefault(); const g = guard(m, name); if (g) return deny(g); try { const inDrawer = Boolean(el.closest?.('.upg-drawer')); m.actions[name](C, el); if (inDrawer && name !== 'upg-inbox-peek' && document.querySelector('.upg-drawer') && el.isConnected !== false && document.querySelector('.upg-drawer')?.contains?.(el)) closeModal(); enhance(document.getElementById('modal-root')); } catch (err) { console.error(err); toast('Thao tác chưa hoàn tất. Dữ liệu đang nhập vẫn được giữ để bạn kiểm tra.', 'error'); } }
  });
  document.addEventListener('submit', e => {
    const f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault();
    for (const d of f.querySelectorAll?.('input[type=date]') || []) refreshEcho(d);
    if (window.HRMUX?.validateForm ? !window.HRMUX.validateForm(f) : !f.reportValidity()) return;
    const name = f.dataset.form, m = modules.find(m => typeof m.forms?.[name] === 'function');
    if (!m) return;
    const g = guard(m, name); if (g) return deny(g);
    // Biểu mẫu đang xử lý: khóa nút gửi, bỏ lần gửi thứ hai (S-08).
    if (f.dataset.busy === 'true') return;
    f.dataset.busy = 'true'; f.setAttribute?.('aria-busy', 'true');
    const submitBtn = f.querySelector?.('[type=submit]'); if (submitBtn) submitBtn.disabled = true;
    try {
      if (name === 'core-approval') return decideLegacy(m, f);
      m.forms[name](C, new FormData(f), f);
    } catch (err) { console.error(err); toast(f.closest?.('#modal-root') ? 'Chưa gửi được biểu mẫu. Dữ liệu bạn nhập vẫn được giữ. Hãy thử lại.' : 'Chưa thể lưu biểu mẫu. Thông tin đang nhập vẫn được giữ để bạn kiểm tra.', 'error'); }
    finally { delete f.dataset.busy; f.removeAttribute?.('aria-busy'); if (submitBtn) submitBtn.disabled = false; }
  });
  // Quyết định đơn từ cũ: ghi người thực hiện thực tế và mã ủy quyền khi duyệt thay (FR-UPG-185); chặn tự duyệt (SOD-UPG-01).
  function decideLegacy(m, f) {
    const fd = new FormData(f), id = fd.get('id'); let r = list(state.requests).find(x => x.id === id || x.legacyId === id);
    const stored = readStored(), sr = r && stored && list(stored.requests).find(x => x.id === r.id);
    if (r && r.status === 'pending' && sr && sr.status !== 'pending') {
      adoptStored(stored); closeModal(); render();
      return toast(`${r.id} · Đơn này vừa được xử lý ở phiên khác (${STATUS_VI[sr.status] || sr.status}). Trạng thái đã được đọc lại, không ghi quyết định thứ hai.`, 'info');
    }
    if (r && r.requesterId === user().id) return deny('ERR_SOD_CONFLICT');
    if (r && r.status === 'pending' && !actionableRequests().some(x => x.id === r.id)) {
      const hadDelegation = list(state.upg?.delegations).some(d => d.toId === user().id);
      return toast(hadDelegation ? 'ERR_PERMISSION_EXPIRED · Quyền của bạn với việc này đã hết hạn. Tải lại trang để cập nhật.' : 'ERR_FORBIDDEN · Bạn không có quyền xử lý yêu cầu này.', 'error');
    }
    const mgr = r && UP()?.managerOf(r.requesterId), d = r && mgr && mgr !== user().id ? UP()?.viaDelegation(user().id, mgr, DELEGABLE_TYPES.includes(r.type) ? 'leave' : 'profile') || (r.type === 'profile' && !has('hr_admin') ? UP()?.delegationsTo(user().id, 'profile')[0] : null) : null;
    m.forms['core-approval'](C, fd, f);
    if (r && r.status !== 'pending' && d) { r.onBehalfOf = d.fromId; r.delegationId = d.id; audit(`Thực hiện thay ${UP().nameOf(d.fromId)} theo ủy quyền ${d.id}`, r.id); }
  }
  document.addEventListener('change', e => {
    if (e.target.dataset.change === 'app-role') {
      if (!personas[e.target.value]) return;
      state.currentRole = e.target.value; resetSession(); save(); window.scrollTo({ top: 0, behavior: 'instant' });
      if (!canView(currentRoute())) go('dashboard'); else render();
      toast('Đã đăng nhập người dùng mẫu ' + user().name + ' (' + roleLabels[state.currentRole] + ').', 'info'); return;
    }
    if (e.target.dataset.change === 'app-clock') { if (/^\d{4}-\d{2}-\d{2}$/.test(e.target.value)) { state.upg.clock = e.target.value; UP()?.onClock(); save(); render(); toast('Đồng hồ mô phỏng: ' + e.target.value.split('-').reverse().join('/'), 'info'); } return; }
    if (e.target.closest?.('#modal-root form[data-form]')) modalDirty = true;
    const name = e.target.dataset.change || e.target.dataset.action;
    if (name) { const m = modules.find(m => typeof m.actions?.[name] === 'function'); if (m && !guard(m, name)) m.actions[name](C, e.target); }
  });
  function refreshEcho(input) { const next = input?.nextElementSibling, echo = next?.classList?.contains('upg-date-echo') ? next : input?.closest?.('.field,label')?.querySelector?.('.upg-date-echo'); if (echo) echo.textContent = echoText(input.value); }
  function clearFieldErrors(t) {
    const form = t.closest?.('form'); if (!form?.querySelectorAll) return;
    for (const x of form.querySelectorAll('input,select,textarea')) if (x.validity?.customError) { x.setCustomValidity(''); }
    if (t.type === 'date') refreshEcho(t);
  }
  // Bắt ở pha capture để xóa lỗi cũ trước khi lớp kiểm tra chung (ux.js) hiển thị lại.
  document.addEventListener('input', e => clearFieldErrors(e.target), true);
  document.addEventListener('change', e => clearFieldErrors(e.target), true);
  document.addEventListener('input', e => {
    if (e.target.dataset.input === 'app-search') { document.getElementById('search-results').innerHTML = searchResults(e.target.value); return; }
    if (e.target.closest?.('#modal-root form[data-form]')) { modalDirty = true; modalReturnFocus = e.target; }
    const name = e.target.dataset.input; if (name) { const m = modules.find(m => typeof m.actions?.[name] === 'function'); m?.actions[name](C, e.target); }
  });
  // Chỉ ghi lựa chọn khi người dùng bấm tiêu đề nhóm (không ghi khi nhóm tự mở theo trang đang xem).
  document.addEventListener('click', e => { const sum = e.target.closest?.('.ux-nav-group > summary'); const d = sum?.parentElement; if (!d?.dataset?.navGroup) return; navPrefs()[d.dataset.navGroup] = !d.open; save(); });
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); actions['app-search'](); }
    // Esc đóng lần lượt: hộp thoại → Công cụ demo → menu Tạo yêu cầu → menu điện thoại; focus về nút mở (S-06).
    if (e.key === 'Escape') {
      const more = document.querySelector('details.upg-more[open]');
      if (document.querySelector('.modal')) requestClose();
      else if (demoOpen) { demoOpen = false; render(); setTimeout(() => document.getElementById('upg-demo-toggle')?.focus(), 0); }
      else if (more) { more.open = false; more.querySelector('summary')?.focus(); }
      else if (mobileOpen) actions['app-menu-close']();
    }
    if (e.key === 'Tab') {
      const scope = document.querySelector('.modal') || (mobileOpen ? document.querySelector('.sidebar') : null); if (!scope) return;
      const items = [...scope.querySelectorAll('button:not(:disabled),input:not(:disabled):not([type=hidden]),textarea:not(:disabled),select:not(:disabled),a[href],summary,[tabindex="0"]')].filter(x => x.offsetParent !== null);
      if (!items.length) return; const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  window.addEventListener('storage', e => {
    if (e.key !== KEY || !e.newValue) return;
    const stored = readStored(); if (!stored) return;
    const openId = document.querySelector('#modal-root form[data-form="core-approval"] [name="id"]')?.value;
    adoptStored(stored);
    const r = openId && list(state.requests).find(x => x.id === openId || x.legacyId === openId);
    if (r && r.status !== 'pending') { closeModal(); toast(`${r.id} · Đơn này vừa được xử lý ở phiên khác (${STATUS_VI[r.status] || r.status}). Trạng thái đã được đọc lại.`, 'info'); }
    if (!document.querySelector('.modal')) render();
  });
  // Bấm ra ngoài menu demo thì đóng menu.
  document.addEventListener('click', e => { if (!demoOpen || e.target.closest?.('#upg-demo-panel,#upg-demo-toggle')) return; demoOpen = false; render(); });
  window.addEventListener('hashchange', () => { if (document.querySelector('.modal')) { if (modalDirty) requestClose(); else closeModal(); } mobileOpen = false; demoOpen = false; render(); document.getElementById('main')?.focus({ preventScroll: true }); });
  render();
})();
