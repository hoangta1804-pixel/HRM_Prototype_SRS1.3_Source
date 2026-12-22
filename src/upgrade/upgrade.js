/* PeopleOS SRS-POS-UPG 1.1 — IDP theo trạng thái, Theo dõi cam kết, Ủy quyền, Hộp yêu cầu 3 tab,
   Tổng quan theo vai trò, hồ sơ có đường dẫn riêng. Dữ liệu giả; lớp kiểm tra quyền tập trung mô phỏng máy chủ (ASM-UPG-04). */
(() => {
  'use strict';
  let C = null;
  const list = v => Array.isArray(v) ? v : [];
  const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fold = v => String(v || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').trim();
  const fmt = d => d ? String(d).slice(0, 10).split('-').reverse().join('/') : '—';
  const addDays = (d, n) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
  const isWeekend = d => [0, 6].includes(new Date(d + 'T00:00:00Z').getUTCDay());
  const addWorkingDays = (d, n) => { let x = d, c = 0; while (c < n) { x = addDays(x, 1); if (!isWeekend(x)) c++; } return x; };
  const diffDays = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
  const clock = () => C.state.upg?.clock || C.today;
  const me = () => C.user();
  const S = () => C.state.upg;
  const pad = n => String(n).padStart(5, '0');

  /* ---------- Từ điển trạng thái dùng chung (mục 8.6) ---------- */
  const STATUS = {
    draft: ['Nháp', 'neutral', 'edit'], proposed: ['Đề xuất', 'neutral', 'edit'],
    // v4: nhóm đang chờ dùng hổ phách, cùng màu với nhãn chờ duyệt trên lịch và nghỉ phép.
    pending: ['Chờ duyệt', 'warning', 'clock'], awaiting: ['Chờ hai bên xác nhận', 'warning', 'clock'], awaiting_completion: ['Chờ xác nhận hoàn thành', 'warning', 'clock'],
    needs_assignment: ['Chờ phân công', 'warning', 'clock'], waiting_anchor: ['Chờ mốc', 'warning', 'clock'], submitted: ['Chờ nghiệm thu', 'warning', 'clock'], waiting_review: ['Chờ nghiệm thu', 'warning', 'clock'],
    returned: ['Yêu cầu sửa', 'warning', 'alert'], reconciling: ['Đang đối soát', 'warning', 'alert'], due_soon: ['Sắp đến hạn', 'warning', 'alert'],
    in_progress: ['Đang thực hiện', 'running', 'arrow'], tracking: ['Đang theo dõi', 'running', 'arrow'], todo: ['Cần làm', 'neutral', 'edit'],
    approved: ['Đã duyệt', 'success', 'check'], completed: ['Hoàn thành', 'success', 'check'], done: ['Đã hoàn thành', 'success', 'check'], accepted: ['Hoàn thành', 'success', 'check'],
    rejected: ['Từ chối', 'danger', 'alert'], overdue: ['Quá hạn', 'danger', 'alert'], overdue_period: ['Quá kỳ', 'danger', 'alert'],
    withdrawn: ['Đã rút', 'neutral', 'minus'], cancelled: ['Đã hủy', 'neutral', 'minus'], closed_incomplete: ['Đóng chưa đạt', 'neutral', 'minus'], admin_closed: ['Đóng hành chính', 'neutral', 'minus'], superseded: ['Đã thay bằng bản mới', 'neutral', 'minus']
  };
  const statusLabel = k => (STATUS[k] || [k === 'completed' ? 'Hoàn thành' : 'Đang xử lý'])[0];
  const pill = (k, label) => { const s = STATUS[k] || ['Đang xử lý', 'neutral', 'info']; return `<span class="upg-status upg-tone-${s[1]}">${C.icon(s[2], 14)}<span>${h(label || s[0])}</span></span>`; };
  const btn = (label, action, data = {}, variant = 'primary', extra = '') => `<button type="button" class="btn btn-${variant}" data-action="${action}" ${Object.entries(data).map(([k, v]) => `data-${k}="${h(v)}"`).join(' ')} ${extra}>${h(label)}</button>`;
  const disabledBtn = (label, reason, variant = 'primary') => `<span class="upg-disabled-wrap"><button type="button" class="btn btn-${variant}" disabled aria-describedby="r-${fold(label).replace(/\W+/g, '-')}">${h(label)}</button><small class="upg-disabled-reason" id="r-${fold(label).replace(/\W+/g, '-')}">${h(reason)}</small></span>`;
  const head = (title, sub = '', actions = '', meta = '') => `<div class="page-heading upg-heading"><div><h1>${title}</h1>${meta ? `<div class="upg-meta">${meta}</div>` : ''}${sub ? `<p class="page-subtitle">${h(sub)}</p>` : ''}</div><div class="page-actions">${actions}</div></div>`;
  const card = (title, body, extra = '') => `<section class="card"><div class="card-header"><h2>${title}</h2>${extra}</div><div class="card-body">${body}</div></section>`;
  const empty = (title, msg, action = '') => `<div class="empty ux-empty">${C.icon('inbox', 28)}<h3>${h(title)}</h3><p>${h(msg)}</p>${action}</div>`;
  const dueText = due => { if (!due) return 'Chờ mốc'; const d = diffDays(clock(), due); return d > 0 ? `còn ${d} ngày` : d === 0 ? 'đến hạn hôm nay' : `quá hạn ${-d} ngày`; };
  const fail = (msg, code) => { C.toast((code ? code + ' · ' : '') + msg, 'error'); return false; };
  const histAt = () => clock();

  /* ---------- Danh bạ, cơ cấu và vai trò chức năng ---------- */
  const DIRECTORY = [
    { id: 'E001', name: 'Nguyễn Minh Anh', title: 'Product Designer', unit: 'Sản phẩm', manager: 'E002', joined: '2024-06-17' },
    { id: 'E002', name: 'Trần Anh Thư', title: 'Product Lead', unit: 'Sản phẩm', manager: 'E006', joined: '2021-03-01' },
    { id: 'E003', name: 'Lê Hoàng Lan', title: 'HR Admin', unit: 'Nhân sự', manager: 'E006', joined: '2020-08-10' },
    { id: 'E004', name: 'Phạm Thu Hà', title: 'Phụ trách bảo vệ dữ liệu', unit: 'Tuân thủ', manager: 'E006', joined: '2022-01-04' },
    { id: 'E005', name: 'Vũ Đức Minh', title: 'Quản trị bảo mật', unit: 'Công nghệ', manager: 'E006', joined: '2021-09-15' },
    { id: 'E006', name: 'Đỗ Gia Huy', title: 'Ban điều hành', unit: 'Điều hành', manager: null, joined: '2018-02-01' },
    { id: 'E007', name: 'Bùi Quốc Bảo', title: 'Product Researcher', unit: 'Sản phẩm', manager: 'E002', joined: '2026-11-10' },
    { id: 'E008', name: 'Đặng Ngọc Mai', title: 'C&B · People Partner', unit: 'Nhân sự', manager: 'E003', joined: '2023-05-02' },
    { id: 'E009', name: 'Phan Hải Nam', title: 'Frontend Engineer', unit: 'Công nghệ', manager: 'E005', joined: '2025-02-17' }
  ];
  const CAPS = { E001: ['employee'], E002: ['employee', 'line_manager'], E003: ['employee', 'hr_admin', 'export'], E004: ['employee', 'dpo'], E005: ['employee', 'security'], E006: ['employee', 'line_manager', 'executive', 'payroll_approver'], E007: ['employee'], E008: ['employee', 'cb', 'payroll_publisher'], E009: ['employee'] };
  const HR_UNITS = { E003: ['Sản phẩm', 'Nhân sự', 'Công nghệ'] };
  const person = id => DIRECTORY.find(p => p.id === id);
  const nameOf = id => person(id)?.name || (id ? 'Người dùng ' + id : 'Chưa có');
  const capsOf = id => CAPS[id] || ['employee'];
  const hasCap = (id, cap) => capsOf(id).includes(cap);
  const has = cap => hasCap(me().id, cap);
  function managerOf(id) {
    const changes = list(S()?.managerChanges).filter(c => c.employeeId === id && c.effective <= clock() && c.applied);
    return changes.length ? changes[changes.length - 1].to : person(id)?.manager || null;
  }
  const reportsOf = id => DIRECTORY.filter(p => managerOf(p.id) === id).map(p => p.id);
  const inHrScope = (uid, pid) => hasCap(uid, 'hr_admin') && (HR_UNITS[uid] || []).includes(person(pid)?.unit);

  /* ---------- Ủy quyền (mục 7.8) ---------- */
  const DELEGABLE = { leave: 'Duyệt đơn từ (nghỉ, đổi ca, công)', idp: 'Duyệt IDP', profile: 'Xử lý yêu cầu cập nhật hồ sơ' };
  const NOT_DELEGABLE = ['Duyệt hoặc công bố bảng lương', 'Vụ việc DPO', 'Quyết định phúc khảo', 'Gán vai trò'];
  const delegationActive = d => d.status === 'active' && d.start <= clock() && clock() <= d.end && delegatorStillHasRight(d);
  function delegatorStillHasRight(d) { return d.scope.every(s => s === 'profile' ? hasCap(d.fromId, 'hr_admin') : hasCap(d.fromId, 'line_manager') || reportsOf(d.fromId).length > 0); }
  const delegationsTo = (uid, scope) => list(S()?.delegations).filter(d => d.toId === uid && d.scope.includes(scope) && delegationActive(d));
  /** Trả về ủy quyền cho phép uid hành động thay approverId cho phạm vi scope, hoặc null. */
  const viaDelegation = (uid, approverId, scope) => delegationsTo(uid, scope).find(d => d.fromId === approverId) || null;

  /* ---------- Sinh mã đối tượng (mục 10.3) ---------- */
  function nextCode(prefix) { const s = S(); s.seq[prefix] = (s.seq[prefix] || 0) + 1; return `${prefix}-${clock().slice(0, 4)}-${pad(s.seq[prefix])}`; }

  /* ---------- Dữ liệu mẫu ---------- */
  const acts = (...a) => a.map(([id, title, type, competency, due, desc]) => ({ id, title, type, competency, due, desc: desc || '' }));
  function seedIdps() {
    return [
      { id: 'IDP-E001-2027', ownerId: 'E001', name: 'Kế hoạch phát triển 2027', periodStart: '2027-01-01', periodEnd: '2027-12-31', everSubmitted: false,
        versions: [{ no: 1, status: 'draft', rev: 1, approverId: null, returnReason: '', competencies: [{ id: 'C01', current: 3, target: 4 }, { id: 'C02', current: 3, target: 4 }],
          activities: acts(['A1', 'Thử nghiệm cải tiến onboarding', 'practice', 'C01', '2027-03-31', 'Thiết kế và chạy thử 2 cải tiến cho luồng onboarding, đo tỷ lệ hoàn thành.'], ['A2', 'Cố vấn cùng trưởng nhóm', 'mentor', 'C02', '2027-06-30', 'Hai tuần một lần, luyện trình bày khuyến nghị.'], ['A3', 'Khóa Data Storytelling', 'learning', 'C01', '2027-04-30', 'Hoàn thành khóa L01 và áp dụng vào một bài trình bày.']) }],
        progress: [], history: [{ at: '2026-12-01', by: 'E001', action: 'Tạo bản nháp v1' }] },
      { id: 'IDP-E001-2026', ownerId: 'E001', name: 'Kế hoạch phát triển 2026', periodStart: '2026-01-01', periodEnd: '2026-12-31', everSubmitted: true,
        versions: [{ no: 1, status: 'completed', rev: 4, approverId: 'E002', returnReason: '', competencies: [{ id: 'C06', current: 2, target: 3 }, { id: 'C04', current: 2, target: 3 }],
          activities: acts(['B1', 'Dẫn dắt thiết kế màn hình đặt lịch', 'practice', 'C06', '2026-06-30'], ['B2', 'Phỏng vấn người dùng cùng Research', 'mentor', 'C04', '2026-09-30']) }],
        progress: [{ id: 'P1', activityId: 'B1', version: 1, percent: 100, note: 'Đã phát hành', evidence: 'Biên bản nghiệm thu thiết kế', at: '2026-06-28' }, { id: 'P2', activityId: 'B2', version: 1, percent: 100, note: '6 buổi phỏng vấn', evidence: 'Báo cáo nghiên cứu', at: '2026-09-20' }],
        history: [{ at: '2026-01-12', by: 'E002', action: 'Duyệt v1' }, { at: '2026-10-02', by: 'E002', action: 'Xác nhận hoàn thành' }] },
      { id: 'IDP-E007-2027', ownerId: 'E007', name: 'Kế hoạch phát triển 2027', periodStart: '2027-01-01', periodEnd: '2027-12-31', everSubmitted: true,
        versions: [{ no: 1, status: 'pending', rev: 2, approverId: 'E002', returnReason: '', submittedAt: '2026-12-02', competencies: [{ id: 'C01', current: 2, target: 3 }, { id: 'C04', current: 3, target: 4 }],
          activities: acts(['Q1', 'Thực hiện nghiên cứu khả dụng quý 1', 'practice', 'C01', '2027-03-31'], ['Q2', 'Cố vấn cùng Product Lead', 'mentor', 'C04', '2027-05-31']) }],
        progress: [], history: [{ at: '2026-12-02', by: 'E007', action: 'Gửi duyệt v1' }] },
      { id: 'IDP-E007-2026', ownerId: 'E007', name: 'Kế hoạch hội nhập 2026', periodStart: '2026-09-01', periodEnd: '2026-11-30', everSubmitted: true,
        versions: [{ no: 1, status: 'in_progress', rev: 3, approverId: 'E002', returnReason: '', competencies: [{ id: 'C03', current: 3, target: 4 }, { id: 'C07', current: 3, target: 4 }],
          activities: acts(['R1', 'Tham gia 2 dự án nghiên cứu', 'practice', 'C03', '2026-11-15'], ['R2', 'Buổi cố vấn với Research Lead', 'mentor', 'C07', '2026-11-30']) }],
        progress: [{ id: 'P3', activityId: 'R1', version: 1, percent: 60, note: 'Hoàn thành dự án đầu tiên', evidence: 'Báo cáo dự án', at: '2026-10-20' }], history: [{ at: '2026-09-05', by: 'E002', action: 'Duyệt v1' }] },
      { id: 'IDP-E002-2027', ownerId: 'E002', name: 'Kế hoạch phát triển 2027', periodStart: '2027-01-01', periodEnd: '2027-12-31', everSubmitted: true,
        versions: [{ no: 1, status: 'pending', rev: 2, approverId: 'E006', returnReason: '', submittedAt: '2026-12-01', competencies: [{ id: 'C09', current: 2, target: 3 }, { id: 'C10', current: 2, target: 3 }],
          activities: acts(['M1', 'Kèm cặp 2 thành viên mới', 'practice', 'C09', '2027-06-30'], ['M2', 'Cố vấn cùng Giám đốc khối', 'mentor', 'C10', '2027-09-30']) }],
        progress: [], history: [{ at: '2026-12-01', by: 'E002', action: 'Gửi duyệt v1' }] },
      { id: 'IDP-E003-2027', ownerId: 'E003', name: 'Kế hoạch phát triển 2027', periodStart: '2027-01-01', periodEnd: '2027-12-31', everSubmitted: true,
        versions: [{ no: 1, status: 'pending', rev: 2, approverId: 'E006', returnReason: '', submittedAt: '2026-12-02', competencies: [{ id: 'C08', current: 2, target: 3 }, { id: 'C02', current: 3, target: 4 }],
          activities: acts(['H1', 'Chủ trì dự án số hóa hồ sơ', 'practice', 'C08', '2027-06-30'], ['H2', 'Khóa Phản hồi tạo động lực', 'learning', 'C02', '2027-03-31'], ['H3', 'Cố vấn cùng CHRO', 'mentor', 'C02', '2027-08-31']) }],
        progress: [], history: [{ at: '2026-12-02', by: 'E003', action: 'Gửi duyệt v1' }] }
    ];
  }
  function cmt(o) {
    return Object.assign({ level: 'normal', backupId: null, anchorType: 'date', anchorDate: null, ruleDays: 0, ruleKind: 'calendar', originalDue: null, currentDue: null, reschedules: 0,
      obligation: 'DELIVER', evidenceType: 'meeting', condition: '', status: 'tracking', version: 1, confirmations: { beneficiary: 'agree', owner: 'agree' }, evidence: [], history: [],
      forwardedTo: null, needsAssignment: false, pendingOwnerId: null, reconcilerId: null, amend: null, cancel: null, archive: null, completedAt: null, delayReason: '', createdBy: 'E003', createdAt: '2026-11-01', sourceId: '' }, o);
  }
  function seedCommitments() {
    return [
      cmt({ id: 'CK-2026-00001', title: 'Buổi cố vấn đầu tiên trong 30 ngày thử việc', content: 'HR và nhân viên thống nhất tổ chức buổi cố vấn đầu tiên với quản lý trực tiếp trong 30 ngày kể từ ngày bắt đầu thử việc.', source: 'probation', sourceId: 'PB-E001',
        beneficiaryId: 'E001', ownerId: 'E002', backupId: 'E006', anchorType: 'probation_start', anchorDate: '2026-11-10', ruleDays: 30, originalDue: '2026-12-10', currentDue: '2026-12-10', evidenceType: 'meeting',
        condition: 'Buổi cố vấn đầu tiên đã diễn ra; cần biên bản hoặc ghi nhận buổi gặp. "Đã gửi lời mời" không đạt.', createdBy: 'E003', createdAt: '2026-11-10', history: [{ at: '2026-11-10', by: 'E003', action: 'Tạo đề xuất v1' }, { at: '2026-11-11', by: 'E001', action: 'Người hưởng đồng ý v1' }, { at: '2026-11-11', by: 'E002', action: 'Chủ trách nhiệm đồng ý v1' }] }),
      cmt({ id: 'CK-2026-00002', title: 'Xem xét điều chỉnh lương sau thử việc', content: 'C&B xem xét mức lương sau đánh giá thử việc và thông báo kết luận cho nhân viên.', source: 'probation', sourceId: 'PB-E001', level: 'salary',
        beneficiaryId: 'E001', ownerId: 'E008', anchorDate: '2027-01-15', originalDue: '2027-01-15', currentDue: '2027-01-15', obligation: 'REVIEW', evidenceType: 'conclusion', condition: 'Có kết luận đã thông báo cho nhân viên, kể cả khi không điều chỉnh.', createdBy: 'E008',
        history: [{ at: '2026-11-12', by: 'E008', action: 'Tạo đề xuất v1' }, { at: '2026-11-13', by: 'E001', action: 'Người hưởng đồng ý v1' }, { at: '2026-11-13', by: 'E008', action: 'Chủ trách nhiệm đồng ý v1' }] }),
      cmt({ id: 'CK-2026-00003', title: 'Hỗ trợ khóa học chuyên môn sau khi IDP được duyệt', content: 'Quản lý đăng ký một khóa nghiên cứu người dùng nâng cao trong 20 ngày làm việc kể từ ngày IDP 2027 được duyệt.', source: 'idp', sourceId: 'IDP-E007-2027',
        beneficiaryId: 'E007', ownerId: 'E002', anchorType: 'idp_approved', ruleDays: 20, ruleKind: 'working', evidenceType: 'document', condition: 'Có xác nhận đăng ký khóa học.', createdBy: 'E002', createdAt: '2026-12-02',
        history: [{ at: '2026-12-02', by: 'E002', action: 'Tạo đề xuất v1' }, { at: '2026-12-02', by: 'E007', action: 'Người hưởng đồng ý v1' }, { at: '2026-12-02', by: 'E002', action: 'Chủ trách nhiệm đồng ý v1' }] }),
      cmt({ id: 'CK-2026-00004', title: 'Đăng ký khóa Data Storytelling trong quý 1/2027', content: 'Quản lý đăng ký và bố trí thời gian học khóa Data Storytelling cho Minh Anh.', source: 'oneonone', sourceId: '1on1-2026-11-28', status: 'awaiting',
        beneficiaryId: 'E001', ownerId: 'E002', anchorDate: '2027-01-05', ruleDays: 0, evidenceType: 'document', condition: 'Có xác nhận đăng ký khóa học.', confirmations: { beneficiary: null, owner: 'agree' }, createdBy: 'E002', createdAt: '2026-11-28',
        history: [{ at: '2026-11-28', by: 'E002', action: 'Tạo đề xuất v1' }, { at: '2026-11-28', by: 'E002', action: 'Gửi xác nhận v1' }, { at: '2026-11-28', by: 'E002', action: 'Chủ trách nhiệm đồng ý v1' }] }),
      cmt({ id: 'CK-2026-00005', title: 'Cấp quyền công cụ thiết kế chuyên dụng', content: 'HR cấp tài khoản công cụ thiết kế bản quyền cho nhân viên.', source: 'recruitment', sourceId: 'REQ-UX-2024', status: 'awaiting_completion',
        beneficiaryId: 'E001', ownerId: 'E003', anchorDate: '2026-11-15', originalDue: '2026-12-15', currentDue: '2026-12-15', ruleDays: 30, evidenceType: 'system', condition: 'Tài khoản đã được cấp và đăng nhập được.', createdBy: 'E003',
        evidence: [{ id: 'EV-1', type: 'system', desc: 'Đã cấp tài khoản mẫu, mã yêu cầu IT-2201', date: '2026-12-02', by: 'E003', version: 1 }],
        history: [{ at: '2026-11-15', by: 'E003', action: 'Tạo đề xuất v1' }, { at: '2026-11-16', by: 'E001', action: 'Người hưởng đồng ý v1' }, { at: '2026-11-16', by: 'E003', action: 'Chủ trách nhiệm đồng ý v1' }, { at: '2026-12-02', by: 'E003', action: 'Ghi bằng chứng: Xác nhận trên hệ thống' }] }),
      cmt({ id: 'CK-2026-00006', title: 'Bố trí người hướng dẫn kỹ thuật', content: 'Bố trí một kỹ sư cấp cao hướng dẫn 4 buổi trong tháng đầu sau khi chuyển nhóm.', source: 'oneonone', sourceId: '1on1-2026-10-30',
        beneficiaryId: 'E009', ownerId: null, needsAssignment: true, anchorDate: '2026-10-31', originalDue: '2026-11-30', currentDue: '2026-11-30', ruleDays: 30, evidenceType: 'minutes', condition: 'Biên bản 4 buổi hướng dẫn.', createdBy: 'E005',
        history: [{ at: '2026-10-31', by: 'E005', action: 'Tạo đề xuất v1' }, { at: '2026-11-01', by: 'E009', action: 'Người hưởng đồng ý v1' }, { at: '2026-11-20', by: 'E003', action: 'Chủ trách nhiệm cũ nghỉ việc: chuyển hàng chờ phân công' }] }),
      cmt({ id: 'CK-2026-00007', title: 'Bàn giao thiết bị làm việc', content: 'Cấp máy tính và màn hình trước ngày nhận việc.', source: 'recruitment', sourceId: 'REQ-RS-2026', status: 'completed', beneficiaryId: 'E007', ownerId: 'E002',
        anchorDate: '2026-11-10', originalDue: '2026-11-25', currentDue: '2026-11-25', ruleDays: 15, evidenceType: 'minutes', completedAt: '2026-11-24', condition: 'Biên bản bàn giao.', createdBy: 'E003',
        evidence: [{ id: 'EV-2', type: 'minutes', desc: 'Biên bản bàn giao thiết bị', date: '2026-11-20', by: 'E002', version: 1 }], history: [{ at: '2026-11-24', by: 'E007', action: 'Người hưởng xác nhận hoàn thành' }] }),
      cmt({ id: 'CK-2026-00008', title: 'Bố trí khóa đào tạo GDPR nâng cao', content: 'Đăng ký khóa GDPR nâng cao cho DPO.', source: 'oneonone', sourceId: '1on1-2026-09-15', status: 'completed', beneficiaryId: 'E004', ownerId: 'E006',
        anchorDate: '2026-09-15', originalDue: '2026-10-30', currentDue: '2026-11-20', reschedules: 2, version: 3, evidenceType: 'document', completedAt: '2026-11-27', delayReason: 'Chờ bên khác', condition: 'Xác nhận đăng ký khóa.', createdBy: 'E006',
        evidence: [{ id: 'EV-3', type: 'document', desc: 'Xác nhận đăng ký khóa học', date: '2026-11-26', by: 'E006', version: 3 }], history: [{ at: '2026-11-27', by: 'E004', action: 'Người hưởng xác nhận hoàn thành' }] })
    ];
  }
  const defaults = {
    upg: { clock: '2026-12-03', seq: { RQ: 0, CK: 8, UQ: 1, WI: 0 }, idMap: {}, reminderKeys: [], tasks: [], managerChanges: [], ldNeeds: [], exports: [], deniedLog: [],
      delegations: [{ id: 'UQ-2026-00001', fromId: 'E006', toId: 'E002', scope: ['idp'], start: '2026-12-03', end: '2026-12-07', reason: 'Công tác nước ngoài', status: 'active', createdAt: '2026-12-02' }],
      ui: { inboxTab: 'pending', inboxType: 'all', inboxStatus: 'all', inboxQ: '', inboxFrom: '', inboxTo: '', inboxPage: 1, empQ: '', empPage: 1, cmtPeriod: 'Q4-2026' } },
    idps: seedIdps(), commitments: seedCommitments()
  };

  /* ================================================================ IDP (mục 5) ================================================================ */
  const IDP_TYPES = { practice: 'Thực hành', mentor: 'Cố vấn', learning: 'Học tập' };
  const compName = id => list(C.state.competencyLibrary).find(c => c.id === id)?.name || id;
  const OPEN_V = ['draft', 'pending', 'returned'], EFFECTIVE_V = ['approved', 'in_progress', 'completed', 'closed_incomplete', 'admin_closed'];
  const effectiveVersion = p => [...p.versions].reverse().find(v => EFFECTIVE_V.includes(v.status)) || null;
  const openVersion = p => { const e = effectiveVersion(p); const v = p.versions[p.versions.length - 1]; return OPEN_V.includes(v.status) && (!e || v.no > e.no) ? v : null; };
  const planStatus = p => (effectiveVersion(p) || p.versions[p.versions.length - 1]).status;
  const isOverdue = p => ['approved', 'in_progress'].includes(planStatus(p)) && p.periodEnd < clock();
  const idps = () => list(C.state.idps);
  const currentPlanOf = uid => idps().filter(p => p.ownerId === uid).sort((a, b) => b.periodStart.localeCompare(a.periodStart))[0] || null;
  /** Quyền theo bảng 5.5; uid là người thao tác. Trả về {view, role, delegation}. */
  function idpRole(p, v, uid = me().id) {
    if (p.ownerId === uid) return { view: true, role: 'owner' };
    const mgr = managerOf(p.ownerId);
    if (mgr === uid) return { view: v.status !== 'draft', role: 'manager' };
    if (v.status === 'pending') { const d = viaDelegation(uid, v.approverId || mgr, 'idp'); if (d && p.ownerId !== uid && p.ownerId !== d.fromId) return { view: true, role: 'delegate', delegation: d }; }
    return { view: false, role: null };
  }
  function canDecideIdp(p, v, uid = me().id) {
    if (v.status !== 'pending') return { ok: false, code: 'ERR_INVALID_STATE', msg: `Không thể duyệt khi kế hoạch đang ${statusLabel(v.status)}.` };
    if (p.ownerId === uid) return { ok: false, code: 'ERR_SOD_CONFLICT', msg: 'Bạn không thể tự duyệt việc của mình.' };
    const approver = managerOf(p.ownerId);
    if (approver === uid) return { ok: true };
    const d = viaDelegation(uid, approver, 'idp');
    if (d && p.ownerId !== d.fromId) return { ok: true, delegation: d };
    const expired = list(S().delegations).some(x => x.toId === uid && x.fromId === approver && x.scope.includes('idp'));
    return expired ? { ok: false, code: 'ERR_PERMISSION_EXPIRED', msg: 'Quyền của bạn với việc này đã hết hạn. Tải lại trang để cập nhật.' } : { ok: false, code: 'ERR_FORBIDDEN', msg: 'Bạn không có quyền xử lý kế hoạch này.' };
  }
  /** BR-UPG-01..04. Trả về danh sách lỗi {code,msg,fix}. */
  function idpConditions(p, v) {
    const out = [], comps = v.competencies.map(c => c.id), uniq = new Set(comps);
    if (comps.length < 2 || comps.length > 3 || uniq.size !== comps.length) out.push({ code: 'ERR_IDP_COMPETENCY_COUNT', msg: `Cần 2 đến 3 năng lực trọng tâm khác nhau; hiện có ${uniq.size}${uniq.size !== comps.length ? ' (có năng lực trùng)' : ''}. Tối đa 3.`, fix: 'comp' });
    for (const c of v.competencies) if (!(c.target > c.current && c.target >= 1 && c.target <= 5)) out.push({ code: 'ERR_IDP_TARGET_LEVEL', msg: `${compName(c.id)}: mức mục tiêu phải lớn hơn mức hiện tại và trong thang 1–5.`, fix: 'comp' });
    const invalid = v.activities.filter(a => !activityValid(p, v, a));
    const valid70 = v.activities.filter(a => activityValid(p, v, a) && ['practice', 'mentor'].includes(a.type));
    if (!valid70.length) out.push({ code: 'ERR_IDP_MISSING_PRACTICE', msg: v.activities.some(a => a.type === 'learning') ? 'Kế hoạch mới chỉ có hoạt động Học tập. Cần thêm ít nhất 1 hoạt động Thực hành hoặc Cố vấn.' : 'Cần ít nhất 1 hoạt động Thực hành hoặc Cố vấn.', fix: 'add' });
    if (invalid.length) out.push({ code: 'ERR_IDP_ACTIVITY_INVALID', msg: `${invalid.length} hoạt động thiếu tên, loại, năng lực trọng tâm hoặc có hạn ngoài kỳ.`, fix: 'edit', activityId: invalid[0].id });
    return out;
  }
  const activityValid = (p, v, a) => Boolean(a.title && IDP_TYPES[a.type] && v.competencies.some(c => c.id === a.competency) && a.due && a.due >= p.periodStart && a.due <= p.periodEnd);
  const latestProgress = (p, aid, ver) => list(p.progress).filter(x => x.activityId === aid && (ver == null || x.version === ver)).slice(-1)[0];
  function idpPrimary(p, v, role) {
    const st = v.status;
    if (role.role === 'owner') {
      if (['draft', 'returned'].includes(st)) {
        const errs = idpConditions(p, v);
        const first = errs[0];
        if (!first) return btn(st === 'returned' ? 'Sửa xong, gửi lại' : 'Gửi duyệt', 'upg-idp-submit', { plan: p.id, no: v.no, rev: v.rev });
        if (first.fix === 'comp') return btn('Chọn năng lực', 'upg-idp-comp', { plan: p.id, no: v.no });
        if (first.fix === 'add') return btn('Thêm hoạt động', 'upg-idp-activity', { plan: p.id, no: v.no });
        return btn('Sửa hoạt động', 'upg-idp-activity', { plan: p.id, no: v.no, id: first.activityId });
      }
      if (['approved', 'in_progress'].includes(st) && !isOverdue(p)) return btn('Ghi tiến độ', 'upg-idp-progress', { plan: p.id, no: v.no });
      return '';
    }
    if (role.role === 'manager' || role.role === 'delegate') {
      if (st === 'pending') return btn('Duyệt', 'upg-idp-decide', { plan: p.id, no: v.no, rev: v.rev, decision: 'approve' });
      if (st === 'in_progress' && role.role === 'manager' && !isOverdue(p)) {
        const missing = v.activities.filter(a => !list(p.progress).some(x => x.activityId === a.id && x.evidence));
        return missing.length ? disabledBtn('Xác nhận hoàn thành', `Còn ${missing.length} hoạt động chưa có minh chứng.`) : btn('Xác nhận hoàn thành', 'upg-idp-complete', { plan: p.id, no: v.no, rev: v.rev });
      }
      if (isOverdue(p) && role.role === 'manager') return btn('Xử lý kế hoạch quá kỳ', 'upg-idp-overdue', { plan: p.id, no: v.no });
    }
    return '';
  }
  function idpSecondary(p, v, role) {
    const st = v.status, out = [];
    if (role.role === 'owner') {
      if (['draft', 'returned'].includes(st)) { out.push(btn('Thêm hoạt động', 'upg-idp-activity', { plan: p.id, no: v.no }, 'secondary'), btn('Chọn năng lực', 'upg-idp-comp', { plan: p.id, no: v.no }, 'secondary')); if (!p.everSubmitted && p.versions.length === 1) out.push(btn('Xóa bản nháp', 'upg-idp-delete', { plan: p.id }, 'ghost')); }
      if (st === 'pending') out.push(btn('Rút lại', 'upg-idp-withdraw', { plan: p.id, no: v.no, rev: v.rev }, 'secondary'));
      if (['approved', 'in_progress'].includes(st) && !openVersion(p) && !isOverdue(p)) out.push(btn('Đề xuất thay đổi mục tiêu', 'upg-idp-revise', { plan: p.id }, 'secondary'));
    }
    if ((role.role === 'manager' || role.role === 'delegate') && st === 'pending') out.push(btn('Yêu cầu sửa', 'upg-idp-decide', { plan: p.id, no: v.no, rev: v.rev, decision: 'return' }, 'secondary'));
    if (role.role === 'manager' && ['approved', 'in_progress'].includes(st) && has('line_manager')) out.push(btn('Ghi nhận cam kết', 'upg-cmt-new', { source: 'idp', sourceid: p.id, beneficiary: p.ownerId }, 'ghost'));
    return out.join('');
  }
  function levelBar(c) {
    return `<span class="upg-level" role="img" aria-label="Mức hiện tại ${c.current} trên 5, mục tiêu ${c.target} trên 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= c.current ? 'cur' : i <= c.target ? 'tgt' : ''}"></i>`).join('')}</span>`;
  }
  function idpPage(p, vNo) {
    const eff = effectiveVersion(p), open = openVersion(p);
    let v = vNo ? p.versions.find(x => x.no === vNo) : null;
    const viewer = me().id;
    if (!v) v = p.ownerId === viewer ? (open && !eff ? open : eff || open || p.versions[p.versions.length - 1]) : (open && open.status === 'pending' && idpRole(p, open).view ? open : eff || open);
    if (!v) return C.forbiddenPage();
    const role = idpRole(p, v);
    if (!role.view) return C.forbiddenPage();
    const errs = ['draft', 'returned'].includes(v.status) ? idpConditions(p, v) : [];
    const owner = person(p.ownerId), overdue = isOverdue(p) && v === eff;
    const meta = `<span>Kỳ ${fmt(p.periodStart).slice(3)}–${fmt(p.periodEnd).slice(3)}</span>${pill(v.status)}${overdue ? pill('overdue_period') : ''}<span class="upg-version">v${v.no}${eff && v.no !== eff.no ? ' · bản sửa' : ''}</span>`;
    const ownerLine = p.ownerId !== viewer ? `<p class="upg-owner-line">Kế hoạch của <strong>${h(owner?.name)}</strong>${role.delegation ? ` · Bạn xử lý thay ${h(nameOf(role.delegation.fromId))} theo ủy quyền ${h(role.delegation.id)}` : ''}</p>` : '';
    const primary = idpPrimary(p, v, role), secondary = idpSecondary(p, v, role);
    const actions = `${primary}${secondary ? `<details class="upg-more"><summary class="btn btn-secondary">Thêm</summary><div class="upg-more-menu">${secondary}</div></details>` : ''}`;
    let banners = '';
    if (v.status === 'returned' && v.returnReason) banners += `<div class="upg-banner warning"><strong>Lý do yêu cầu sửa</strong><p>${h(v.returnReason)}</p></div>`;
    if (v.status === 'pending' && role.role === 'owner') banners += `<div class="upg-banner info">${C.icon('clock', 16)}<span>Đang chờ <strong>${h(nameOf(managerOf(p.ownerId)))}</strong> duyệt. Nội dung, tiến độ và minh chứng đang khóa.</span></div>`;
    if (v.status === 'pending' && role.role !== 'owner') banners += `<div class="upg-banner info">${C.icon('info', 16)}<span>Bạn chỉ duyệt hoặc yêu cầu sửa; quản lý không sửa thay nội dung.</span></div>`;
    if (eff && open && v.no === eff.no && role.role === 'owner') banners += `<div class="upg-banner info">${C.icon('info', 16)}<span>Có bản sửa v${open.no} đang ${h(statusLabel(open.status))}. Bản v${eff.no} vẫn hiệu lực đến khi bản sửa được duyệt.</span>${btn('Mở bản sửa v' + open.no, 'upg-go-path', { path: 'phat-trien/idp/' + p.id + '?v=' + open.no }, 'secondary')}</div>`;
    if (eff && v.no !== eff.no) banners += `<div class="upg-banner info">${C.icon('info', 16)}<span>Đây là bản sửa v${v.no}. Bản v${eff.no} vẫn hiệu lực.</span>${btn('Xem bản hiệu lực v' + eff.no, 'upg-go-path', { path: 'phat-trien/idp/' + p.id + '?v=' + eff.no }, 'ghost')}</div>`;
    if (overdue) banners += `<div class="upg-banner danger">${C.icon('alert', 16)}<span>Kỳ đã kết thúc ngày ${fmt(p.periodEnd)}. Quản lý chọn gia hạn bằng phiên bản mới hoặc đóng chưa đạt; hệ thống không tự hoàn thành.</span></div>`;
    const strip = ['draft', 'returned'].includes(v.status) && role.role === 'owner' ? `<div class="upg-conditions" aria-label="Điều kiện gửi duyệt">${[
      ['Từ 2 đến 3 năng lực trọng tâm', !errs.some(e => e.code === 'ERR_IDP_COMPETENCY_COUNT' || e.code === 'ERR_IDP_TARGET_LEVEL')],
      ['Có ít nhất 1 hoạt động Thực hành hoặc Cố vấn', !errs.some(e => e.code === 'ERR_IDP_MISSING_PRACTICE')],
      ['Mọi hoạt động có đủ thông tin và hạn trong kỳ', !errs.some(e => e.code === 'ERR_IDP_ACTIVITY_INVALID')]
    ].map(([t, ok]) => `<span class="upg-cond ${ok ? 'ok' : 'no'}">${C.icon(ok ? 'check' : 'alert', 15)}${h(t)}<span class="sr-only">${ok ? ' · đạt' : ' · chưa đạt'}</span></span>`).join('')}${errs.length ? `<ul class="upg-errors">${errs.map(e => `<li><code>${e.code}</code> ${h(e.msg)}</li>`).join('')}</ul>` : ''}</div>` : '';
    const isDraftOfRevision = eff && v.no > eff.no;
    const rows = v.activities.map(a => {
      const comp = v.competencies.find(c => c.id === a.competency) || { current: '?', target: '?' };
      const lp = latestProgress(p, a.id, v.no), carried = isDraftOfRevision ? latestProgress(p, a.id, eff.no) : null;
      const next = role.role === 'owner' && ['draft', 'returned'].includes(v.status) ? 'Sửa hoạt động' : role.role === 'owner' && ['approved', 'in_progress'].includes(v.status) ? 'Ghi tiến độ' : 'Xem chi tiết';
      return `<li><button type="button" class="upg-row" data-action="upg-idp-row" data-plan="${h(p.id)}" data-no="${v.no}" data-id="${h(a.id)}">
        <span class="upg-row-main"><strong>${h(compName(a.competency))}</strong> · ${comp.current}/5 → ${comp.target}/5 · ${h(a.title)}</span>
        <span class="upg-row-sub"><span class="upg-tag">${h(IDP_TYPES[a.type] || 'Chưa chọn loại')}</span> Hạn ${fmt(a.due)}${lp ? ` · ${lp.percent}%` : ''}${carried ? ` · <span class="upg-carry">Từ phiên bản ${eff.no}, chưa tính: ${carried.percent}%</span>` : ''}${!activityValid(p, v, a) ? ' · <span class="upg-err-inline">Thiếu thông tin</span>' : ''}</span>
        <span class="upg-row-next">${h(next)} ${C.icon('chevron', 14)}</span></button></li>`;
    }).join('');
    const versionsHist = p.versions.map(x => `<li>v${x.no} · ${h(statusLabel(x.status))}${eff && x.no === eff.no ? ' · đang hiệu lực' : ''} ${x.no !== v.no ? btn('Xem', 'upg-go-path', { path: 'phat-trien/idp/' + p.id + '?v=' + x.no }, 'ghost') : ''}</li>`).join('');
    return head(h(p.name), 'Kế hoạch phát triển cá nhân (IDP)', actions, meta) + ownerLine + banners + strip +
      `<section class="card"><div class="card-header"><h2>Năng lực trọng tâm</h2></div><div class="card-body"><ul class="upg-comp-list">${v.competencies.map(c => `<li class="upg-comp-item"><span class="upg-comp-name">${h(compName(c.id))}</span>${levelBar(c)}<span class="muted small" aria-hidden="true">Hiện tại ${c.current}/5 · mục tiêu ${c.target}/5</span></li>`).join('') || '<li class="muted">Chưa chọn năng lực.</li>'}</ul></div></section>` +
      `<section class="card"><div class="card-header"><h2>Hoạt động</h2><span class="muted small">${v.activities.length} hoạt động</span></div><div class="card-body"><ul class="upg-rows">${rows || '<li class="muted">Chưa có hoạt động. Thêm hoạt động Thực hành hoặc Cố vấn trước.</li>'}</ul></div></section>` +
      `<details class="ux-disclosure upg-disclosure"><summary>Vì sao 70-20-10</summary><div class="ux-disclosure-body"><p>Khoảng 70% phát triển đến từ thực hành trong công việc, 20% từ cố vấn và phản hồi, 10% từ học tập có cấu trúc (SOP-HR-12). Tỷ lệ chỉ để giải thích, không là điều kiện duyệt.</p></div></details>` +
      `<details class="ux-disclosure upg-disclosure"><summary>Lịch sử phiên bản</summary><div class="ux-disclosure-body"><ul>${versionsHist}</ul><ul class="upg-history">${list(p.history).slice().reverse().map(x => `<li>${fmt(x.at)} · ${h(nameOf(x.by))} · ${h(x.action)}</li>`).join('')}</ul></div></details>`;
  }
  function idpListForManager() {
    const mine = idps().filter(p => managerOf(p.ownerId) === me().id).map(p => ({ p, v: openVersion(p) || effectiveVersion(p) || p.versions[p.versions.length - 1] })).filter(({ p, v }) => idpRole(p, v).view);
    return mine.length ? card('Kế hoạch của đội', `<ul class="upg-rows">${mine.map(({ p, v }) => `<li><button type="button" class="upg-row" data-action="upg-go-path" data-path="phat-trien/idp/${h(p.id)}"><span class="upg-row-main"><strong>${h(nameOf(p.ownerId))}</strong> · ${h(p.name)}</span><span class="upg-row-sub">${pill(v.status)}${isOverdue(p) ? pill('overdue_period') : ''}</span><span class="upg-row-next">Mở ${C.icon('chevron', 14)}</span></button></li>`).join('')}</ul>`) : '';
  }
  function getPlan(id) { return idps().find(p => p.id === id); }
  function getVersion(p, no) { return p?.versions.find(v => v.no === Number(no)); }
  function touch(p, v, action) { v.rev = (v.rev || 0) + 1; p.history.push({ at: histAt(), by: me().id, action }); }

  /* ================================================================ Cam kết (mục 6) ================================================================ */
  const CMT_SOURCES = { recruitment: 'Tuyển dụng', probation: 'Thử việc', oneonone: 'Buổi 1:1', idp: 'IDP' };
  const CMT_LEVELS = { normal: 'Thường', restricted: 'Hạn chế', salary: 'Lương & đãi ngộ' };
  const ANCHORS = { date: 'Ngày cụ thể', start_job: 'Ngày nhận việc', probation_start: 'Ngày bắt đầu thử việc', idp_approved: 'Ngày IDP được duyệt' };
  const EVIDENCE = { minutes: 'Biên bản', meeting: 'Ghi nhận buổi gặp', document: 'Tài liệu', system: 'Xác nhận trên hệ thống', conclusion: 'Kết luận đã thông báo', invite: 'Đã gửi lời mời' };
  const OBLIGATION = { REVIEW: 'Xem xét', DELIVER: 'Thực hiện' };
  const OPEN_CMT = ['proposed', 'awaiting', 'tracking', 'awaiting_completion', 'reconciling'];
  const cmts = () => list(C.state.commitments);
  const getCmt = id => cmts().find(c => c.id === id);
  const computeDue = c => c.anchorDate ? (c.ruleKind === 'working' ? addWorkingDays(c.anchorDate, Number(c.ruleDays) || 0) : addDays(c.anchorDate, Number(c.ruleDays) || 0)) : null;
  const cmtFlag = c => c.status === 'tracking' && !c.anchorDate ? 'waiting_anchor' : c.needsAssignment ? 'needs_assignment' : null;
  const isCbUser = uid => hasCap(uid, 'cb');
  /** BR-UPG-32/34: 'full' | 'summary' | 'minimal' | null */
  function cmtAccess(c, uid = me().id) {
    if (c.level === 'salary') return c.beneficiaryId === uid || isCbUser(uid) ? 'full' : null;
    const named = [c.beneficiaryId, c.ownerId, c.reconcilerId, c.forwardedTo].includes(uid) || (c.archive && c.archive.checkerId === uid);
    if (named) return 'full';
    if (c.pendingOwnerId === uid) return 'minimal';
    if (c.status === 'proposed' && c.createdBy === uid) return 'full';
    if (c.level === 'restricted') return inHrScope(uid, c.beneficiaryId) && (c.needsAssignment || c.status === 'reconciling' || c.cancel?.otherConfirmed) ? 'minimal' : null;
    if (inHrScope(uid, c.beneficiaryId) && (c.needsAssignment || c.status === 'reconciling' || c.cancel?.otherConfirmed || c.archive)) return 'minimal';
    if (managerOf(c.beneficiaryId) === uid && !['proposed', 'awaiting'].includes(c.status)) return 'summary';
    return null;
  }
  const visibleCmts = (uid = me().id) => cmts().filter(c => cmtAccess(c, uid));
  function cmtStatusPills(c) { const f = cmtFlag(c); const due = c.currentDue && OPEN_CMT.includes(c.status) ? diffDays(clock(), c.currentDue) : null; return pill(c.status) + (f ? pill(f) : '') + (due != null && due < 0 ? pill('overdue') : due != null && due <= 7 && c.status === 'tracking' ? pill('due_soon') : ''); }
  function cmtHist(c, action) { c.history.push({ at: histAt(), by: me().id, action, version: c.version }); }
  const partyOf = (c, uid) => c.beneficiaryId === uid ? 'beneficiary' : c.ownerId === uid ? 'owner' : null;
  const hrChecker = c => c.level === 'salary' ? (uid => isCbUser(uid)) : (uid => inHrScope(uid, c.beneficiaryId) || isCbUser(uid));
  function cmtPrimary(c, acc) {
    const uid = me().id, party = partyOf(c, uid), out = { primary: '', secondary: [] };
    if (acc !== 'full' && acc !== 'minimal') return out;
    if (c.pendingOwnerId === uid) { out.primary = btn('Nhận bàn giao', 'upg-cmt-handover', { id: c.id, decision: 'accept' }); out.secondary.push(btn('Từ chối nhận', 'upg-cmt-handover', { id: c.id, decision: 'decline' }, 'secondary')); return out; }
    if (acc === 'minimal') {
      if (c.needsAssignment && hrChecker(c)(uid)) out.primary = btn('Phân công người phụ trách', 'upg-cmt-assign', { id: c.id });
      if (c.cancel?.otherConfirmed && hrChecker(c)(uid) && ![c.beneficiaryId, c.ownerId, c.createdBy].includes(uid)) out.primary = btn('Kiểm tra đề nghị hủy', 'upg-cmt-cancel-check', { id: c.id });
      return out;
    }
    if (c.status === 'proposed' && (c.createdBy === uid || party === 'owner')) { out.primary = btn('Gửi xác nhận', 'upg-cmt-send', { id: c.id }); return out; }
    if (c.status === 'awaiting' && party && !c.confirmations[party]) { out.primary = btn('Đồng ý', 'upg-cmt-confirm', { id: c.id, decision: 'agree' }); out.secondary.push(btn('Không đồng ý', 'upg-cmt-confirm', { id: c.id, decision: 'disagree' }, 'secondary')); return out; }
    if (c.amend && party && !c.amend.confirm[party]) { out.primary = btn(`Đồng ý bản sửa v${c.amend.no}`, 'upg-cmt-amend-confirm', { id: c.id, decision: 'agree' }); out.secondary.push(btn('Không đồng ý bản sửa', 'upg-cmt-amend-confirm', { id: c.id, decision: 'disagree' }, 'secondary')); }
    if (c.cancel && !c.cancel.otherConfirmed && party && c.cancel.by !== uid) { out.primary = out.primary || btn('Xác nhận hủy', 'upg-cmt-cancel-confirm', { id: c.id, decision: 'agree' }); out.secondary.push(btn('Không đồng ý hủy', 'upg-cmt-cancel-confirm', { id: c.id, decision: 'disagree' }, 'secondary')); }
    if (c.status === 'tracking') {
      const responsible = c.ownerId === uid || c.forwardedTo === uid;
      if (!c.anchorDate && (responsible || inHrScope(uid, c.beneficiaryId))) out.primary = out.primary || btn('Cập nhật ngày mốc', 'upg-cmt-anchor', { id: c.id });
      else if (responsible) out.primary = out.primary || btn('Ghi bằng chứng', 'upg-cmt-prove', { id: c.id });
      if (c.ownerId === uid && !c.amend) out.secondary.push(btn('Sửa nội dung hoặc hạn', 'upg-cmt-amend', { id: c.id }, 'secondary'));
      if (party && !c.cancel) out.secondary.push(btn('Đề nghị hủy', 'upg-cmt-cancel', { id: c.id }, 'ghost'));
    }
    if (c.status === 'awaiting_completion' && party === 'beneficiary') { out.primary = btn('Xác nhận hoàn thành', 'upg-cmt-complete', { id: c.id, decision: 'complete' }); out.secondary.push(btn('Phản đối', 'upg-cmt-complete', { id: c.id, decision: 'dispute' }, 'secondary')); }
    if (c.status === 'reconciling' && c.reconcilerId === uid) out.primary = btn('Ghi kết luận đối soát', 'upg-cmt-resolve', { id: c.id });
    return out;
  }
  function cmtPage(c) {
    const acc = cmtAccess(c);
    if (!acc) return C.forbiddenPage();
    const { primary, secondary } = cmtPrimary(c, acc);
    const actions = primary + (secondary.length ? `<details class="upg-more"><summary class="btn btn-secondary">Thêm</summary><div class="upg-more-menu">${secondary.join('')}</div></details>` : '');
    const meta = `${cmtStatusPills(c)}<span class="upg-version">v${c.version}</span><span>${c.currentDue ? 'Hạn ' + fmt(c.currentDue) + ' · ' + dueText(c.currentDue) : 'Chờ mốc'}</span>`;
    if (acc === 'minimal') return head(h(c.id), 'Bạn chỉ thấy thông tin tối thiểu cho tới khi nhận phân công hoặc được giao đối soát.', actions, meta) +
      card('Thông tin hàng chờ', `<dl class="detail-grid"><div><dt>Mã</dt><dd>${h(c.id)}</dd></div><div><dt>Hạn</dt><dd>${fmt(c.currentDue)}</dd></div>${c.level === 'normal' ? `<div><dt>Tiêu đề</dt><dd>${h(c.title)}</dd></div><div><dt>Người hưởng</dt><dd>${h(nameOf(c.beneficiaryId))}</dd></div>` : ''}<div><dt>Mức bảo mật</dt><dd>${h(CMT_LEVELS[c.level])}</dd></div></dl>`);
    if (acc === 'summary') return head(h(c.title), 'Bạn là quản lý của người hưởng nên chỉ xem tóm tắt (DEC-UPG-11).', '', meta) + card('Tóm tắt', `<dl class="detail-grid"><div><dt>Mã</dt><dd>${h(c.id)}</dd></div><div><dt>Hạn</dt><dd>${fmt(c.currentDue)}</dd></div><div><dt>Trạng thái</dt><dd>${h(statusLabel(c.status))}</dd></div></dl>`);
    const banners = [
      c.amend ? `<div class="upg-banner info">${C.icon('info', 16)}<span>Bản sửa v${c.amend.no} chờ hai bên xác nhận: ${h(c.amend.reason)}. Bản v${c.version} vẫn được nhắc và tính chỉ số.</span></div>` : '',
      c.cancel ? `<div class="upg-banner warning">${C.icon('alert', 16)}<span>Đề nghị hủy của ${h(nameOf(c.cancel.by))}: ${h(c.cancel.reason)}. ${c.cancel.otherConfirmed ? 'Chờ HR/C&B độc lập kiểm tra.' : 'Chờ bên còn lại xác nhận.'} Trong lúc chờ, nghĩa vụ vẫn chạy.</span></div>` : '',
      c.status === 'reconciling' ? `<div class="upg-banner warning">${C.icon('alert', 16)}<span>Người hưởng phản đối: ${h(c.disputeReason || '')}. Người đối soát: ${h(nameOf(c.reconcilerId) || 'chờ phân công')}.</span></div>` : '',
      c.forwardedTo ? `<div class="upg-banner danger">${C.icon('alert', 16)}<span>Quá hạn, đã chuyển cho người dự phòng ${h(nameOf(c.forwardedTo))}.</span></div>` : ''
    ].join('');
    const versions = list(c.versions);
    return head(h(c.title), '', actions, meta) + banners +
      `<div class="grid-2">${card('Nội dung đã thống nhất', `<p>${h(c.content)}</p><p class="small"><strong>Điều kiện hoàn thành:</strong> ${h(c.condition)} · Bằng chứng cần: <strong>${h(EVIDENCE[c.evidenceType])}</strong></p>`)}
      ${card('Thông tin', `<dl class="detail-grid"><div><dt>Mã</dt><dd>${h(c.id)}</dd></div><div><dt>Người hưởng</dt><dd>${h(nameOf(c.beneficiaryId))}</dd></div><div><dt>Chủ trách nhiệm</dt><dd>${h(c.ownerId ? nameOf(c.ownerId) : 'Chưa có, chờ phân công')}</dd></div><div><dt>Người dự phòng</dt><dd>${h(c.backupId ? nameOf(c.backupId) : 'Không có')}</dd></div><div><dt>Nguồn</dt><dd>${h(CMT_SOURCES[c.source])} · ${h(c.sourceId)}</dd></div><div><dt>Loại nghĩa vụ</dt><dd>${h(OBLIGATION[c.obligation])}</dd></div><div><dt>Mức bảo mật</dt><dd>${h(CMT_LEVELS[c.level])}</dd></div><div><dt>Mốc kích hoạt</dt><dd>${h(ANCHORS[c.anchorType])}: ${c.anchorDate ? fmt(c.anchorDate) : 'Chờ mốc'}</dd></div><div><dt>Quy tắc hạn</dt><dd>${c.ruleDays} ${c.ruleKind === 'working' ? 'ngày làm việc' : 'ngày lịch'}</dd></div><div><dt>Hạn gốc / hạn hiện hành</dt><dd>${fmt(c.originalDue)} / ${fmt(c.currentDue)}</dd></div><div><dt>Số lần dời hạn</dt><dd>${c.reschedules}</dd></div></dl>`)}</div>` +
      card('Bằng chứng', c.evidence.length ? `<ul class="upg-history">${c.evidence.map(e => `<li>${fmt(e.date)} · ${h(EVIDENCE[e.type])} · ${h(e.desc)} · ${h(nameOf(e.by))}</li>`).join('')}</ul>` : '<p class="muted">Chưa có bằng chứng.</p>') +
      `<details class="ux-disclosure upg-disclosure"><summary>Lịch sử và phiên bản</summary><div class="ux-disclosure-body">${versions.length ? `<table class="table"><thead><tr><th>Phiên bản</th><th>Thay đổi</th><th>Người</th><th>Ngày</th><th>Lý do</th></tr></thead><tbody>${versions.map(x => `<tr><td>v${x.no}</td><td>${h(x.changes)}</td><td>${h(nameOf(x.by))}</td><td>${fmt(x.at)}</td><td>${h(x.reason)}</td></tr>`).join('')}</tbody></table>` : ''}<ul class="upg-history">${c.history.slice().reverse().map(x => `<li>${fmt(x.at)} · ${h(nameOf(x.by))} · ${h(x.action)}${x.version ? ' · v' + x.version : ''}</li>`).join('')}</ul></div></details>`;
  }
  function cmtRow(c) {
    const acc = cmtAccess(c), title = acc === 'minimal' && c.level !== 'normal' ? c.id : c.title;
    return `<li><button type="button" class="upg-row" data-action="upg-go-path" data-path="cam-ket/${h(c.id)}"><span class="upg-row-main"><strong>${h(title)}</strong> · ${h(c.id)}</span><span class="upg-row-sub">${cmtStatusPills(c)} ${c.currentDue ? 'Hạn ' + fmt(c.currentDue) + ' · ' + dueText(c.currentDue) : 'Chờ mốc'} · ${h(CMT_LEVELS[c.level])}</span><span class="upg-row-next">Mở ${C.icon('chevron', 14)}</span></button></li>`;
  }
  /* Reminder job (BR-UPG-24/25, FR-UPG-155/157, §6.7) */
  function addTask(t) { const s = S(); s.seq.WI = (s.seq.WI || 0) + 1; s.tasks.push(Object.assign({ id: 'WI-' + pad(s.seq.WI), status: 'open', createdAt: clock() }, t)); }
  function runReminderJob() {
    const s = S(); let created = 0;
    for (const c of cmts()) {
      if (c.status !== 'tracking' || !c.currentDue) continue;
      const d = diffDays(clock(), c.currentDue), assignee = c.forwardedTo || c.ownerId;
      let kind = null;
      if (d < 0 && clock() > addWorkingDays(c.currentDue, 1)) kind = 'FWD'; else if (d <= 0) kind = 'D0'; else if (d <= 7) kind = 'D7';
      if (!kind) continue;
      const key = `${c.id}|v${c.version}|${kind}|${c.currentDue}`;
      if (s.reminderKeys.includes(key)) continue;
      if (kind === 'FWD') {
        const fwdKey = `${c.id}|v${c.version}|FWD|${c.currentDue}`;
        const okBackup = c.backupId && c.backupId !== c.ownerId && c.backupId !== c.beneficiaryId && person(c.backupId);
        if (okBackup && !c.forwardedTo) { c.forwardedTo = c.backupId; addTask({ kind: 'overdue', cmtId: c.id, assigneeId: c.backupId, title: 'Cam kết quá hạn — chuyển cho bạn (dự phòng)', due: c.currentDue, key: fwdKey }); cmtHist(c, 'Quá hạn 1 ngày làm việc: chuyển người dự phòng ' + nameOf(c.backupId)); }
        else if (!okBackup) { c.needsAssignment = true; cmtHist(c, 'Quá hạn, không có dự phòng hợp lệ: chuyển hàng chờ phân công'); }
        s.reminderKeys.push(key); created++; continue;
      }
      if (!assignee) { s.reminderKeys.push(key); continue; }
      addTask({ kind: kind === 'D0' ? 'reminder0' : 'reminder7', cmtId: c.id, assigneeId: assignee, title: kind === 'D0' ? 'Cam kết đến hạn hôm nay' : `Cam kết đến hạn sau ${d} ngày`, due: c.currentDue, key });
      s.reminderKeys.push(key); created++;
    }
    return created;
  }
  function closeTasks(cmtId, kinds) { for (const t of S().tasks) if (t.cmtId === cmtId && t.status === 'open' && (!kinds || kinds.includes(t.kind))) t.status = 'done'; }
  /* Đổi quản lý (FR-UPG-091/162, BR-UPG-27, FR-UPG-115) */
  function applyManagerChange(ch) {
    if (ch.applied || ch.effective > clock()) return;
    ch.applied = true;
    for (const c of cmts()) {
      if (!OPEN_CMT.includes(c.status) || c.beneficiaryId !== ch.employeeId || c.ownerId !== ch.from) continue;
      c.ownerId = null; c.pendingOwnerId = ch.to; closeTasks(c.id);
      if (c.status === 'awaiting' && c.confirmations.owner) c.confirmations.owner = null;
      addTask({ kind: 'handover', cmtId: c.id, assigneeId: ch.to, title: 'Nhận bàn giao cam kết', due: c.currentDue });
      c.history.push({ at: ch.effective, by: ch.by, action: `Đổi quản lý ${nameOf(ch.from)} → ${nameOf(ch.to)}: tạo việc Nhận bàn giao; hạn và lịch sử giữ nguyên`, version: c.version });
    }
    for (const p of idps()) { const v = openVersion(p); if (p.ownerId === ch.employeeId && v?.status === 'pending') { v.approverId = ch.to; p.history.push({ at: ch.effective, by: ch.by, action: 'Chuyển việc duyệt sang quản lý mới ' + nameOf(ch.to) }); } }
  }
  function cmtKpis(period) {
    const [q, y] = period.split('-'), qi = Number(q.slice(1)), start = `${y}-${String((qi - 1) * 3 + 1).padStart(2, '0')}-01`, end = qi === 4 ? `${y}-12-31` : addDays(`${y}-${String(qi * 3 + 1).padStart(2, '0')}-01`, -1);
    const pool = cmts().filter(c => c.level !== 'salary' || has('cb'));
    const due = pool.filter(c => c.currentDue && c.currentDue >= start && c.currentDue <= end && c.currentDue <= clock() && !['proposed', 'awaiting'].includes(c.status) && !(c.status === 'cancelled' && c.cancelledAt && c.cancelledAt < c.currentDue));
    const onTime = due.filter(c => c.status === 'completed' && c.completedAt <= c.currentDue);
    const onTimeOrig = due.filter(c => c.status === 'completed' && c.completedAt <= c.originalDue);
    const missing = pool.filter(c => OPEN_CMT.includes(c.status) && (!c.ownerId || !person(c.ownerId)));
    const lateDays = due.map(c => c.status === 'completed' ? diffDays(c.currentDue, c.completedAt) : OPEN_CMT.includes(c.status) ? diffDays(c.currentDue, clock()) : null).filter(x => x != null && x > 0).sort((a, b) => a - b);
    const median = lateDays.length ? (lateDays.length % 2 ? lateDays[(lateDays.length - 1) / 2] : (lateDays[lateDays.length / 2 - 1] + lateDays[lateDays.length / 2]) / 2) : null;
    const pct = (a, b) => b ? (a / b * 100).toLocaleString('vi-VN', { maximumFractionDigits: 2, minimumFractionDigits: 2 }) + '%' : 'Chưa có dữ liệu';
    return { start, end, denominator: due.length, rate: pct(onTime.length, due.length), rateOriginal: pct(onTimeOrig.length, due.length), missing: missing.length, median, rescheduled: pool.filter(c => c.reschedules >= 2).length, people: new Set(due.map(c => c.beneficiaryId)).size };
  }

  /* ================================================================ Hộp yêu cầu hợp nhất (mục 4.3) ================================================================ */
  const REQ_TYPES = { leave: 'Đơn nghỉ', leave_cancel: 'Hủy nghỉ', timesheet: 'Bảng giờ', shift: 'Đổi ca', attendance: 'Điều chỉnh công', task: 'Nghiệm thu công việc', profile: 'Cập nhật hồ sơ', handbook: 'Sổ tay', goal: 'Mục tiêu', goal_change: 'Đổi mục tiêu', appeal: 'Phúc khảo', compensation: 'Đãi ngộ', probation: 'Thử việc', training: 'Đào tạo', reward: 'Ghi nhận', 'gov-access': 'Quyền truy cập', 'gov-workflow': 'Tuyến duyệt', idp: 'IDP', commitment: 'Cam kết' };
  const LEGACY_STATUS = { pending: 'pending', approved: 'approved', rejected: 'rejected', returned: 'returned', withdrawn: 'withdrawn', cancelled: 'cancelled' };
  function inboxItems() {
    const uid = me().id, items = [];
    const actionable = new Set(C.actionableRequests().map(r => r.id));
    for (const r of C.visibleRequests()) {
      if (r.type === 'idp') continue;
      const mine = r.requesterId === uid, act = actionable.has(r.id);
      let why = '';
      if (act) { const mgr = managerOf(r.requesterId), d = ['leave', 'leave_cancel', 'timesheet', 'shift', 'attendance'].includes(r.type) && mgr !== uid ? viaDelegation(uid, mgr, 'leave') : r.type === 'profile' && !has('hr_admin') ? delegationsTo(uid, 'profile')[0] : null; why = d ? `Ủy quyền từ ${nameOf(d.fromId)} (${d.id})` : 'Người duyệt'; }
      items.push({ key: 'rq:' + r.id, obj: 'rq:' + r.id, code: r.id, alias: r.legacyId || '', kind: 'request', type: r.type, typeLabel: REQ_TYPES[r.type] || 'Yêu cầu', title: r.title, who: r.requester || nameOf(r.requesterId), whoId: r.requesterId, date: r.created, status: LEGACY_STATUS[r.status] || r.status, mine, actionable: act, done: !!r.decidedBy && r.decidedBy === uid, why, open: { action: 'upg-inbox-open', id: r.id } });
    }
    for (const p of idps()) for (const v of p.versions) {
      const role = idpRole(p, v);
      const title = `IDP · ${nameOf(p.ownerId)} · ${p.name}${v.no > 1 ? ' (v' + v.no + ')' : ''}`;
      const base = { obj: 'idp:' + p.id, kind: 'idp', type: 'idp', typeLabel: 'IDP', title, who: nameOf(p.ownerId), whoId: p.ownerId, date: v.submittedAt || p.history[p.history.length - 1]?.at, open: { action: 'upg-go-path', path: 'phat-trien/idp/' + p.id + '?v=' + v.no }, code: p.id + ' v' + v.no };
      if (p.ownerId === uid && p.everSubmitted && v.submittedAt) items.push({ ...base, key: 'idp-mine:' + p.id + v.no, status: v.status, mine: true });
      if (v.status === 'pending' && (role.role === 'manager' || role.role === 'delegate') && canDecideIdp(p, v).ok) items.push({ ...base, key: 'idp:' + p.id + v.no, status: 'pending', actionable: true, why: role.delegation ? `Thực hiện thay ${nameOf(role.delegation.fromId)} theo ủy quyền ${role.delegation.id}` : 'Quản lý trực tiếp', due: v.submittedAt ? addDays(v.submittedAt, 15) : null });
      if (role.role === 'manager' && isOverdue(p) && v === effectiveVersion(p)) items.push({ ...base, key: 'idp-over:' + p.id, title: 'Kế hoạch quá kỳ · ' + nameOf(p.ownerId), status: 'overdue_period', actionable: true, why: 'Quản lý trực tiếp', due: p.periodEnd });
      if (p.history.some(x => x.by === uid && /^(Duyệt|Yêu cầu sửa|Xác nhận hoàn thành|Đóng chưa đạt)/.test(x.action)) && p.ownerId !== uid && v === p.versions[p.versions.length - 1]) items.push({ ...base, key: 'idp-done:' + p.id, status: v.status, done: true });
    }
    for (const c of cmts()) {
      const acc = cmtAccess(c); if (!acc) continue;
      const party = partyOf(c, uid), title = acc === 'minimal' && c.level !== 'normal' ? 'Cam kết ' + c.id : c.level === 'salary' && party !== 'beneficiary' && !has('cb') ? 'Có cập nhật cam kết thuộc nhóm Lương & đãi ngộ' : c.title;
      const base = { obj: 'ck:' + c.id, kind: 'commitment', type: 'commitment', typeLabel: 'Cam kết', title, who: nameOf(c.beneficiaryId), whoId: c.beneficiaryId, date: c.createdAt, code: c.id, due: c.currentDue, open: { action: 'upg-go-path', path: 'cam-ket/' + c.id } };
      const push = (why, status, extra = {}) => items.push({ ...base, key: 'ck:' + c.id + ':' + why, status, actionable: true, why, ...extra });
      if (c.status === 'awaiting' && party && !c.confirmations[party]) push(party === 'beneficiary' ? 'Người hưởng · cần xác nhận' : 'Chủ trách nhiệm · cần xác nhận', 'awaiting');
      if (c.amend && party && !c.amend.confirm[party]) push('Xác nhận bản sửa v' + c.amend.no, 'awaiting');
      if (c.status === 'awaiting_completion' && party === 'beneficiary') push('Người hưởng · xác nhận hoàn thành', 'awaiting_completion');
      if (c.status === 'reconciling' && c.reconcilerId === uid) push('Người đối soát', 'reconciling');
      if (c.cancel && !c.cancel.otherConfirmed && party && c.cancel.by !== uid) push('Xác nhận đề nghị hủy', 'pending');
      if (c.cancel?.otherConfirmed && acc === 'minimal' && hrChecker(c)(uid) && ![c.beneficiaryId, c.ownerId, c.createdBy].includes(uid)) push('Kiểm tra hủy độc lập', 'pending');
      if (c.needsAssignment && acc === 'minimal' && hrChecker(c)(uid)) push(c.level === 'salary' ? 'Hàng chờ C&B' : 'Hàng chờ HR đơn vị', 'needs_assignment');
      if (c.status === 'tracking' && !c.anchorDate && (c.ownerId === uid)) push('Chủ trách nhiệm · cập nhật ngày mốc', 'waiting_anchor');
      if (c.createdBy === uid && c.status !== 'proposed') items.push({ ...base, key: 'ck-mine:' + c.id, status: c.status, mine: true });
      if (c.history.some(x => x.by === uid && /(đồng ý|xác nhận hoàn thành|kết luận|Nhận bàn giao)/i.test(x.action))) items.push({ ...base, key: 'ck-done:' + c.id, status: c.status, done: true });
    }
    for (const t of list(S().tasks)) {
      if (t.assigneeId !== uid || t.status !== 'open') continue;
      const c = getCmt(t.cmtId); if (!c || !cmtAccess(c)) continue;
      const title = c.level === 'salary' && !has('cb') && c.beneficiaryId !== uid ? 'Có cập nhật cam kết thuộc nhóm Lương & đãi ngộ' : `${t.title} · ${t.kind === 'handover' && c.pendingOwnerId === uid ? c.id : c.title}`;
      items.push({ key: 'wi:' + t.id, obj: 'ck:' + c.id, code: t.id, kind: 'task', type: 'commitment', typeLabel: t.kind === 'handover' ? 'Bàn giao cam kết' : 'Nhắc cam kết', title, who: nameOf(c.beneficiaryId), whoId: c.beneficiaryId, date: t.createdAt, due: t.due, status: t.kind === 'handover' ? 'needs_assignment' : t.kind === 'overdue' ? 'overdue' : 'due_soon', actionable: true, why: t.kind === 'overdue' ? 'Người dự phòng' : t.kind === 'handover' ? 'Người nhận bàn giao' : 'Chủ trách nhiệm', open: { action: 'upg-go-path', path: 'cam-ket/' + c.id } });
    }
    return items;
  }
  // Mỗi đối tượng (đơn, kế hoạch, cam kết — kể cả việc nhắc hạn của cam kết) là một dòng; giữ hạn sớm nhất (v3 · cùng quy tắc đếm cho menu, Tổng quan, Hộp yêu cầu).
  const inboxTab = (tab, items = inboxItems()) => {
    const by = new Map();
    for (const i of items.filter(i => tab === 'mine' ? i.mine : tab === 'pending' ? i.actionable : i.done)) {
      const k = i.obj || i.key, cur = by.get(k);
      if (!cur) { by.set(k, { ...i, whys: i.why ? [i.why] : [] }); continue; }
      if (i.why && !cur.whys.includes(i.why)) cur.whys.push(i.why);
      if (i.due && (!cur.due || i.due < cur.due)) cur.due = i.due;
      if (cur.kind === 'task' && i.kind === 'commitment') Object.assign(cur, { kind: i.kind, title: i.title, typeLabel: i.typeLabel, status: i.status, code: i.code, date: i.date });
    }
    return [...by.values()].map(({ whys, ...i }) => ({ ...i, why: whys.join(' · ') }));
  };
  const pendingCount = () => inboxTab('pending').length;

  // Nhãn hạn: quá hạn / đến hạn / còn lại — luôn có chữ, không chỉ màu.
  const dueBadge = due => { if (!due) return ''; const d = diffDays(clock(), due); return `<span class="upg-due ${d < 0 ? 'is-over' : d === 0 ? 'is-today' : d <= 3 ? 'is-soon' : ''}">${d < 0 ? 'Quá hạn ' + -d + ' ngày' : d === 0 ? 'Đến hạn hôm nay' : 'Còn ' + d + ' ngày'} · ${fmt(due)}</span>`; };
  const linkBtn = (label, action, data) => `<button type="button" class="text-link upg-strong upg-object-link" data-action="${action}" ${Object.entries(data).map(([k, v]) => `data-${k}="${h(v)}"`).join(' ')}>${h(label)}</button>`;
  function nextGroups(items) {
    const groups = [['pending', 'Chờ bạn xử lý'], ['own', 'Việc của bạn']].map(([k, label]) => [label, items.filter(n => n.group === k)]).filter(([, rows]) => rows.length);
    return groups.map(([label, rows]) => `<h3 class="upg-group-label">${h(label)} <span class="upg-count">${rows.length}</span></h3><ul class="upg-rows">${rows.map(n => `<li class="upg-next-item"><span class="upg-row-main">${linkBtn(n.title, n.open[0], n.open[1])}<small>${h(n.sub)}</small></span>${n.hasDue ? dueBadge(n.due) : ''}</li>`).join('')}</ul>`).join('');
  }
  // IDP và cam kết mở trong ngăn bên cạnh danh sách, dùng chung nút quyết định với trang đầy đủ (VĐ-02).
  function peekOf(i) {
    const p = i.open?.path || ''; let m;
    if ((m = p.match(/^cam-ket\/(CK-[\w-]+)$/))) return { kind: 'cmt', id: m[1] };
    if ((m = p.match(/^phat-trien\/idp\/([\w-]+)(?:\?v=(\d+))?$/))) return { kind: 'idp', id: m[1], no: m[2] || '' };
    return null;
  }
  const scopeLine = (name, id, extra = '') => `<div class="upg-banner info upg-scope" role="note">${C.icon('user', 16)}<span><strong>Đang xem: ${h(name)}${id ? ' (' + h(id) + ')' : ''}</strong>${extra ? ' · ' + h(extra) : ''}</span></div>`;
  const drawerActions = (primary, secondary) => primary || secondary ? `<div class="upg-drawer-actions">${primary || ''}${secondary || ''}</div>` : '<p class="small muted">Không có thao tác cho bạn ở bước này.</p>';
  function peekIdp(p, no) {
    const v = getVersion(p, no) || openVersion(p) || effectiveVersion(p) || p.versions[p.versions.length - 1], role = idpRole(p, v);
    const body = (p.ownerId !== me().id ? scopeLine('Kế hoạch của ' + nameOf(p.ownerId), p.ownerId, role.delegation ? `thực hiện thay ${nameOf(role.delegation.fromId)} theo ủy quyền ${role.delegation.id}` : '') : '') +
      `<p class="muted">Kế hoạch phát triển cá nhân (IDP) · phiên bản v${v.no}</p><div class="upg-meta">${pill(v.status)}<span>Kỳ ${fmt(p.periodStart)} – ${fmt(p.periodEnd)}</span></div>` +
      `<h3>Năng lực trọng tâm</h3><ul class="upg-comp-list">${v.competencies.map(c => `<li class="upg-comp-item"><span class="upg-comp-name">${h(compName(c.id))}</span>${levelBar(c)}<span class="muted small" aria-hidden="true">Hiện tại ${c.current}/5 · mục tiêu ${c.target}/5</span></li>`).join('') || '<li class="muted">Chưa chọn năng lực.</li>'}</ul>` +
      `<h3>Hoạt động (${v.activities.length})</h3><ul class="upg-drawer-list">${v.activities.map(a => `<li>${h(a.title)} <span class="muted small">· ${h(IDP_TYPES[a.type] || 'Chưa chọn loại')} · hạn ${fmt(a.due)}</span></li>`).join('') || '<li class="muted">Chưa có hoạt động.</li>'}</ul>` +
      drawerActions(idpPrimary(p, v, role), idpSecondary(p, v, role)) +
      `<p class="mt-16">${btn('Mở trang đầy đủ', 'upg-go-path', { path: 'phat-trien/idp/' + p.id + '?v=' + v.no }, 'ghost')}</p>`;
    return [p.name, body];
  }
  function peekCmt(c) {
    const acc = cmtAccess(c); if (!acc) return null;
    const { primary, secondary } = cmtPrimary(c, acc), full = acc === 'full';
    const title = acc === 'minimal' && c.level !== 'normal' ? 'Cam kết ' + c.id : c.level === 'salary' && !has('cb') && c.beneficiaryId !== me().id ? 'Cam kết ' + c.id : c.title;
    const rows = [['Mã', h(c.id)], ['Hạn', c.currentDue ? fmt(c.currentDue) + ' · ' + h(dueText(c.currentDue)) : 'Chờ mốc'], ['Trạng thái', h(statusLabel(c.status))]];
    if (full || c.level === 'normal' && acc === 'minimal') rows.push(['Người hưởng', h(nameOf(c.beneficiaryId))]);
    if (full) rows.push(['Chủ trách nhiệm', h(c.ownerId ? nameOf(c.ownerId) : 'Chưa có, chờ phân công')], ['Mức bảo mật', h(CMT_LEVELS[c.level])]);
    const body = (c.beneficiaryId !== me().id && (full || c.level === 'normal') ? scopeLine('Cam kết với ' + nameOf(c.beneficiaryId), c.beneficiaryId) : '') +
      `<div class="upg-meta">${cmtStatusPills(c)}<span class="upg-version">v${c.version}</span></div><dl class="detail-grid">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` +
      (full ? `<p>${h(c.content)}</p><p class="small"><strong>Điều kiện hoàn thành:</strong> ${h(c.condition)}</p>` : acc === 'summary' ? '<p class="small muted">Bạn là quản lý của người hưởng nên chỉ xem tóm tắt.</p>' : '<p class="small muted">Bạn chỉ thấy thông tin tối thiểu cho tới khi nhận phân công hoặc được giao đối soát.</p>') +
      drawerActions(primary, secondary.join('')) +
      `<p class="mt-16">${btn('Mở trang đầy đủ', 'upg-go-path', { path: 'cam-ket/' + c.id }, 'ghost')}</p>`;
    return [title, body];
  }
  // Nhóm "Tạo yêu cầu" ở thẻ Tôi gửi: chỉ biểu mẫu vai trò hiện tại được dùng.
  function createMenu() {
    const isEmp = me().role === 'employee', own = C.state.profile?.id === me().id;
    const items = [isEmp && C.canView('leave') ? ['Đơn nghỉ phép', 'ops-leave-new'] : null, isEmp && C.canView('shifts') ? ['Đổi ca', 'ops-shift-request'] : null, isEmp && C.canView('attendance') ? ['Điều chỉnh chấm công', 'ops-correction'] : null, own ? ['Cập nhật hồ sơ', 'core-profile-edit'] : null].filter(Boolean);
    if (!items.length) return '';
    return `<details class="upg-more upg-create"><summary class="btn btn-secondary" aria-haspopup="true">${C.icon('plus', 16)}<span>Tạo yêu cầu</span></summary><div class="upg-more-menu" role="group" aria-label="Tạo yêu cầu">${items.map(([l, a]) => btn(l, a, {}, 'ghost')).join('')}</div></details>`;
  }
  /* ================================================================ Tổng quan v3 (docs/ux-v3-audit.md mục 4) ================================================================ */
  const WEEKDAY = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const longDate = d => WEEKDAY[new Date(d + 'T00:00:00Z').getUTCDay()] + ', ' + fmt(d);
  // ops.js tính chấm công theo ngày cố định của bộ mẫu; Tổng quan không tự đổi ngày gốc (XĐ-02).
  const OPS_DAY = '2026-12-03';
  const canTeam = () => has('line_manager') && reportsOf(me().id).length > 0;
  const dashParam = () => new URLSearchParams(String(location.hash || '').split('?')[1] || '').get('tab');
  const TASK_LABEL = { todo: 'Cần làm', in_progress: 'Đang làm', returned: 'Cần bổ sung', submitted: 'Chờ nghiệm thu', accepted: 'Đã nghiệm thu' };
  const taskOpen = t => !['accepted', 'cancelled'].includes(t.status);
  // Ca hôm nay: chỉ dùng dữ liệu thật của bộ mẫu; thiếu dữ liệu hiện "—" kèm lý do, không tạo nút chấm công giả.
  function shiftToday() {
    const day = clock();
    if (!C.canView('attendance')) return { value: '—', sub: 'Tài khoản này không có trang Hôm nay.' };
    // v1.2.1 P0: đọc cùng lớp dữ liệu với trang Hôm nay (attendance-scope.js) — chỉ công của chính tài khoản.
    const A = window.HRMAttendanceScope, t = A ? A.today(C) : null;
    if (t && me().role !== 'employee') {
      if (t.state === 'unlinked') return { value: '—', sub: 'Tài khoản chưa liên kết hồ sơ nhân sự nên chưa có lịch và công cá nhân.' };
      if (t.state === 'no_schedule') return { value: 'Chưa có lịch', sub: 'Bạn chưa có lịch làm việc hôm nay' };
      const s = t.shift, v = `${s.start}–${s.end}`, r = t.record;
      return { value: v, sh: s, a: r || undefined, sub: `Ca ${s.name} · ` + (r?.outTime ? `Đã ra ca ${r.outTime}` : r?.inTime ? `Đã vào ca lúc ${r.inTime}` : 'Chưa ghi nhận công') };
    }
    if (me().role !== 'employee') return { value: '—', sub: 'Bộ dữ liệu mẫu chưa có lịch ca và chấm công cho tài khoản này; chấm công mẫu chỉ có ở vai trò Nhân viên.' };
    const sh = list(C.state.shifts).find(s => s.date === day) || (!isWeekend(day) ? { start: '08:30', end: '17:30', name: 'Hành chính' } : null);
    if (!sh) return { value: 'Ngày nghỉ', sub: 'Không có ca theo lịch mẫu.' };
    const value = `${sh.start}–${sh.end}`, a = C.state.attendance || {};
    if (day !== OPS_DAY || a.date !== day) return { value, sh, sub: `Ca ${sh.name} · Chấm công mẫu chỉ có cho ngày ${fmt(OPS_DAY)}, đồng hồ mẫu đang là ${fmt(day)}.` };
    if (a.source === 'EXTERNAL_READONLY') return { value, sh, a, sub: `Ca ${sh.name} · Công do nguồn bên ngoài ghi nhận (chỉ đọc)` };
    if (a.outTime) return { value, sh, a, sub: `Ca ${sh.name} · Đã ra ca ${a.outTime}` };
    if (a.inTime) return { value, sh, a, sub: `Ca ${sh.name} · Đã vào ca lúc ${a.inTime}`, button: btn('Ra ca', 'ops-checkout', {}, 'primary') };
    return { value, sh, a, sub: `Ca ${sh.name} · Chưa vào ca`, button: btn('Vào ca', 'ops-checkin', {}, 'primary') };
  }
  const openAttrs = i => { const pk = peekOf(i); return pk ? `data-action="upg-inbox-peek" data-kind="${pk.kind}" data-id="${h(pk.id)}"${pk.no ? ` data-no="${pk.no}"` : ''}` : `data-action="${i.open.action}" ${i.open.action === 'upg-go-path' ? `data-path="${h(i.open.path)}"` : `data-id="${h(i.open.id)}"`}`; };
  const objLink = (title, attrs) => `<button type="button" class="text-link upg-strong upg-object-link" ${attrs}>${h(title)}</button>`;
  // Cần làm trước: việc cần tôi xử lý + việc của tôi + kế hoạch nháp; mỗi đối tượng một dòng; quá hạn → hôm nay → hạn gần → chưa có hạn.
  function focusItems() {
    const uid = me().id, out = [], seen = new Set();
    const push = x => { const t = 't:' + fold(x.title); if (seen.has(x.obj) || seen.has(t)) return; seen.add(x.obj); seen.add(t); out.push(x); };
    for (const i of inboxTab('pending')) push({ obj: i.obj || i.key, title: i.title, sub: `Cần tôi xử lý · ${i.typeLabel} · ${i.who}`, due: i.due || '', attrs: openAttrs(i), src: 'pending' });
    for (const t of list(C.state.tasks).filter(t => t.ownerId === uid && taskOpen(t) && t.status !== 'submitted')) push({ obj: 'tk:' + t.id, title: t.title, sub: `Công việc của tôi · ${TASK_LABEL[t.status] || statusLabel(t.status)}`, due: t.due || '', attrs: `data-action="ops-task-detail" data-id="${h(t.id)}"`, src: 'task' });
    const plan = currentPlanOf(uid), v = plan && (openVersion(plan) || effectiveVersion(plan));
    if (v && ['draft', 'returned'].includes(v.status)) push({ obj: 'idp:' + plan.id, title: v.status === 'returned' ? 'Sửa kế hoạch phát triển theo góp ý' : 'Hoàn thiện kế hoạch phát triển', sub: `Kế hoạch của tôi · ${plan.name} · ${v.competencies.length} năng lực đã chọn`, due: '', attrs: 'data-action="upg-go-path" data-path="phat-trien/idp"', src: 'own' });
    const rank = x => { if (!x.due) return 3; const d = diffDays(clock(), x.due); return d < 0 ? 0 : d === 0 ? 1 : 2; };
    return out.sort((a, b) => rank(a) - rank(b) || String(a.due).localeCompare(String(b.due)));
  }
  function agendaToday() {
    const day = clock(), uid = me().id, rows = [], st = shiftToday();
    if (st.sh) rows.push([st.sh.start, `Ca ${st.sh.name} · ${st.sh.start}–${st.sh.end}`]);
    if (st.a?.inTime) rows.push([st.a.inTime, 'Đã vào ca']);
    if (st.a?.outTime) rows.push([st.a.outTime, 'Đã ra ca']);
    for (const l of list(C.state.leaves).filter(l => (l.ownerId || 'E001') === uid && ['pending', 'approved'].includes(l.status) && l.start <= day && l.end >= day)) rows.push(['Cả ngày', `Nghỉ phép · ${l.status === 'approved' ? 'đã duyệt' : 'chờ duyệt'}`]);
    for (const t of list(C.state.tasks).filter(t => t.ownerId === uid && taskOpen(t) && t.due === day)) rows.push(['Trong ngày', 'Hạn công việc: ' + t.title]);
    for (const c of visibleCmts().filter(c => (c.ownerId === uid || c.beneficiaryId === uid) && OPEN_CMT.includes(c.status) && c.currentDue === day)) rows.push(['Trong ngày', 'Hạn cam kết: ' + (c.level === 'salary' && !has('cb') && c.beneficiaryId !== uid ? c.id : c.title)]);
    return rows.sort((a, b) => (/^\d/.test(a[0]) ? 0 : 1) - (/^\d/.test(b[0]) ? 0 : 1) || a[0].localeCompare(b[0]));
  }
  function internalNotices() {
    const uid = me().id, out = [];
    for (const d of list(C.state.handbookDocs).filter(d => d.status === 'published' && d.ackRequired && !list(C.state.handbookAcks).some(a => a.id === d.id && a.version === d.version && a.userId === uid))) out.push(`<li><a href="#/noi-bo/so-tay">${h(d.title)}</a><small>Tài liệu cần xác nhận đã đọc · phiên bản ${h(d.version)}</small></li>`);
    for (const r of list(C.state.recognitions).filter(r => r.date && r.date >= addDays(clock(), -7) && r.date <= clock()).slice(0, 3)) out.push(`<li><a href="#/noi-bo">${h(r.from)} ghi nhận ${h(r.to)}</a><small>${h(r.value)} · ${fmt(r.date)}</small></li>`);
    return out;
  }
  const v3stat = (label, value, sub, action, data, extra = '', cls = '', more = '') => `<div class="v3-stat ${cls}">${action ? `<button type="button" class="v3-stat-link" data-action="${action}" ${Object.entries(data || {}).map(([k, v]) => `data-${k}="${h(v)}"`).join(' ')}>` : '<div class="v3-stat-link">'}<span class="v3-stat-label">${h(label)}</span><strong class="v3-stat-value">${h(value)}</strong><small>${h(sub)}${more ? `<span class="v3-more"> · ${h(more)}</span>` : ''}</small>${action ? '</button>' : '</div>'}${extra}</div>`;
  function myDash() {
    const uid = me().id, st = shiftToday(), mineOpen = inboxTab('mine').filter(i => ['pending', 'awaiting'].includes(i.status));
    const all = focusItems(), dueSoon = all.filter(x => x.due && diffDays(clock(), x.due) <= 7), over = dueSoon.filter(x => diffDays(clock(), x.due) < 0).length;
    const bal = me().role === 'employee' && C.canView('leave') && window.HRMOps?.balance ? window.HRMOps.balance(C) : null;
    const cells = [v3stat('Ca hôm nay', st.value, st.sub, C.canView('attendance') && st.sh ? 'upg-go-path' : '', { path: 'lich-lam-viec?bang=hom-nay' }, st.button ? `<div class="v3-stat-action">${st.button}</div>` : '', 'v3-stat-shift')];
    if (bal) cells.push(v3stat('Phép còn lại', bal.available + ' ngày', `Đang giữ chỗ ${bal.reserved} ngày · đã dùng ${bal.used}/${bal.opening}`, 'upg-go-path', { path: 'lich-lam-viec?bang=nghi-phep' }));
    cells.push(v3stat('Đơn tôi gửi đang chờ', mineOpen.length, mineOpen.length ? 'Chờ người duyệt quyết định' : 'Không có đơn đang chờ', 'upg-go-path', { path: 'hop-yeu-cau?tab=mine' }));
    cells.push(v3stat('Việc đến hạn', dueSoon.length, `Quá hạn ${over} · trong 7 ngày tới ${dueSoon.length - over}`, 'upg-go-path', { path: 'hop-yeu-cau?tab=pending' }));
    const nPend = all.filter(x => x.src === 'pending').length, nTask = list(C.state.tasks).filter(t => (t.ownerId === uid || t.reviewerId === uid) && taskOpen(t)).length;
    const top = all.slice(0, 5);
    const focus = `<section class="card v3-card v3-focus"><div class="card-header"><h2>Cần làm trước</h2><span class="v3-card-meta">${top.length}/${all.length} việc</span></div><div class="card-body">${top.length ? `<ol class="v3-focus-list">${top.map(x => `<li class="v3-focus-row"><span class="v3-focus-main">${objLink(x.title, x.attrs)}<small>${h(x.sub)}</small></span>${x.due ? dueBadge(x.due) : '<span class="upg-due is-none">Chưa có hạn</span>'}</li>`).join('')}</ol>` : `<div class="v3-empty"><strong>Bạn đã xử lý hết việc hôm nay</strong>${C.canView('shifts') ? '<a href="#/lich-lam-viec">Xem lịch làm việc</a>' : ''}</div>`}<p class="v3-card-links"><a href="#/hop-yeu-cau?tab=pending">Cần tôi xử lý (${nPend})</a><a href="#/cong-viec">Công việc của tôi (${nTask})</a></p></div></section>`;
    const ag = agendaToday();
    const agenda = `<section class="card v3-card"><div class="card-header"><h2>Lịch hôm nay</h2>${C.canView('shifts') ? '<a class="v3-card-action" href="#/lich-lam-viec?v=tuan">Xem tuần</a>' : ''}</div><div class="card-body">${ag.length ? `<ul class="v3-agenda">${ag.map(([t, x]) => `<li><span class="v3-agenda-time">${h(t)}</span><span>${h(x)}</span></li>`).join('')}</ul>` : '<p class="muted">Hôm nay chưa có lịch hoặc hạn nào cho tài khoản này.</p>'}</div></section>`;
    const nt = internalNotices();
    const notices = `<section class="card v3-card"><div class="card-header"><h2>Thông báo nội bộ</h2><a class="v3-card-action" href="#/noi-bo">Xem Nội bộ</a></div><div class="card-body">${nt.length ? `<ul class="v3-notice-list">${nt.join('')}</ul>` : '<p class="muted">Không có tài liệu cần xác nhận hay ghi nhận mới trong 7 ngày.</p>'}</div></section>`;
    return `<div class="v3-strip v3-strip-${cells.length}">${cells.join('')}</div><div class="v3-dash-grid"><div class="v3-col-main">${focus}</div><div class="v3-col-side">${agenda}${notices}</div></div>`;
  }
  const leavesOf = pid => list(C.state.leaves).filter(l => (l.ownerId || 'E001') === pid && ['pending', 'approved'].includes(l.status));
  function teamDash(teamIds) {
    const day = clock(), pend = inboxTab('pending');
    const offToday = teamIds.filter(p => leavesOf(p).some(l => l.status === 'approved' && l.start <= day && l.end >= day));
    const withLeaveData = teamIds.filter(p => list(C.state.leaves).some(l => (l.ownerId || 'E001') === p)).length;
    const teamTasks = list(C.state.tasks).filter(t => teamIds.includes(t.ownerId) && taskOpen(t));
    const overdue = teamTasks.filter(t => t.due && t.due < day);
    const byType = pend.reduce((m, i) => (m[i.typeLabel] = (m[i.typeLabel] || 0) + 1, m), {});
    const cells = [
      v3stat('Đang làm việc', `${teamIds.length - offToday.length}/${teamIds.length}`, `Tính đến ${fmt(day)}`, 'upg-go-path', { path: 'lich-lam-viec?bang=hom-nay' }, '', '', 'không gồm người nghỉ đã duyệt'),
      v3stat('Nghỉ hôm nay', offToday.length, `Tính đến ${fmt(day)}`, 'upg-go-path', { path: 'lich-lam-viec?bang=nghi-phep' }, '', '', `dữ liệu nghỉ có cho ${withLeaveData}/${teamIds.length} người`),
      v3stat('Chờ tôi duyệt', pend.length, 'Mọi thời điểm', 'upg-go-path', { path: 'hop-yeu-cau?tab=pending' }, '', 'v3-stat-pending', Object.entries(byType).map(([k, n]) => `${k} ${n}`).join(' · ') || 'không có việc chờ'),
      v3stat('Việc quá hạn', overdue.length, `Tính đến ${fmt(day)}`, 'upg-task-overdue', {}, '', '', 'công việc của nhóm')
    ];
    const reqRows = pend.slice(0, 8).map(i => { const r = i.kind === 'request' ? list(C.state.requests).find(x => x.id === i.code) : null, l = r && ['leave', 'leave_cancel'].includes(r.type) ? list(C.state.leaves).find(x => x.id === r.relatedId) : null;
      const when = l ? `${fmt(l.start)}–${fmt(l.end)} · ${l.days} ngày` : i.due ? 'Hạn ' + fmt(i.due) : 'Gửi ' + fmt(i.date);
      return `<tr><td data-label="Người gửi"><strong>${h(i.who)}</strong><div class="secondary">${h(i.title)}</div></td><td data-label="Loại">${h(i.typeLabel)}</td><td data-label="Thời gian áp dụng" class="upg-nowrap">${h(when)}</td><td data-label="Trạng thái">${pill(i.status)}</td><td><button type="button" class="btn btn-secondary v3-open-req" ${openAttrs(i)}>Xem đơn</button></td></tr>`; }).join('');
    const reqs = `<section class="card v3-card v3-requests"><div class="card-header"><h2>Đơn chờ duyệt</h2><span class="v3-card-meta">${pend.length} đơn · mọi thời điểm</span></div><div class="card-body">${pend.length ? `<div class="table-wrap"><table class="table upg-table v3-table"><thead><tr><th>Người gửi</th><th>Loại</th><th>Thời gian áp dụng</th><th>Trạng thái</th><th><span class="sr-only">Hành động</span></th></tr></thead><tbody>${reqRows}</tbody></table></div>${pend.length > 8 ? `<p class="v3-card-links"><a href="#/hop-yeu-cau?tab=pending">Xem tất cả ${pend.length} đơn trong Hộp yêu cầu</a></p>` : ''}` : '<div class="v3-empty"><strong>Không có đơn chờ bạn duyệt</strong><a href="#/hop-yeu-cau">Mở Hộp yêu cầu</a></div>'}</div></section>`;
    const days = []; for (let d = day; days.length < 7; d = addDays(d, 1)) if (!isWeekend(d)) days.push(d);
    const absent = teamIds.flatMap(p => leavesOf(p).filter(l => l.start <= days[days.length - 1] && l.end >= days[0]).map(l => ({ p, l }))).sort((a, b) => a.l.start.localeCompare(b.l.start));
    const absence = `<section class="card v3-card"><div class="card-header"><h2>Lịch vắng mặt</h2><span class="v3-card-meta">${fmt(days[0])}–${fmt(days[days.length - 1])} · 7 ngày làm việc</span></div><div class="card-body">${absent.length ? `<ul class="v3-agenda">${absent.map(({ p, l }) => `<li><span class="v3-agenda-time">${fmt(l.start)}–${fmt(l.end)}</span><span>${h(nameOf(p))} · ${l.status === 'approved' ? 'vắng' : 'chờ duyệt'}</span></li>`).join('')}</ul>` : '<p class="muted">Không có lịch vắng trong 7 ngày làm việc tới.</p>'}<p class="small muted">Chỉ hiện tên và trạng thái, không hiện lý do nghỉ. Dữ liệu nghỉ mẫu có cho ${withLeaveData}/${teamIds.length} người.</p></div></section>`;
    const risk = teamTasks.filter(t => t.due && diffDays(day, t.due) <= 2 && t.status !== 'submitted').sort((a, b) => a.due.localeCompare(b.due));
    const late = `<section class="card v3-card"><div class="card-header"><h2>Việc sắp trễ</h2><span class="v3-card-meta">Quá hạn hoặc còn ≤ 2 ngày</span></div><div class="card-body">${risk.length ? `<ol class="v3-focus-list">${risk.map(t => `<li class="v3-focus-row"><span class="v3-focus-main">${objLink(t.title, `data-action="ops-task-detail" data-id="${h(t.id)}"`)}<small>Phụ trách: ${h(t.owner || nameOf(t.ownerId))} · ${h(TASK_LABEL[t.status] || statusLabel(t.status))}</small></span>${dueBadge(t.due)}</li>`).join('')}</ol>` : '<p class="muted">Không có việc sắp trễ.</p>'}</div></section>`;
    return `<div class="v3-strip v3-strip-4">${cells.join('')}</div><div class="v3-dash-grid"><div class="v3-col-main">${reqs}${late}</div><div class="v3-col-side">${absence}</div></div>`;
  }
  // Ngăn chi tiết đơn nghỉ: tác động tới lịch nhóm — chỉ tên và trạng thái, không lý do của người khác.
  function teamImpact(r) {
    if (!r || !['leave', 'leave_cancel'].includes(r.type)) return '';
    const l = list(C.state.leaves).find(x => x.id === r.relatedId); if (!l) return '';
    const peers = reportsOf(managerOf(r.requesterId)).filter(p => p !== r.requesterId);
    const clash = peers.flatMap(p => leavesOf(p).filter(x => x.start <= l.end && x.end >= l.start).map(x => `${nameOf(p)} · ${x.status === 'approved' ? 'vắng' : 'chờ duyệt'} ${fmt(x.start)}–${fmt(x.end)}`));
    const known = peers.filter(p => list(C.state.leaves).some(x => (x.ownerId || 'E001') === p)).length;
    const verdict = clash.length ? `<ul>${clash.map(x => `<li>${h(x)}</li>`).join('')}</ul>` : known < peers.length ? '<p>Chưa có dữ liệu nghỉ của các thành viên khác trong nhóm, nên chưa đánh giá được trùng lịch.</p>' : '<p>Không trùng lịch nghỉ của thành viên khác trong nhóm.</p>';
    return `<section class="v3-impact" aria-label="Tác động tới lịch nhóm"><h3>Tác động tới lịch nhóm</h3><p>${fmt(l.start)}–${fmt(l.end)} · ${l.days} ngày làm việc.</p>${verdict}<a href="#/lich-lam-viec?bang=nghi-phep">Mở trang Nghỉ phép</a></section>`;
  }
  /* ================================================================ Views ================================================================ */
  const views = {
    dashboard() {
      const u = me(), uid = u.id, first = u.short || u.name, team = canTeam(), want = dashParam();
      const denied = want === 'nhom' && !team, scope = want === 'nhom' && team ? 'nhom' : want === 'toi' ? 'toi' : team ? 'nhom' : 'toi';
      const seg = team ? `<nav class="v3-seg" aria-label="Phạm vi Tổng quan">${[['toi', 'Của tôi'], ['nhom', 'Nhóm của tôi']].map(([k, l]) => `<a class="v3-seg-item ${scope === k ? 'active' : ''}" href="#/tong-quan?tab=${k}" ${scope === k ? 'aria-current="page"' : ''}>${l}</a>`).join('')}</nav>` : '';
      const notice = denied ? `<div class="upg-banner info" role="status">${C.icon('info', 16)}<span>Tài khoản này không quản lý nhóm nào nên không xem được phạm vi “Nhóm của tôi”. Đang hiển thị “Của tôi”.</span></div>` : '';
      const teamIds = team ? reportsOf(uid) : [], teamName = 'Nhóm ' + (person(uid)?.unit || u.unit || '');
      const scopeText = scope === 'nhom' ? `Phạm vi: ${teamName} · ${teamIds.length} người báo cáo trực tiếp` : 'Phạm vi: Của tôi';
      const actions = scope === 'nhom' ? (pendingCount() ? btn('Xem đơn chờ duyệt', 'upg-go-path', { path: 'hop-yeu-cau?tab=pending' }) : '') : createMenu();
      const header = `<div class="v3-dash-head"><div><h1>${scope === 'nhom' ? h(teamName) : 'Chào ' + h(first)}</h1><p class="v3-dash-sub"><span>${h(longDate(clock()))}</span><span aria-hidden="true">·</span><span>${h(scopeText)}</span></p></div><div class="v3-dash-actions">${seg}${actions}</div></div>`;
      return `<div class="v3-dash" data-scope="${scope}">${notice}${header}${scope === 'nhom' ? teamDash(teamIds) : myDash()}</div>`;
    },
    approvals() {
      const ui = S().ui, all = inboxItems(), tabs = [['pending', 'Cần tôi xử lý'], ['mine', 'Đơn tôi gửi'], ['done', 'Đã xử lý']];
      const qtab = (location.hash.split('?')[1] || '').match(/tab=(mine|pending|done)/)?.[1];
      const tab = qtab || ui.inboxTab || 'pending';
      const rowsAll = inboxTab(tab, all);
      const types = [...new Set(rowsAll.map(i => i.typeLabel))].sort();
      const rows = rowsAll.filter(i => (ui.inboxType === 'all' || i.typeLabel === ui.inboxType) && (ui.inboxStatus === 'all' || i.status === ui.inboxStatus) && (!ui.inboxFrom || (i.date || '') >= ui.inboxFrom) && (!ui.inboxTo || (i.date || '') <= ui.inboxTo) && fold([i.code, i.alias, i.title, i.who, i.typeLabel].join(' ')).includes(fold(ui.inboxQ)))
        .sort((a, b) => String(a.due || a.date || '').localeCompare(String(b.due || b.date || '')));
      const pages = Math.max(1, Math.ceil(rows.length / 20)), page = Math.min(ui.inboxPage || 1, pages), shown = rows.slice((page - 1) * 20, page * 20);
      const statuses = [...new Set(rowsAll.map(i => i.status))];
      const filtered = ui.inboxType !== 'all' || ui.inboxStatus !== 'all' || ui.inboxQ || ui.inboxFrom || ui.inboxTo;
      const nActive = [ui.inboxType !== 'all', ui.inboxStatus !== 'all', ui.inboxFrom, ui.inboxTo].filter(Boolean).length;
      const filters = `<form class="upg-filters" data-form="upg-inbox-filter"><label class="field upg-grow"><span>Từ khóa</span><input name="q" value="${h(ui.inboxQ)}" placeholder="Mã RQ, CK, tên người gửi…"></label><button class="btn btn-secondary" type="submit">Lọc</button>${filtered ? btn('Xóa bộ lọc', 'upg-inbox-clear', {}, 'ghost') : ''}<details class="upg-filter-more" ${nActive ? 'open' : ''}><summary>${C.icon('filter', 16)}<span>Bộ lọc khác${nActive ? ` · ${nActive} đang dùng` : ''}</span></summary><div class="upg-filter-grid"><label class="field"><span>Loại</span><select name="type"><option value="all">Tất cả</option>${types.map(t => `<option ${ui.inboxType === t ? 'selected' : ''}>${h(t)}</option>`).join('')}</select></label><label class="field"><span>Trạng thái</span><select name="status"><option value="all">Tất cả</option>${statuses.map(st => `<option value="${h(st)}" ${ui.inboxStatus === st ? 'selected' : ''}>${h(statusLabel(st))}</option>`).join('')}</select></label><label class="field"><span>Từ ngày</span><input type="date" name="from" value="${h(ui.inboxFrom)}"></label><label class="field"><span>Đến ngày</span><input type="date" name="to" value="${h(ui.inboxTo)}"></label></div></details></form>`;
      const table = shown.length ? `<div class="table-wrap"><table class="table upg-table v4-inbox"><thead><tr><th>Yêu cầu</th><th>Loại</th><th>Người liên quan</th><th>${tab === 'pending' ? 'Lý do tôi nhận việc' : 'Ngày'}</th><th>Hạn</th><th>Trạng thái</th><th><span class="sr-only">Hành động</span></th></tr></thead><tbody>${shown.map(i => `<tr><td><button type="button" class="text-link upg-strong" ${openAttrs(i)}>${h(i.title)}</button><div class="secondary">${h(i.code)}${i.alias ? ' · mã cũ ' + h(i.alias) : ''}</div></td><td>${h(i.typeLabel)}</td><td class="v4-who">${face(i.who, 'sm')}<span>${h(i.who)}</span></td><td>${tab === 'pending' ? h(i.why) : fmt(i.date)}</td><td class="upg-nowrap">${i.due ? fmt(i.due) + '<div class="secondary">' + h(dueText(i.due)) + '</div>' : '<span class="v4-none">—</span>'}</td><td>${pill(i.status)}</td><td><button type="button" class="btn btn-secondary" ${openAttrs(i)}>${tab === 'pending' ? 'Xử lý' : 'Xem chi tiết'}</button></td></tr>`).join('')}</tbody></table></div>` :
        filtered ? `<div class="empty ux-empty"><h3>Không có kết quả với bộ lọc này</h3>${btn('Xóa bộ lọc', 'upg-inbox-clear', {}, 'secondary')}</div>` : empty(tab === 'pending' ? 'Không có việc chờ bạn xử lý' : tab === 'mine' ? 'Bạn chưa gửi yêu cầu nào' : 'Chưa có việc đã xử lý', tab === 'mine' ? 'Đơn nghỉ, cập nhật hồ sơ và IDP bạn gửi sẽ hiện ở đây.' : 'Việc mới sẽ hiện ở đây.', '');
      const pager = pages > 1 ? `<nav class="upg-pager" aria-label="Phân trang">${btn('Trang trước', 'upg-inbox-page', { page: page - 1 }, 'ghost', page <= 1 ? 'disabled' : '')}<span>Trang ${page}/${pages}</span>${btn('Trang sau', 'upg-inbox-page', { page: page + 1 }, 'ghost', page >= pages ? 'disabled' : '')}</nav>` : '';
      const payrollNote = has('cb') || has('payroll_approver') ? `<p class="small muted">Kỳ lương nội bộ được theo dõi riêng tại ${btn('Tính lương', 'upg-go-path', { path: 'tinh-luong' }, 'ghost')}</p>` : '';
      return head('Hộp yêu cầu', '', tab === 'mine' ? createMenu() : '') +
        `<div class="upg-tabs-inner" role="tablist" aria-label="Nhóm yêu cầu">${tabs.map(([k, l]) => `<button type="button" role="tab" aria-selected="${tab === k}" class="upg-tab ${tab === k ? 'active' : ''}" data-action="upg-inbox-tab" data-tab="${k}">${l}<span class="upg-count">${inboxTab(k, all).length}</span></button>`).join('')}</div>` +
        `<section class="card"><div class="card-body">${filters}<p class="small muted" role="status">${rows.length} việc</p>${table}${pager}${payrollNote}</div></section>`;
    },
    'request-detail'() {
      const code = C.param(); const r = C.visibleRequests().find(x => x.id === code || x.legacyId === code);
      if (!r) return C.forbiddenPage();
      const act = C.actionableRequests().some(x => x.id === r.id);
      return head(h(r.title), '', '', `${pill(LEGACY_STATUS[r.status] || r.status)}<span>${h(r.id)}</span>`) +
        card('Chi tiết yêu cầu', `<dl class="detail-grid"><div><dt>Mã</dt><dd>${h(r.id)}${r.legacyId ? ' · mã cũ ' + h(r.legacyId) : ''}</dd></div><div><dt>Người gửi</dt><dd>${h(r.requester)}</dd></div><div><dt>Loại</dt><dd>${h(REQ_TYPES[r.type] || r.type)}</dd></div><div><dt>Ngày gửi</dt><dd>${fmt(r.created)}</dd></div><div><dt>Người xử lý</dt><dd>${h(nameOf(managerOf(r.requesterId)))}</dd></div>${r.decidedBy ? `<div><dt>Người quyết định</dt><dd>${h(nameOf(r.decidedBy))}${r.onBehalfOf ? ` · thực hiện thay ${h(nameOf(r.onBehalfOf))} theo ủy quyền ${h(r.delegationId)}` : ''}</dd></div>` : ''}</dl><p>${h(r.details || '')}</p>${r.reason ? `<div class="note"><strong>Ý kiến quyết định</strong><p class="mb-0">${h(r.reason)}</p></div>` : ''}`) +
        (act ? btn('Mở để quyết định', 'upg-inbox-open', { id: r.id }) : '');
    },
    idp() {
      const plan = currentPlanOf(me().id);
      const team = has('line_manager') ? idpListForManager() : '';
      if (!plan) return head('Kế hoạch phát triển') + empty('Bạn chưa có kế hoạch phát triển', 'Chọn vị trí, xem năng lực còn thiếu rồi lập kế hoạch.', btn('Lập kế hoạch', 'upg-idp-create', {})) + team;
      const past = idps().filter(p => p.ownerId === me().id && p !== plan);
      return idpPage(plan, Number(new URLSearchParams(location.hash.split('?')[1] || '').get('v')) || null) + gapCard() + team +
        (past.length ? `<details class="ux-disclosure upg-disclosure"><summary>Kế hoạch kỳ trước</summary><div class="ux-disclosure-body"><ul class="upg-rows">${past.map(p => `<li><button type="button" class="upg-row" data-action="upg-go-path" data-path="phat-trien/idp/${h(p.id)}"><span class="upg-row-main">${h(p.name)}</span><span class="upg-row-sub">${pill(planStatus(p))}</span></button></li>`).join('')}</ul></div></details>` : '');
    },
    'idp-detail'() {
      const p = getPlan(C.param()); if (!p) return C.forbiddenPage();
      return idpPage(p, Number(new URLSearchParams(location.hash.split('?')[1] || '').get('v')) || null);
    },
    commitments() {
      const uid = me().id, mine = visibleCmts().filter(c => c.beneficiaryId === uid), resp = visibleCmts().filter(c => c.beneficiaryId !== uid && (c.ownerId === uid || c.forwardedTo === uid || c.pendingOwnerId === uid || c.createdBy === uid && c.status === 'proposed'));
      const canCreate = has('line_manager') || has('hr_admin') || has('cb');
      return head('Cam kết với tôi', 'Lời hẹn đã được hai bên xác nhận, có hạn và điều kiện hoàn thành.', canCreate ? btn('Ghi nhận cam kết', 'upg-cmt-new', {}, 'secondary') : '') +
        card('Tôi là người hưởng', mine.length ? `<ul class="upg-rows">${mine.map(cmtRow).join('')}</ul>` : empty('Chưa có cam kết với bạn', 'Cam kết từ tuyển dụng, thử việc, buổi 1:1 hoặc IDP sẽ hiện ở đây sau khi được ghi nhận.')) +
        (resp.length || canCreate ? card('Tôi phụ trách', resp.length ? `<ul class="upg-rows">${resp.map(cmtRow).join('')}</ul>` : '<p class="muted">Không có cam kết bạn phụ trách.</p>') : '');
    },
    'commitment-detail'() { const c = getCmt(C.param()); return c ? cmtPage(c) : C.forbiddenPage(); },
    'hr-commitments'() {
      const uid = me().id, ui = S().ui, all = visibleCmts().filter(c => cmtAccess(c) !== 'summary' && (c.createdBy === uid || c.ownerId === uid || cmtAccess(c) === 'minimal' || has('cb') && c.level === 'salary'));
      // Bộ lọc theo hạn / trạng thái / từ khóa — chỉ lọc hiển thị, không đổi dữ liệu.
      const hcStatus = ui.hcStatus || 'all', hcDue = ui.hcDue || 'all', hcQ = ui.hcQ || '';
      const dueOk = c => { if (hcDue === 'all') return true; if (!c.currentDue) return hcDue === 'waiting'; const d = diffDays(clock(), c.currentDue); return hcDue === 'overdue' ? d < 0 && OPEN_CMT.includes(c.status) : hcDue === 'soon' ? d >= 0 && d <= 7 : false; };
      const rows = all.filter(c => (hcStatus === 'all' || c.status === hcStatus) && dueOk(c) && fold([c.id, cmtAccess(c) === 'minimal' && c.level !== 'normal' ? '' : c.title + ' ' + nameOf(c.beneficiaryId)].join(' ')).includes(fold(hcQ)));
      const statuses = [...new Set(all.map(c => c.status))], nF = [hcStatus !== 'all', hcDue !== 'all', hcQ].filter(Boolean).length;
      const filterForm = `<form class="upg-filters" data-form="upg-hc-filter"><label class="field upg-grow"><span>Từ khóa</span><input name="q" value="${h(hcQ)}" placeholder="Mã CK, tiêu đề, người hưởng…"></label><label class="field"><span>Hạn</span><select name="due">${[['all', 'Tất cả'], ['overdue', 'Quá hạn'], ['soon', 'Đến hạn trong 7 ngày'], ['waiting', 'Chờ mốc']].map(([v, t]) => `<option value="${v}" ${hcDue === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label class="field"><span>Trạng thái</span><select name="status"><option value="all">Tất cả</option>${statuses.map(st => `<option value="${h(st)}" ${hcStatus === st ? 'selected' : ''}>${h(statusLabel(st))}</option>`).join('')}</select></label><button class="btn btn-secondary" type="submit">Lọc</button>${nF ? btn('Xóa bộ lọc', 'upg-hc-clear', {}, 'ghost') : ''}</form><p class="small muted" role="status">${rows.length}/${all.length} cam kết${nF ? ` · ${nF} bộ lọc đang dùng` : ''}</p>`;
      const queue = rows.filter(c => c.needsAssignment || c.status === 'reconciling' || c.cancel?.otherConfirmed || c.archive);
      return head('Cam kết', has('cb') ? 'Cam kết nhóm Lương & đãi ngộ được giao và hàng chờ C&B.' : 'Hàng chờ phân công và đối soát của đơn vị được giao. Cam kết nhóm Lương không hiện ở đây.', btn('Ghi nhận cam kết', 'upg-cmt-new', {})) + filterForm +
        card('Hàng chờ', queue.length ? `<ul class="upg-rows">${queue.map(cmtRow).join('')}</ul>` : empty('Hàng chờ trống', 'Cam kết thiếu người phụ trách hoặc bị phản đối sẽ hiện ở đây.')) +
        card('Cam kết tôi tạo hoặc phụ trách', rows.filter(c => !queue.includes(c)).length ? `<ul class="upg-rows">${rows.filter(c => !queue.includes(c)).map(cmtRow).join('')}</ul>` : '<p class="muted">Chưa có.</p>');
    },
    'commitment-report'() {
      const k = cmtKpis(S().ui.cmtPeriod);
      const smallNote = k.people < 5 ? '<p class="small muted">Các phòng ban dưới 5 người được gộp lên cấp toàn công ty để tránh nhận diện cá nhân (SG-UPG-07). Kết quả xuất tệp cũng gộp tương tự.</p>' : '';
      return head('Chỉ số cam kết', `Kỳ ${fmt(k.start)} – ${fmt(k.end)} · tính đến ${fmt(clock())} · múi giờ Asia/Ho_Chi_Minh`, `<form data-form="upg-cmt-period" class="flex"><label class="field"><span>Kỳ</span><select name="period">${['Q3-2026', 'Q4-2026', 'Q1-2027'].map(p => `<option ${p === S().ui.cmtPeriod ? 'selected' : ''}>${p}</option>`).join('')}</select></label><button class="btn btn-secondary" type="submit">Xem kỳ</button></form>`) +
        `<div class="upg-metrics">${[['Tỷ lệ hoàn thành đúng hạn', k.rate, `Mẫu số ${k.denominator} cam kết đã đến hạn · theo hạn gốc: ${k.rateOriginal}`], ['Cam kết thiếu người phụ trách', k.missing, 'Gồm hàng chờ phân công'], ['Trung vị ngày quá hạn', k.median == null ? 'Chưa có dữ liệu' : k.median + ' ngày', 'Chỉ trường hợp trễ'], ['Dời hạn từ 2 lần', k.rescheduled, 'Luôn hiện hạn gốc cạnh hạn hiện hành']].map(([l, v, s]) => `<div class="upg-metric"><div class="upg-metric-link"><span class="upg-metric-label">${h(l)}</span><strong>${h(v)}</strong><small>${h(s)}</small></div></div>`).join('')}</div>` +
        card('Theo đơn vị', `<div class="table-wrap"><table class="table upg-table"><thead><tr><th>Đơn vị</th><th class="right">Đã đến hạn</th><th class="right">Đúng hạn</th></tr></thead><tbody><tr><td>Toàn công ty (gộp nhóm dưới 5 người)</td><td class="right">${k.denominator}</td><td class="right">${h(k.rate)}</td></tr></tbody></table></div>${smallNote}`);
    },
    delegations() {
      const uid = me().id, all = list(S().delegations), mineOut = all.filter(d => d.fromId === uid), toMe = all.filter(d => d.toId === uid), isSec = has('security');
      const canCreate = has('line_manager') || has('hr_admin');
      const row = d => `<tr><td><strong>${h(d.id)}</strong></td><td>${h(nameOf(d.fromId))} → ${h(nameOf(d.toId))}</td><td>${d.scope.map(s => h(DELEGABLE[s])).join('<br>')}</td><td>${fmt(d.start)} – ${fmt(d.end)}</td><td>${pill(d.status === 'revoked' ? 'cancelled' : delegationActive(d) ? 'in_progress' : d.end < clock() ? 'completed' : 'pending', d.status === 'revoked' ? 'Đã thu hồi' : delegationActive(d) ? 'Đang hiệu lực' : d.end < clock() ? 'Đã hết hạn' : 'Chưa bắt đầu')}</td><td>${d.status !== 'revoked' && d.end >= clock() && (d.fromId === uid || isSec) ? btn('Thu hồi', 'upg-del-revoke', { id: d.id }, 'ghost') : ''}</td></tr>`;
      const table = rows => rows.length ? `<div class="table-wrap"><table class="table"><thead><tr><th>Mã</th><th>Người giao → nhận</th><th>Nhóm việc</th><th>Hiệu lực</th><th>Trạng thái</th><th></th></tr></thead><tbody>${rows.map(row).join('')}</tbody></table></div>` : '<p class="muted">Chưa có ủy quyền.</p>';
      return head('Ủy quyền', 'Chuyển tạm thời quyền hành động trên một nhóm việc, không chuyển vai trò. Hiệu lực từ 00:00 ngày đầu đến hết ngày cuối, tối đa 30 ngày.', canCreate ? btn('Tạo ủy quyền', 'upg-del-new', {}) : '') +
        (canCreate ? card('Tôi giao', table(mineOut)) : '') + card('Giao cho tôi', table(toMe)) + (isSec ? card('Toàn hệ thống (Bảo mật)', table(all)) : '') +
        `<p class="small muted">Không ủy quyền được: ${NOT_DELEGABLE.join(', ')}. Người nhận không ủy quyền lại và không duyệt việc của chính mình hoặc của người giao.</p>`;
    },
    employees() {
      const uid = me().id, ui = S().ui, scope = DIRECTORY.filter(p => inHrScope(uid, p.id) || managerOf(p.id) === uid);
      const rows = scope.filter(p => fold([p.id, p.name, p.title, p.unit].join(' ')).includes(fold(ui.empQ)));
      const pages = Math.max(1, Math.ceil(rows.length / 20)), page = Math.min(ui.empPage || 1, pages);
      const isHr = has('hr_admin');
      return head('Hồ sơ nhân sự', isHr ? 'Hồ sơ thuộc đơn vị được giao. Không có dữ liệu lương.' : 'Cấp dưới trực tiếp, chỉ thông tin công việc.', isHr && has('export') ? btn('Xuất danh sách', 'upg-export', {}, 'secondary') : '') +
        (window.HRMV4 && isHr ? `<div class="v4-g4 v4-mini">${[['Hồ sơ trong phạm vi', scope.length, 'users', 'i'], ...[...new Set(scope.map(p => p.unit))].slice(0, 3).map((u, k) => ['Đơn vị ' + u, scope.filter(p => p.unit === u).length, 'building-2', 'gbl'[k]])].map(([l, n, i, t]) => `<section class="card v4-stat">${tileOf(i, t)}<span><span class="v4-label">${h(l)}</span><strong class="v4-num">${n}</strong></span></section>`).join('')}</div>` : '') +
        card('Danh sách', `<form class="upg-filters" data-form="upg-emp-filter"><label class="field upg-grow"><span>Tìm nhân sự</span><input name="q" value="${h(ui.empQ)}" placeholder="Tên, mã, vị trí…"></label><button class="btn btn-secondary" type="submit">Tìm</button>${ui.empQ ? btn('Xóa bộ lọc', 'upg-emp-clear', {}, 'ghost') : ''}</form>` +
          (rows.length ? `<div class="table-wrap"><table class="table upg-table v4-people"><thead><tr><th>Nhân viên</th><th>Vị trí</th><th>Đơn vị</th><th>Quản lý</th><th>Trạng thái</th></tr></thead><tbody>${rows.slice((page - 1) * 20, page * 20).map(p => `<tr><td class="v4-who">${face(p.name)}<span><button type="button" class="text-link upg-strong" data-action="upg-go-path" data-path="nhan-su/${p.id}">${h(p.name)}</button><div class="secondary">${p.id}</div></span></td><td>${h(p.title)}</td><td>${h(p.unit)}</td><td>${h(nameOf(managerOf(p.id)))}</td><td><span class="v4-pill v4-success">Đang làm việc</span></td></tr>`).join('')}</tbody></table></div>` : `<div class="empty ux-empty"><h3>Không có kết quả với bộ lọc này</h3>${btn('Xóa bộ lọc', 'upg-emp-clear', {}, 'secondary')}</div>`));
    },
    'employee-detail'() {
      const uid = me().id, p = person(C.param());
      if (!p || !(inHrScope(uid, p.id) || managerOf(p.id) === uid)) { logDenied('Hồ sơ', C.param()); return C.forbiddenPage(); }
      const isHr = inHrScope(uid, p.id), related = visibleCmts().filter(c => c.beneficiaryId === p.id);
      const actions = (isHr ? btn('Đổi quản lý trực tiếp', 'upg-mgr-change', { id: p.id }, 'secondary') : '') + ((isHr || managerOf(p.id) === uid) ? btn('Ghi nhận cam kết', 'upg-cmt-new', { beneficiary: p.id, source: isHr ? 'probation' : 'oneonone' }, 'secondary') : '');
      const pendingChange = list(S().managerChanges).filter(c => c.employeeId === p.id && !c.applied);
      return head(h(p.name), '', actions, `<span>${h(p.id)}</span>${pill('in_progress', 'Đang làm việc')}`) +
        card('Thông tin công việc', `<dl class="detail-grid"><div><dt>Vị trí</dt><dd>${h(p.title)}</dd></div><div><dt>Đơn vị</dt><dd>${h(p.unit)}</dd></div><div><dt>Quản lý trực tiếp</dt><dd>${h(nameOf(managerOf(p.id)))}</dd></div><div><dt>Ngày nhận việc</dt><dd>${fmt(p.joined)}</dd></div>${isHr ? `<div><dt>Email công việc</dt><dd>${h(p.id.toLowerCase())}@example.invalid</dd></div>` : ''}</dl>${pendingChange.length ? `<p class="small muted">Đổi quản lý sang ${h(nameOf(pendingChange[0].to))} có hiệu lực ${fmt(pendingChange[0].effective)}.</p>` : ''}<p class="small muted">${isHr ? 'HR Admin không xem lương, phụ cấp hoặc căn cứ bảo hiểm.' : 'Quản lý chỉ xem thông tin công việc; không có lương hay lý do y tế.'}</p>`) +
        card('Cam kết', related.length ? `<ul class="upg-rows">${related.map(cmtRow).join('')}</ul>` : '<p class="muted">Không có cam kết bạn được xem.</p>');
    },
    shifts() {
      const isEmp = me().role === 'employee', today = C.today, can = isEmp && linkedToSample();
      if (!hasSchedule()) return pageHead('Lịch làm việc') + `<section class="card"><div class="card-body">${empty('Bạn chưa có lịch làm việc', 'Lịch mới sẽ hiện tại đây sau khi được xếp. Lịch của người khác không hiện ở trang này.')}</div></section>`;
      const sched = (can ? list(C.state.shifts) : list(scoped()?.ownSchedule?.(C))).filter(x => x.date >= today).sort((a, b) => a.date.localeCompare(b.date));
      const next = sched.length ? `<ul class="v4-list">${sched.slice(0, 4).map(x => `<li>${dateBox(x.date)}<span class="v4-rb"><strong>${h(x.start)}–${h(x.end)}</strong><small>${h(longDate(x.date))} · Ca ${h(x.name)}</small></span><span class="v4-side">Bản ${h(x.version || 1)}</span></li>`).join('')}</ul>` : '<p class="muted">Chưa có ca nào được công bố.</p>';
      // Khả dụng mẫu của nhóm Sản phẩm: chỉ người trong nhóm xem; không bao giờ kèm lý do vắng.
      const team = [['Nguyễn Minh Anh', 'Hôm nay', 'Có mặt', 'success'], ['Trần Anh Thư', 'Hôm nay', 'Có mặt', 'success'], ['Bùi Quốc Bảo', '04/12/2026', 'Vắng', 'neutral']];
      const avail = me().unit === 'Sản phẩm' ? card('Khả dụng của đội', `<ul class="v4-list">${team.map(([n, d, t, c]) => `<li>${face(n)}<span class="v4-rb"><strong>${h(n)}</strong><small>${h(d)}</small></span><span class="v4-pill v4-${c}">${t}</span></li>`).join('')}</ul><p class="v4-note">${C.icon('info', 18)}<span>Chỉ hiện khả dụng, không hiện lý do nghỉ.</span></p>`, '<span class="v3-card-meta">Nhóm Sản phẩm</span>') : '';
      return pageHead('Lịch làm việc', can ? btn('Đăng ký đổi ca', 'ops-shift-request') : '') + calendarBlock() + `<div class="grid-2 v4-pair">${card('Ca sắp tới', next, '<span class="v3-card-meta">Ca đã công bố</span>')}${avail}</div>`;
    },
    attendance() {
      const base = window.HRMOps?.views?.attendance;
      if (me().role !== 'employee' || !linkedToSample()) return base ? base(C) : '';
      const a = C.state.attendance, direct = a.source !== 'EXTERNAL_READONLY', src = direct ? 'HRM trực tiếp' : 'Nguồn bên ngoài';
      const waiting = list(C.state.requests).filter(r => r.type === 'attendance' && r.requesterId === me().id && r.status === 'pending');
      const [state, tone] = a.outTime ? ['Đã ra ca', 'neutral'] : a.inTime ? ['Đang trong ca', 'success'] : ['Chưa vào ca', 'warning'];
      const main = direct && !a.outTime ? btn(a.inTime ? 'Ra ca' : 'Vào ca', a.inTime ? 'ops-checkout' : 'ops-checkin') : '';
      const now = `<section class="card v4-now"><div class="card-body"><div class="v4-day-top"><div><span class="v4-label">Ca Hành chính · ${h(longDate(a.date || C.today))}</span><strong class="v4-num xl">08:30–17:30</strong></div><span class="v4-pill v4-${tone}">${state}</span></div><div class="v4-io"><div>${tileOf('log-in', 'g', 'md')}<span><span class="v4-label">Giờ vào</span><strong>${h(a.inTime || 'Chưa ghi')}</strong></span></div><div>${tileOf('log-out', 'b', 'md')}<span><span class="v4-label">Giờ ra</span><strong>${h(a.outTime || 'Chưa ghi')}</strong></span></div></div>${main ? `<div class="v4-day-acts">${main}</div>` : ''}<p class="v4-note">${C.icon('info', 18)}<span>${direct ? 'Ghi nhận trực tiếp trên HRM. Công việc chờ nghiệm thu không đổi khi ra ca.' : 'Công do nguồn bên ngoài ghi nhận. Sự kiện gốc được giữ tới khi nguồn xác nhận.'}</span></p></div></section>`;
      const miss = Object.entries(ATT_HISTORY).filter(([, r]) => r[0] && !r[1]).map(([d, r]) => { const sent = waiting.some(w => String(w.title).includes(fmt(d))); return `<li>${dateBox(d)}<span class="v4-rb"><strong>Thiếu giờ ra ngày ${fmt(d)}</strong><small>Đã vào ${r[0]}, chưa có giờ ra</small></span>${sent ? '<span class="v4-pill v4-warning">Chờ duyệt</span>' : btn('Yêu cầu sửa công', 'ops-correction', { date: d }, 'secondary')}</li>`; }).join('');
      const hist = [[a.date || C.today, a.inTime, a.outTime], ...Object.entries(ATT_HISTORY).sort((x, y) => y[0].localeCompare(x[0])).map(([d, r]) => [d, ...r])];
      const table = `<div class="table-wrap"><table class="table upg-table"><thead><tr><th>Ngày</th><th>Giờ vào</th><th>Giờ ra</th><th>Trạng thái</th><th>Nguồn</th></tr></thead><tbody>${hist.map(([d, i, o], k) => `<tr><td><strong>${fmt(d)}</strong></td><td>${h(i || '—')}</td><td>${h(o || '—')}</td><td><span class="v4-pill v4-${k ? (o ? 'neutral' : 'danger') : tone}">${k ? (o ? 'Tạm tính' : 'Thiếu giờ ra') : a.outTime ? 'Chờ đối soát' : state}</span></td><td>${k ? 'HRM trực tiếp' : src}</td></tr>`).join('')}</tbody></table></div><p class="small muted">Công tháng đang tạm tính, chưa chốt. Mẫu không thu thập vị trí hoặc sinh trắc; thời gian công việc được theo dõi riêng.</p>`;
      const log = list(a.events).length ? `<ul class="v4-list">${a.events.map(e => `<li>${tileOf(e.type === 'in' ? 'log-in' : 'log-out', e.type === 'in' ? 'g' : 'b', 'md')}<span class="v4-rb"><strong>${e.type === 'in' ? 'Vào ca' : 'Ra ca'}</strong><small>${h(e.time)} · ${e.source === 'EXTERNAL_READONLY' ? 'Nguồn bên ngoài' : 'HRM trực tiếp'}</small></span><span class="v4-pill v4-success">Đã ghi nhận</span></li>`).join('')}</ul>` : '<p class="muted">Giờ vào và giờ ra sẽ hiện tại đây sau khi được ghi nhận.</p>';
      return pageHead('Ngày làm việc của tôi', btn('Yêu cầu sửa công', 'ops-correction', {}, 'secondary')) + `<div class="v4-g75">${now}<div class="v4-col">${miss ? card('Cần xử lý', `<ul class="v4-list">${miss}</ul>`) : ''}${card('Ghi nhận hôm nay', log, btn('Xem công việc', 'app-go', { route: 'tasks' }, 'ghost'))}</div></div>` + card('Lịch sử công và cách đối soát', table);
    },
    leave() {
      const base = window.HRMOps?.views?.leave; if (!base) return '';
      const role = me().role;
      // DPO và Bảo mật không có quyền xem đơn nghỉ của người khác: không hiện bản ghi của E001 (SRS 1.1 mục 3.3).
      if (['dpo', 'security'].includes(role)) return pageHead('Nghỉ phép') + `<section class="card"><div class="card-body">${empty('Chưa có dữ liệu nghỉ phép của bạn', 'Bộ mẫu chưa có số dư phép cho tài khoản này. Đơn nghỉ của người khác không hiện ở đây.')}</div></section>`;
      let html = base(C);
      if (role !== 'employee') return html;
      html = html.replace(/<section class="ux-next-action[\s\S]*?<\/section>/, '').replace(/<div class="page-heading">[\s\S]*?<div class="heading-actions"><\/div><\/div>/, pageHead('Nghỉ phép của tôi', btn('Tạo yêu cầu nghỉ', 'ops-leave-new')));
      html = html.replace('<table class="table">', '<table class="table upg-table">');
      const q = window.HRMOps.balance(C);
      if (window.HRMV4 && q.used + q.reserved + q.available === q.opening) html = html.replace('<section class="card">', `<section class="card v4-quota"><div class="card-body"><div class="v4-day-top"><strong>Quyền nghỉ năm ${C.today.slice(0, 4)}</strong><span class="v3-card-meta">${q.opening} ngày</span></div>${window.HRMV4.split([['Đã sử dụng', q.used, 'i'], ['Đang giữ chỗ', q.reserved, 'l'], ['Có thể đăng ký', q.available, 'n']])}</div></section><section class="card">`);
      return html;
    },
    timesheet() {
      const base = window.HRMOps?.views?.timesheet; if (!base) return '';
      if (['dpo', 'security'].includes(me().role)) return pageHead('Ghi thời gian') + `<section class="card"><div class="card-body">${empty('Chưa có bảng giờ của bạn', 'Bộ mẫu chưa có dữ liệu giờ cho tài khoản này. Bảng giờ của người khác không hiện ở đây.')}</div></section>`;
      return base(C);
    },
    analytics() {
      const base = window.HRMTalent?.views?.analytics; if (!window.HRMV4) return base ? base(C) : '';
      // Cùng số liệu tổng hợp mẫu với talent.js; chỉ đổi cách trình bày.
      const months = [[7, 72], [8, 78], [9, 81], [10, 85], [11, 89], [12, 92]], gaps = [['Tư duy phân tích', 12], ['Giao tiếp và ảnh hưởng', 9], ['Phát triển đội ngũ', 7], ['Quản trị thay đổi', 5]];
      const stat = (l, v, icon, tone, chip, sub, pct, bar) => `<section class="card v4-stat">${tileOf(icon, tone)}<span class="v4-label">${l}</span><strong class="v4-num">${v}</strong><small>${chip ? `<span class="v4-chip ok">${chip}</span> ` : ''}${sub}</small>${pct ? `<span class="v4-bar" aria-hidden="true"><i class="v4-c${bar}" style="width:${pct}%"></i></span>` : ''}</section>`;
      const cols = `<div class="v4-legend end"><span><i class="v4-ci"></i>Đã check-in</span><span><i class="v4-cl"></i>Chưa check-in</span></div><div class="v4-chart" role="img" aria-label="Tỷ lệ check-in: ${months.map(([m, v]) => `tháng ${m} ${v}%`).join(', ')}"><div class="v4-axis" aria-hidden="true"><span>100%</span><span>50%</span><span>0</span></div>${months.map(([m, v]) => `<div class="v4-colm" title="Tháng ${m}: ${v}% đã check-in, ${100 - v}% chưa"><b>${v}%</b><span class="v4-stack"><i class="v4-cl" style="height:${100 - v}%"></i><i class="v4-ci" style="height:${v}%"></i></span><small>T${m}</small></div>`).join('')}</div>`;
      const ring = `<div class="v4-ring"><svg viewBox="0 0 200 200" role="img" aria-label="22 trên 24 nhân sự đã khóa mục tiêu"><circle cx="100" cy="100" r="78" class="rest"/><circle cx="100" cy="100" r="78" class="gap" pathLength="100" stroke-dasharray="92.9 100" transform="rotate(-92.1 100 100)"/><circle cx="100" cy="100" r="78" class="main" pathLength="100" stroke-dasharray="91.7 100" transform="rotate(-90 100 100)"/></svg><span><strong class="v4-num">91,7%</strong><small>22/24 người</small></span></div><div class="v4-legend mid"><span><i class="v4-ci"></i>Đã khóa <b>22</b></span><span><i class="v4-cl"></i>Chưa khóa <b>2</b></span></div>`;
      const bars = `<div class="v4-bars">${gaps.map(([l, n]) => `<div><span>${l}<b>${n} người</b></span><span class="v4-thick"><i style="width:${(n / 12 * 100).toFixed(1)}%"></i></span></div>`).join('')}</div><p class="v4-note">${C.icon('info', 18)}<span>Nhóm dữ liệu đủ ngưỡng tổng hợp; không hiển thị nhận xét 360 hoặc nội dung SBI.</span></p>`;
      const todo = `<ul class="v4-list"><li>${tileOf('target', 'r', 'md')}<span class="v4-rb"><strong>2 kế hoạch mục tiêu chưa khóa</strong><small>HRBP theo dõi với quản lý được phân công.</small></span>${btn('Xem mục tiêu', 'talent-goto', { route: 'goals' }, 'secondary')}</li><li>${tileOf('trending-up', 'l', 'md')}<span class="v4-rb"><strong>4 nhân sự chưa có IDP hoạt động</strong><small>Cần rà soát hoạt động thực hành và cố vấn.</small></span>${btn('Xem kế hoạch', 'talent-goto', { route: 'idp' }, 'secondary')}</li></ul>`;
      return `<div class="page-heading upg-heading"><div><h1>Tổng quan nhân sự</h1><span class="v4-scope">Khối Sản phẩm · ${h(C.state.talentUi.analyticsPeriod)} · Dữ liệu minh họa</span></div><div class="page-actions">${btn('Xuất dữ liệu mẫu', 'talent-analytics-export', {}, 'secondary')}</div></div>
        <div class="v4-g4">${stat('Nhân sự trong phạm vi', '24', 'users', 'i', '', 'Dữ liệu tổng hợp mẫu')}${stat('Mục tiêu đã khóa', '91,7%', 'target', 'g', '', '22 / 24 nhân sự', 91.7, 'g')}${stat('Hoàn thành check-in', '92%', 'calendar-check', 'b', '+7 điểm %', 'so với tháng 10', 92, 'b')}${stat('IDP đang hoạt động', '20', 'trending-up', 'l', '', '83,3% nhân sự', 83.3, 'i')}</div>
        <div class="v4-g84">${card('Tỷ lệ hoàn thành check-in', cols, '<span class="v3-card-meta">6 tháng</span>')}${card('Mục tiêu đã khóa', ring, '<span class="v3-card-meta">Quý 4/2026</span>')}</div><div class="grid-2 v4-pair">${card('Khoảng trống năng lực cần ưu tiên', bars)}${card('Việc cần ưu tiên', todo)}</div>`;
    }
  };
  function gapCard() {
    const lib = list(C.state.competencyLibrary).filter(c => c.target > c.current).sort((a, b) => (b.target - b.current) - (a.target - a.current));
    return `<details class="ux-disclosure upg-disclosure"><summary>Năng lực còn thiếu so với vị trí (${lib.length})</summary><div class="ux-disclosure-body"><p class="small muted">Mức yêu cầu của vị trí trừ mức hiện tại đã chốt; chỉ liệt kê chênh lệch dương, sắp giảm dần.</p><ul>${lib.map(c => `<li>${h(c.name)} · hiện tại ${c.current} → yêu cầu ${c.target} (thiếu ${c.target - c.current})</li>`).join('')}</ul></div></details>`;
  }
  // Lịch v3: Ngày (mặc định trên điện thoại) / Tuần (mặc định trên máy tính) / Tháng / Danh sách; ca và giờ luôn bằng chữ.
  const CAL_VIEWS = [['ngay', 'Ngày'], ['tuan', 'Tuần'], ['thang', 'Tháng'], ['ds', 'Danh sách']];
  const WD_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  function calView() {
    const v = new URLSearchParams(String(location.hash || '').split('?')[1] || '').get('v');
    if (CAL_VIEWS.some(([k]) => k === v)) return v;
    return typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 767px)').matches ? 'ngay' : 'tuan';
  }
  // Giờ công các ngày trước của E001: cùng số liệu với bảng "Lịch sử công" ở ops.js (dữ liệu mẫu).
  const ATT_HISTORY = { '2026-12-01': ['08:28', '17:35'], '2026-12-02': ['08:26', ''] };
  const scoped = () => window.HRMAttendanceScope;
  const linkedToSample = () => !scoped() || scoped().linkedOf(C, me().id) === 'E001';
  // Lịch chỉ đọc ca của chính tài khoản đang đăng nhập (attendance-scope.js); không có ca thì nói rõ, không lấy ca của người khác.
  function ownShift(date) {
    if (scoped()?.ownShift) return scoped().ownShift(C, date);
    return me().role !== 'employee' ? null : list(C.state.shifts).find(s => s.date === date) || (!isWeekend(date) ? { start: '08:30', end: '17:30', name: 'Hành chính' } : null);
  }
  const hasSchedule = () => linkedToSample() && me().role === 'employee' || Boolean(scoped()?.ownSchedule?.(C).length);
  const pendingShift = date => list(C.state.requests).find(r => r.type === 'shift' && r.requesterId === me().id && r.status === 'pending' && r.shift?.date === date);
  function calDayInfo(date) {
    const uid = me().id, we = isWeekend(date), sh = ownShift(date);
    const lv = list(C.state.leaves).find(l => l.ownerId === uid && ['pending', 'approved'].includes(l.status) && l.start <= date && l.end >= date);
    const a = scoped() && me().role !== 'employee' ? scoped().today(C).record : C.state.attendance, own = me().role === 'employee' || Boolean(a);
    const past = me().role === 'employee' && ATT_HISTORY[date], rec = own && date === OPS_DAY && a?.date === date ? [a.inTime, a.outTime] : past || null;
    const att = rec ? [rec[0] ? 'Vào ' + rec[0] : '', rec[1] ? 'Ra ' + rec[1] : ''].filter(Boolean).join(' · ') : '';
    const tasks = list(C.state.tasks).filter(t => t.ownerId === uid && taskOpen(t) && t.due === date);
    return { date, we, sh, lv, att, tasks, missingOut: Boolean(rec && rec[0] && !rec[1] && date < C.today), swap: pendingShift(date) };
  }
  // Một nhãn trạng thái cho mỗi ngày: nghỉ → đổi ca chờ duyệt → chấm công.
  function calState(i) {
    if (i.lv) return i.lv.status === 'pending' ? ['Nghỉ · chờ duyệt', 'warning'] : ['Nghỉ · đã duyệt', 'info'];
    if (i.swap) return ['Đổi ca · chờ duyệt', 'warning'];
    if (i.missingOut) return ['Thiếu giờ ra', 'danger'];
    if (i.att) return [i.att.replace(' · Ra ', '–').replace(/^Vào (.+–)/, '$1'), i.date === C.today ? 'success' : 'neutral'];
    return null;
  }
  const calPill = i => { const x = calState(i); return x ? `<span class="v4-pill v4-${x[1]}">${h(x[0])}</span>` : ''; };
  const shiftText = i => i.sh ? `${i.sh.start}–${i.sh.end}` : i.we ? 'Ngày nghỉ' : 'Chưa có ca';
  const calEntries = i => [i.sh ? `Ca ${i.sh.name} · ${i.sh.start}–${i.sh.end}` : shiftText(i), i.att, i.lv ? (i.lv.status === 'pending' ? 'Nghỉ · chờ duyệt' : 'Nghỉ · đã duyệt') : '', i.swap ? 'Đổi ca · chờ duyệt' : '', ...i.tasks.map(t => 'Hạn việc: ' + t.title)].filter(Boolean);
  const calAria = i => `Ngày ${fmt(i.date)}${i.date === C.today ? ', hôm nay' : ''}${i.lv ? ', nghỉ ' + (i.lv.status === 'pending' ? 'chờ duyệt' : 'đã duyệt') : ''}`;
  const calMark = i => i.lv ? 'leave' : i.missingOut ? 'miss' : i.tasks.length ? 'due' : '';
  // Hành động của đúng ngày đang xem; ngày không hợp lệ thì nêu lý do thay cho nút.
  function calActions(i) {
    const d = i.date, isEmp = me().role === 'employee', run = (label, action, variant) => btn(label, 'upg-cal-run', { run: action, date: d }, variant);
    if (!isEmp) return ['', i.sh ? '' : 'Lịch của người khác không hiện ở đây.'];
    if (d < C.today) return i.sh ? [run('Yêu cầu sửa công', 'ops-correction', i.missingOut ? 'primary' : 'secondary'), i.missingOut ? 'Ngày này còn thiếu giờ ra ca.' : ''] : ['', 'Ngày này không có ca.'];
    if (i.we || !i.sh) return ['', 'Ngày này không có ca nên không cần xin nghỉ hay đổi ca.'];
    if (i.lv) return [btn('Theo dõi đơn nghỉ', 'upg-go-path', { path: 'hop-yeu-cau?tab=mine' }, 'secondary'), 'Đã có đơn nghỉ cho ngày này.'];
    if (d === C.today) return [btn('Mở Hôm nay', 'upg-go-path', { path: 'lich-lam-viec?bang=hom-nay' }) + run('Xin nghỉ', 'ops-leave-new', 'secondary'), 'Đổi ca nhận từ ngày mai.'];
    if (i.swap) return [btn('Theo dõi đơn đổi ca', 'upg-go-path', { path: 'hop-yeu-cau?tab=mine' }, 'secondary'), 'Đơn đổi ca đang chờ duyệt. Ca hiện tại giữ nguyên.'];
    return [run('Đổi ca', 'ops-shift-request') + run('Xin nghỉ', 'ops-leave-new', 'secondary'), ''];
  }
  function calDetail(i) {
    const [acts, note] = calActions(i);
    return `<div class="v4-day"><div class="v4-day-top"><div><span class="v4-label">${h(longDate(i.date))}${i.date === C.today ? ' · hôm nay' : ''}</span><strong class="v4-num">${h(shiftText(i))}</strong><small>${i.sh ? 'Ca ' + h(i.sh.name) : ''}</small></div>${calPill(i)}</div>
      <dl class="v4-kv"><dt>Chấm công</dt><dd>${h(i.att || (i.date > C.today ? 'Chưa đến ngày' : 'Chưa có dữ liệu'))}</dd><dt>Việc đến hạn</dt><dd>${i.tasks.length ? i.tasks.map(t => h(t.title)).join('<br>') : 'Không có'}</dd>${i.swap ? `<dt>Đề nghị đổi</dt><dd>${h(i.swap.shift.start)}–${h(i.swap.shift.end)}</dd>` : ''}</dl>
      ${acts ? `<div class="v4-day-acts">${acts}</div>` : ''}${note ? `<p class="v4-note">${C.icon('info', 18)}<span>${h(note)}</span></p>` : ''}</div>`;
  }
  const addMonths = (d, n) => { const [y, m, day] = d.split('-').map(Number), t = new Date(Date.UTC(y, m - 1 + n, 1)), last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate(); t.setUTCDate(Math.min(day, last)); return t.toISOString().slice(0, 10); };
  const weekOf = d => { const mon = addDays(d, -((new Date(d + 'T00:00:00Z').getUTCDay() + 6) % 7)); return Array.from({ length: 7 }, (_, k) => addDays(mon, k)); };
  const wdOf = d => WD_SHORT[new Date(d + 'T00:00:00Z').getUTCDay()];
  function calendarBlock() {
    const view = calView(), today = C.today, focus = S().ui.calDay || today;
    const legend = '<ul class="upg-cal-legend" aria-label="Chú giải"><li><i class="lg-today"></i>Hôm nay</li><li><i class="lg-weekend"></i>Cuối tuần</li><li><i class="lg-due"></i>Việc đến hạn</li><li><i class="lg-pending"></i>Nghỉ · chờ duyệt</li><li><i class="lg-approved"></i>Nghỉ · đã duyệt</li></ul>';
    const seg = `<nav class="v3-seg" aria-label="Chế độ xem lịch">${CAL_VIEWS.map(([k, l]) => `<a class="v3-seg-item ${view === k ? 'active' : ''}" href="#/lich-lam-viec?v=${k}" ${view === k ? 'aria-current="page"' : ''}>${l}</a>`).join('')}</nav>`;
    const step = { ngay: 1, tuan: 7, thang: 1, ds: 14 }[view], unit = view === 'thang' ? 'thang' : 'ngay', word = { ngay: 'Ngày', tuan: 'Tuần', thang: 'Tháng', ds: 'Khoảng' }[view];
    const arrow = (dir, icon, label) => `<button type="button" class="icon-button v4-arrow" data-action="upg-cal-nav" data-step="${dir * step}" data-unit="${unit}" aria-label="${label}" title="${label}">${C.icon(icon, 18)}</button>`;
    let title = '', body = '';
    if (view === 'ngay') {
      title = fmt(focus);
      body = `<div class="v4-strip" role="group" aria-label="Chọn ngày trong tuần">${weekOf(focus).map(d => { const i = calDayInfo(d); return `<button type="button" class="${d === focus ? 'on' : ''} ${d === today ? 'today' : ''} ${i.we ? 'weekend' : ''}" data-action="upg-cal-pick" data-date="${d}" aria-pressed="${d === focus}" aria-label="${h(calAria(i))}"><small>${wdOf(d)}</small><b>${Number(d.slice(8))}</b><i class="${calMark(i)}"></i></button>`; }).join('')}</div>${calDetail(calDayInfo(focus))}`;
    } else if (view === 'tuan') {
      const days = weekOf(focus);
      title = `Tuần ${fmt(days[0])} – ${fmt(days[6])}`;
      body = `<ol class="v3-week">${days.map(d => { const i = calDayInfo(d), first = i.tasks[0]; return `<li class="v3-week-day ${d === today ? 'today' : ''} ${i.we ? 'weekend' : ''} ${S().ui.calDay === d ? 'picked' : ''}"><button type="button" class="v3-week-btn" data-action="upg-cal-day" data-date="${d}" aria-label="${h(calAria(i))}" title="${h(calEntries(i).join('\n'))}"><span class="v3-week-head">${wdOf(d)}<b>${d.slice(8)}</b></span><span class="v4-shift"><strong>${h(shiftText(i))}</strong><small>${i.sh ? 'Ca ' + h(i.sh.name) : ''}</small></span><span class="v4-state">${calPill(i)}</span><span class="v4-due">${first ? 'Hạn: ' + h(first.title) : ''}</span>${i.tasks.length > 1 ? `<span class="v4-more">+${i.tasks.length - 1} mục</span>` : ''}</button></li>`; }).join('')}</ol>`;
    } else if (view === 'thang') {
      const [y, m] = focus.split('-').map(Number), first = `${y}-${String(m).padStart(2, '0')}-01`, nDays = new Date(Date.UTC(y, m, 0)).getUTCDate(), offset = (new Date(first + 'T00:00:00Z').getUTCDay() + 6) % 7, cells = [];
      title = `Tháng ${m}/${y}`;
      for (let k = 0; k < offset; k++) cells.push('<li class="upg-cal-pad" aria-hidden="true"></li>');
      for (let d = 1; d <= nDays; d++) {
        const date = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`, i = calDayInfo(date);
        cells.push(`<li class="${i.we ? 'is-weekend' : ''}"><button type="button" class="upg-cal-day ${date === today ? 'today' : ''} ${i.we ? 'weekend' : ''}" data-action="upg-cal-day" data-date="${date}" aria-label="${h(calAria(i))}"><span class="upg-cal-num"><span class="upg-cal-d">${d}</span><span class="upg-cal-wd" aria-hidden="true">${wdOf(date)} · ${fmt(date)}</span></span>${i.sh ? `<small>${i.sh.start}–${i.sh.end}</small>` : ''}${i.lv ? `<small class="upg-cal-leave ${i.lv.status}">${i.lv.status === 'pending' ? 'Nghỉ · chờ duyệt' : 'Nghỉ · đã duyệt'}</small>` : ''}<i class="v4-dot ${calMark(i)}"></i></button></li>`);
      }
      body = `<ol class="upg-cal-head" aria-hidden="true">${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(x => `<li>${x}</li>`).join('')}</ol><ol class="upg-cal">${cells.join('')}</ol>`;
    } else {
      const days = Array.from({ length: 14 }, (_, k) => addDays(focus, k)).filter(d => !isWeekend(d) || calDayInfo(d).lv);
      title = `${fmt(focus)} – ${fmt(addDays(focus, 13))}`;
      body = `<ul class="v3-cal-list">${days.map(d => { const i = calDayInfo(d); return `<li class="${d === today ? 'today' : ''}"><button type="button" class="v3-cal-list-btn" data-action="upg-cal-day" data-date="${d}" aria-label="${h(calAria(i))}">${dateBox(d)}<span class="v4-rb"><strong>${h(shiftText(i))}${d === today ? ' · hôm nay' : ''}</strong><small>${h(i.tasks.length ? 'Hạn: ' + i.tasks.map(t => t.title).join(', ') : WEEKDAY[new Date(d + 'T00:00:00Z').getUTCDay()])}</small></span>${calPill(i)}</button></li>`; }).join('')}</ul>`;
    }
    return `<section class="card v3-card v3-calendar"><div class="card-header"><div class="v4-cal-nav">${arrow(-1, 'chevl', word + ' trước')}<h2>${h(title)}</h2>${arrow(1, 'chevr', word + ' sau')}${focus === today ? '' : btn('Về hôm nay', 'upg-cal-nav', { step: 0 }, 'secondary')}</div>${seg}</div><div class="card-body">${body}${view === 'ngay' ? '' : legend}</div></section>`;
  }
  // Ô ngày và ảnh chữ dùng chung với v4.js; thiếu khối v4 thì vẫn có chữ đầy đủ.
  const dateBox = d => window.HRMV4?.dateTile(d) || '', face = (name, size) => window.HRMV4?.ava(name, size) || '', tileOf = (icon, tone, size) => window.HRMV4?.tile(icon, tone, size) || '';
  const scopeTag = () => `<span class="v4-scope">Của tôi · ${h(me().short || me().name)}</span>`;
  const pageHead = (title, actions = '', tag = true) => `<div class="page-heading upg-heading"><div><h1>${h(title)}</h1>${tag ? scopeTag() : ''}</div><div class="page-actions">${actions}</div></div>`;

  function logDenied(what, id) { S().deniedLog.push({ at: clock(), by: me().id, what, object: String(id || '') }); }

  /* ================================================================ Actions ================================================================ */
  const formModal = (title, form, body) => C.openModal(title, `<form data-form="${form}">${body}<div class="form-actions"><button type="button" class="btn btn-secondary" data-action="app-close">Hủy</button><button type="submit" class="btn btn-primary">Xác nhận</button></div></form>`);
  const sel = (name, label, opts, val = '', extra = '') => `<label class="field"><span>${label}</span><select name="${name}" ${extra}>${opts.map(([v, t]) => `<option value="${h(v)}" ${v === val ? 'selected' : ''}>${h(t)}</option>`).join('')}</select></label>`;
  const inp = (name, label, val = '', type = 'text', extra = '') => `<label class="field"><span>${label}</span><input class="input" name="${name}" type="${type}" value="${h(val)}" ${extra}></label>`;
  const area = (name, label, val = '', extra = '') => `<label class="field"><span>${label}</span><textarea name="${name}" ${extra}>${h(val)}</textarea></label>`;
  const done = (msg, auditText, obj) => { C.audit(auditText || msg, obj); C.save(); C.render(); C.toast(msg); };
  const actions = {
    'upg-go-path': (_, el) => C.goPath(el.dataset.path),
    'upg-inbox-tab': (_, el) => { S().ui.inboxTab = el.dataset.tab; S().ui.inboxPage = 1; S().ui.inboxStatus = 'all'; C.save(); C.goPath('hop-yeu-cau?tab=' + el.dataset.tab); },
    'upg-inbox-clear': () => { Object.assign(S().ui, { inboxType: 'all', inboxStatus: 'all', inboxQ: '', inboxFrom: '', inboxTo: '', inboxPage: 1 }); C.save(); C.render(); },
    'upg-inbox-page': (_, el) => { S().ui.inboxPage = Math.max(1, Number(el.dataset.page) || 1); C.save(); C.render(); },
    'upg-inbox-open': (_, el) => {
      const core = window.HRMCore?.actions?.['core-approval'];
      if (!core) return C.goPath('hop-yeu-cau/' + el.dataset.id);
      core(C, { dataset: { id: el.dataset.id } });
      document.querySelector?.('#modal-root .modal')?.classList?.add('upg-drawer');
      const body = document.querySelector?.('#modal-root .modal-body');
      const r = list(C.state.requests).find(x => x.id === el.dataset.id || x.legacyId === el.dataset.id);
      if (body && body.insertAdjacentHTML && r && r.requesterId !== me().id && teamImpact(r)) body.insertAdjacentHTML('afterbegin', teamImpact(r));
      if (body && body.insertAdjacentHTML && r && r.requesterId !== me().id) body.insertAdjacentHTML('afterbegin', scopeLine('Yêu cầu của ' + (r.requester || nameOf(r.requesterId)), r.requesterId, 'Bạn đang quyết định cho yêu cầu ' + r.id));
      if (body && body.insertAdjacentHTML) body.insertAdjacentHTML('beforeend', `<p class="mt-16">${btn('Mở trang đầy đủ', 'upg-go-path', { path: 'hop-yeu-cau/' + el.dataset.id }, 'ghost')}</p>`);
    },
    'upg-inbox-peek': (_, el) => {
      const kind = el.dataset.kind, out = kind === 'idp' ? (getPlan(el.dataset.id) ? peekIdp(getPlan(el.dataset.id), el.dataset.no) : null) : (getCmt(el.dataset.id) ? peekCmt(getCmt(el.dataset.id)) : null);
      if (!out) return fail('Bạn không có quyền xem mục này hoặc mục không còn tồn tại.', 'ERR_FORBIDDEN');
      C.openModal(out[0], out[1]);
      document.querySelector?.('#modal-root .modal')?.classList?.add('upg-drawer');
    },
    // Dải chỉ số nhóm → Công việc lọc "Quá hạn" trong mọi việc được xem.
    'upg-task-overdue': () => { if (C.state.opsUI) Object.assign(C.state.opsUI, { taskFilter: 'overdue', taskScope: 'all', taskSearch: '' }); C.save(); C.goPath('cong-viec'); },
    'upg-cal-nav': (_, el) => { const n = Number(el.dataset.step) || 0, from = S().ui.calDay || C.today; S().ui.calDay = !n ? C.today : el.dataset.unit === 'thang' ? addMonths(from, n) : addDays(from, n); C.save(); C.render(); if (n) document.querySelector?.(`[data-action="upg-cal-nav"][data-step="${n}"]`)?.focus?.(); },
    'upg-cal-pick': (_, el) => { S().ui.calDay = el.dataset.date; C.save(); C.render(); document.querySelector?.(`[data-action="upg-cal-pick"][data-date="${el.dataset.date}"]`)?.focus?.(); },
    'upg-hc-clear': () => { Object.assign(S().ui, { hcStatus: 'all', hcDue: 'all', hcQ: '' }); C.save(); C.render(); },
    'upg-emp-clear': () => { S().ui.empQ = ''; C.save(); C.render(); },
    'upg-cal-day': (_, el) => {
      const d = el.dataset.date; S().ui.calDay = d; C.save();
      C.openModal('Chi tiết ngày', calDetail(calDayInfo(d)));
      document.querySelector?.('#modal-root .modal')?.classList?.add('upg-drawer');
    },
    'upg-cal-run': (_, el) => { const fn = window.HRMOps?.actions?.[el.dataset.run]; C.closeModal(); fn?.(C, { dataset: { date: el.dataset.date } }); },
    /* IDP */
    'upg-idp-create': () => {
      if (currentPlanOf(me().id)) return fail('Bạn đã có kế hoạch hiện hành.', 'ERR_INVALID_STATE');
      C.state.idps.push({ id: `IDP-${me().id}-2027`, ownerId: me().id, name: 'Kế hoạch phát triển 2027', periodStart: '2027-01-01', periodEnd: '2027-12-31', everSubmitted: false, versions: [{ no: 1, status: 'draft', rev: 1, competencies: [], activities: [], returnReason: '' }], progress: [], history: [{ at: histAt(), by: me().id, action: 'Tạo bản nháp v1' }] });
      done('Đã tạo kế hoạch nháp. Chọn 2–3 năng lực còn thiếu để bắt đầu.', 'Tạo IDP', me().id); C.goPath('phat-trien/idp');
    },
    'upg-idp-comp': (_, el) => {
      const p = getPlan(el.dataset.plan), v = getVersion(p, el.dataset.no);
      if (!p || p.ownerId !== me().id || !['draft', 'returned'].includes(v?.status)) return fail('Chỉ chủ sở hữu sửa được ở trạng thái Nháp hoặc Yêu cầu sửa.', 'ERR_IDP_LOCKED');
      const lib = list(C.state.competencyLibrary);
      formModal('Chọn năng lực trọng tâm', 'upg-idp-comp', `<input type="hidden" name="plan" value="${h(p.id)}"><input type="hidden" name="no" value="${v.no}"><p class="small muted">Chọn 2 hoặc 3 năng lực khác nhau. Bản nháp được thiếu; điều kiện được kiểm tra khi gửi.</p><div class="upg-check-list">${lib.map(c => { const cur = v.competencies.find(x => x.id === c.id); return `<div class="upg-check-row"><label><input type="checkbox" name="c_${c.id}" ${cur ? 'checked' : ''}> ${h(c.name)} <small class="muted">hiện tại ${c.current}</small></label><label class="upg-inline">Mục tiêu <input class="input" type="number" min="1" max="5" name="t_${c.id}" value="${cur ? cur.target : Math.min(5, c.current + 1)}"></label></div>`; }).join('')}</div>`);
    },
    'upg-idp-activity': (_, el) => {
      const p = getPlan(el.dataset.plan), v = getVersion(p, el.dataset.no);
      if (!p || p.ownerId !== me().id || !['draft', 'returned'].includes(v?.status)) return fail('Không thể sửa khi kế hoạch đang ' + statusLabel(v?.status) + '.', 'ERR_IDP_LOCKED');
      const a = v.activities.find(x => x.id === el.dataset.id) || {};
      formModal(a.id ? 'Sửa hoạt động' : 'Thêm hoạt động', 'upg-idp-activity', `<input type="hidden" name="plan" value="${h(p.id)}"><input type="hidden" name="no" value="${v.no}"><input type="hidden" name="id" value="${h(a.id || '')}">${inp('title', 'Tên hoạt động', a.title, 'text', 'required maxlength="120"')}${sel('type', 'Loại hoạt động', [['practice', 'Thực hành'], ['mentor', 'Cố vấn'], ['learning', 'Học tập']], a.type || 'practice')}${sel('competency', 'Năng lực', v.competencies.map(c => [c.id, compName(c.id)]), a.competency || '', 'required')}${inp('due', 'Hạn', a.due || p.periodStart.slice(0, 4) + '-03-31', 'date', `required min="${p.periodStart}" max="${p.periodEnd}"`)}${area('desc', 'Mô tả (không bắt buộc)', a.desc)}${a.id ? btn('Xóa hoạt động', 'upg-idp-activity-delete', { plan: p.id, no: v.no, id: a.id }, 'ghost') : ''}`);
    },
    'upg-idp-activity-delete': (_, el) => { const p = getPlan(el.dataset.plan), v = getVersion(p, el.dataset.no); if (!p || p.ownerId !== me().id || !['draft', 'returned'].includes(v?.status)) return fail('Không thể xóa ở trạng thái này.', 'ERR_IDP_LOCKED'); v.activities = v.activities.filter(a => a.id !== el.dataset.id); touch(p, v, 'Xóa hoạt động'); C.closeModal(); done('Đã xóa hoạt động.', 'Sửa IDP', p.id); },
    'upg-idp-row': (_, el) => {
      const p = getPlan(el.dataset.plan), v = getVersion(p, el.dataset.no), a = v?.activities.find(x => x.id === el.dataset.id);
      if (!a || !idpRole(p, v).view) return fail('Không tìm thấy hoạt động trong phạm vi của bạn.', 'ERR_FORBIDDEN');
      const role = idpRole(p, v).role, eff = effectiveVersion(p), prog = list(p.progress).filter(x => x.activityId === a.id);
      if (role === 'owner' && ['draft', 'returned'].includes(v.status)) return actions['upg-idp-activity'](C, { dataset: { plan: p.id, no: v.no, id: a.id } });
      C.openModal(a.title, `<dl class="detail-grid"><div><dt>Loại</dt><dd>${h(IDP_TYPES[a.type])}</dd></div><div><dt>Năng lực</dt><dd>${h(compName(a.competency))}</dd></div><div><dt>Hạn</dt><dd>${fmt(a.due)}</dd></div></dl><p>${h(a.desc || 'Không có mô tả.')}</p><h3>Tiến độ và minh chứng</h3>${prog.length ? `<ul class="upg-history">${prog.map(x => `<li>${fmt(x.at)} · ${x.percent}% · ${h(x.note)}${x.evidence ? ' · Minh chứng: ' + h(x.evidence) : ''}${eff && x.version !== v.no ? ` · <span class="upg-carry">Từ phiên bản ${x.version}${v.no > eff.no ? ', chưa tính' : ''}</span>` : ''}</li>`).join('')}</ul>` : '<p class="muted">Chưa ghi tiến độ.</p>'}${role === 'owner' && ['approved', 'in_progress'].includes(v.status) && !isOverdue(p) ? btn('Ghi tiến độ', 'upg-idp-progress', { plan: p.id, no: v.no, id: a.id }) : ''}`);
    },
    'upg-idp-submit': (_, el) => submitIdp(el.dataset.plan, el.dataset.no, el.dataset.rev),
    'upg-idp-withdraw': (_, el) => formModal('Rút kế hoạch về Nháp', 'upg-idp-withdraw', `<input type="hidden" name="plan" value="${h(el.dataset.plan)}"><input type="hidden" name="no" value="${h(el.dataset.no)}"><input type="hidden" name="rev" value="${h(el.dataset.rev)}">${area('reason', 'Lý do rút', '', 'required minlength="5"')}<p class="small muted">Việc chờ duyệt của quản lý sẽ bị hủy. Bản đã từng gửi không xóa được.</p>`),
    'upg-idp-decide': (_, el) => {
      const p = getPlan(el.dataset.plan), v = getVersion(p, el.dataset.no), chk = p && v ? canDecideIdp(p, v) : { ok: false, code: 'ERR_FORBIDDEN', msg: 'Không tìm thấy kế hoạch.' };
      if (!chk.ok) return fail(chk.msg, chk.code);
      const approve = el.dataset.decision === 'approve';
      formModal(approve ? 'Duyệt kế hoạch' : 'Yêu cầu sửa kế hoạch', 'upg-idp-decide', `<input type="hidden" name="plan" value="${h(p.id)}"><input type="hidden" name="no" value="${v.no}"><input type="hidden" name="rev" value="${h(el.dataset.rev || v.rev)}"><input type="hidden" name="decision" value="${approve ? 'approve' : 'return'}"><p>Kế hoạch của <strong>${h(nameOf(p.ownerId))}</strong> · ${v.competencies.length} năng lực · ${v.activities.length} hoạt động.</p>${chk.delegation ? `<p class="small">Bạn thực hiện thay ${h(nameOf(chk.delegation.fromId))} theo ủy quyền ${h(chk.delegation.id)}.</p>` : ''}${area('reason', approve ? 'Ý kiến (không bắt buộc)' : 'Lý do yêu cầu sửa', '', approve ? '' : 'required minlength="5"')}`);
    },
    'upg-idp-progress': (_, el) => {
      const p = getPlan(el.dataset.plan), v = getVersion(p, el.dataset.no);
      if (!p || p.ownerId !== me().id) return fail('Chỉ chủ sở hữu ghi tiến độ.', 'ERR_FORBIDDEN');
      if (!['approved', 'in_progress'].includes(v?.status)) return fail('Không thể ghi tiến độ khi kế hoạch đang ' + statusLabel(v?.status) + '.', 'ERR_IDP_LOCKED');
      formModal('Ghi tiến độ', 'upg-idp-progress', `<input type="hidden" name="plan" value="${h(p.id)}"><input type="hidden" name="no" value="${v.no}">${sel('activity', 'Hoạt động', v.activities.map(a => [a.id, a.title]), el.dataset.id || v.activities[0]?.id)}${inp('percent', 'Tiến độ (%)', '50', 'number', 'required min="0" max="100"')}${area('note', 'Ghi chú', '', 'required')}${inp('evidence', 'Minh chứng (không bắt buộc)', '', 'text', 'placeholder="Tên tài liệu, đường dẫn hoặc mã công việc đã nghiệm thu"')}<p class="small muted">Tiến độ là bản ghi riêng gắn phiên bản v${v.no}; không đổi nội dung đã duyệt.</p>`);
    },
    'upg-idp-revise': (_, el) => {
      const p = getPlan(el.dataset.plan), eff = p && effectiveVersion(p);
      if (!p || p.ownerId !== me().id || !eff || !['approved', 'in_progress'].includes(eff.status)) return fail('Chỉ đề xuất thay đổi khi kế hoạch Đã duyệt hoặc Đang thực hiện.', 'ERR_INVALID_STATE');
      if (openVersion(p)) return fail('Đã có một bản sửa đang mở.', 'ERR_INVALID_STATE');
      const no = Math.max(...p.versions.map(x => x.no)) + 1;
      p.versions.push({ no, status: 'draft', rev: 1, approverId: null, returnReason: '', baseVersion: eff.no, competencies: structuredClone(eff.competencies), activities: structuredClone(eff.activities) });
      p.history.push({ at: histAt(), by: me().id, action: `Đề xuất thay đổi: tạo phiên bản v${no} ở Nháp từ v${eff.no}` });
      done(`Đã tạo phiên bản v${no} ở Nháp. Bản v${eff.no} vẫn hiệu lực đến khi bản mới được duyệt.`, 'Đề xuất thay đổi IDP', p.id); C.goPath('phat-trien/idp/' + p.id + '?v=' + no);
    },
    'upg-idp-complete': (_, el) => {
      const p = getPlan(el.dataset.plan), v = getVersion(p, el.dataset.no);
      if (!p || managerOf(p.ownerId) !== me().id) return fail('Chỉ quản lý trực tiếp hiện hành xác nhận hoàn thành.', 'ERR_FORBIDDEN');
      if (v.status !== 'in_progress') return fail('Không thể xác nhận khi kế hoạch đang ' + statusLabel(v.status) + '.', 'ERR_INVALID_STATE');
      if (String(v.rev) !== String(el.dataset.rev)) return fail('Kế hoạch vừa thay đổi. Tải lại để xem bản mới (409).', 'ERR_INVALID_STATE');
      if (v.activities.some(a => !list(p.progress).some(x => x.activityId === a.id && x.evidence))) return fail('Mọi hoạt động cần có minh chứng trước khi xác nhận.', 'ERR_INVALID_STATE');
      v.status = 'completed'; touch(p, v, 'Xác nhận hoàn thành v' + v.no); done('Đã xác nhận kế hoạch hoàn thành.', 'Xác nhận hoàn thành IDP', p.id);
    },
    'upg-idp-overdue': (_, el) => formModal('Xử lý kế hoạch quá kỳ', 'upg-idp-overdue', `<input type="hidden" name="plan" value="${h(el.dataset.plan)}"><input type="hidden" name="no" value="${h(el.dataset.no)}">${sel('choice', 'Lựa chọn', [['extend', 'Gia hạn bằng phiên bản mới'], ['close', 'Đóng chưa đạt']])}${inp('end', 'Ngày kết thúc mới (khi gia hạn)', addDays(clock(), 60), 'date')}${area('reason', 'Lý do', '', 'required minlength="5"')}<p class="small muted">Hệ thống không tự hoàn thành kế hoạch quá kỳ.</p>`),
    'upg-idp-delete': (_, el) => {
      const p = getPlan(el.dataset.plan);
      if (!p || p.ownerId !== me().id || p.everSubmitted || p.versions.length > 1 || p.versions[0].status !== 'draft') return fail('Chỉ chủ sở hữu xóa được bản Nháp chưa từng gửi.', 'ERR_IDP_DELETE_NOT_ALLOWED');
      C.state.idps = idps().filter(x => x !== p); done('Đã xóa bản nháp.', 'Xóa IDP nháp', p.id);
    },
    /* Cam kết */
    'upg-cmt-new': (_, el) => {
      if (!(has('line_manager') || has('hr_admin') || has('cb'))) return fail('Vòng này nhân viên chỉ xác nhận với tư cách người hưởng, không tự tạo cam kết (OI-UPG-10).', 'ERR_FORBIDDEN');
      const uid = me().id, scope = DIRECTORY.filter(p => p.id !== uid && (inHrScope(uid, p.id) || managerOf(p.id) === uid || has('cb')));
      const owners = DIRECTORY.map(p => [p.id, p.name]), d = el.dataset || {};
      formModal('Ghi nhận cam kết', 'upg-cmt-new', `${sel('source', 'Nguồn', Object.entries(CMT_SOURCES), d.source || 'oneonone')}${inp('sourceId', 'Mã bản ghi nguồn', d.sourceid || '', 'text', 'required')}${inp('title', 'Tiêu đề', '', 'text', 'required maxlength="120"')}${area('content', 'Nội dung đã thống nhất', '', 'required maxlength="2000"')}<div class="field-row">${sel('beneficiary', 'Người hưởng', scope.map(p => [p.id, p.name]), d.beneficiary || '', 'required')}${sel('owner', 'Chủ trách nhiệm', owners, uid, 'required')}</div>${sel('backup', 'Người dự phòng (không bắt buộc)', [['', 'Không có'], ...owners])}${sel('level', 'Mức bảo mật', Object.entries(CMT_LEVELS).filter(([k]) => k !== 'salary' || has('cb')), has('cb') ? 'salary' : 'normal')}<div class="field-row">${sel('anchorType', 'Mốc kích hoạt', Object.entries(ANCHORS))}${inp('anchorDate', 'Ngày mốc (không bắt buộc nếu chờ sự kiện)', '', 'date')}</div><div class="field-row">${inp('ruleDays', 'Số ngày đến hạn', '30', 'number', 'required min="0" max="365"')}${sel('ruleKind', 'Loại ngày', [['calendar', 'Ngày lịch'], ['working', 'Ngày làm việc']])}</div><div class="field-row">${sel('obligation', 'Loại nghĩa vụ', [['DELIVER', 'Thực hiện'], ['REVIEW', 'Xem xét']])}${sel('evidenceType', 'Bằng chứng cần có', Object.entries(EVIDENCE).filter(([k]) => k !== 'invite'))}</div>${area('condition', 'Điều kiện hoàn thành', '', 'required')}${area('duplicateReason', 'Lý do tạo riêng (chỉ khi hệ thống cảnh báo trùng)', '')}`);
    },
    'upg-cmt-send': (_, el) => {
      const c = getCmt(el.dataset.id); if (!c || cmtAccess(c) !== 'full' || c.status !== 'proposed') return fail('Không thể gửi xác nhận ở trạng thái này.', 'ERR_INVALID_STATE');
      if (c.beneficiaryId === c.ownerId) return fail('Người hưởng và chủ trách nhiệm phải khác nhau.', 'ERR_CMT_REQUIRED_FIELD');
      c.status = 'awaiting'; c.confirmations = { beneficiary: null, owner: null }; cmtHist(c, 'Gửi xác nhận: tạo 2 việc xác nhận riêng');
      done('Đã gửi xác nhận cho người hưởng và chủ trách nhiệm.', 'Gửi xác nhận cam kết', c.id);
    },
    'upg-cmt-confirm': (_, el) => {
      const c = getCmt(el.dataset.id), party = c && partyOf(c, me().id);
      if (!c || !party || c.status !== 'awaiting' || c.confirmations[party]) return fail('Không thể xác nhận ở trạng thái này.', 'ERR_INVALID_STATE');
      if (el.dataset.decision === 'disagree') return formModal('Không đồng ý cam kết', 'upg-cmt-disagree', `<input type="hidden" name="id" value="${h(c.id)}">${area('reason', 'Lý do', '', 'required minlength="5"')}`);
      c.confirmations[party] = 'agree'; cmtHist(c, (party === 'beneficiary' ? 'Người hưởng' : 'Chủ trách nhiệm') + ' đồng ý v' + c.version);
      if (c.confirmations.beneficiary === 'agree' && c.confirmations.owner === 'agree') { c.status = 'tracking'; if (c.anchorDate && !c.originalDue) { c.originalDue = c.currentDue = computeDue(c); } cmtHist(c, 'Đủ hai xác nhận: Đang theo dõi'); }
      done(c.status === 'tracking' ? 'Cam kết đã có hiệu lực và được theo dõi.' : 'Đã ghi nhận đồng ý. Chờ bên còn lại.', 'Xác nhận cam kết', c.id);
    },
    'upg-cmt-anchor': (_, el) => { const c = getCmt(el.dataset.id); formModal('Cập nhật ngày mốc', 'upg-cmt-anchor', `<input type="hidden" name="id" value="${h(c.id)}">${inp('anchorDate', ANCHORS[c.anchorType], '', 'date', 'required')}${inp('sourceRef', 'Nguồn ngày mốc', '', 'text', 'required placeholder="Ví dụ: IDP-E007-2027 được duyệt"')}`); },
    'upg-cmt-prove': (_, el) => { const c = getCmt(el.dataset.id); formModal('Ghi bằng chứng', 'upg-cmt-prove', `<input type="hidden" name="id" value="${h(c.id)}"><p class="small">Cam kết này cần: <strong>${h(EVIDENCE[c.evidenceType])}</strong>. ${h(c.condition)}</p>${sel('type', 'Loại bằng chứng', Object.entries(EVIDENCE), c.evidenceType)}${area('desc', 'Mô tả', '', 'required')}${inp('date', 'Ngày diễn ra', clock(), 'date', 'required')}${inp('file', 'Tệp đính kèm (không bắt buộc)', '', 'text', 'placeholder="Tên tệp"')}${sel('delay', 'Nhóm nguyên nhân nếu chậm (không bắt buộc)', [['', 'Không chậm'], ['Thiếu nguồn lực', 'Thiếu nguồn lực'], ['Chờ bên khác', 'Chờ bên khác'], ['Thay người', 'Thay người'], ['Khác', 'Khác']])}`); },
    'upg-cmt-complete': (_, el) => {
      const c = getCmt(el.dataset.id);
      if (!c || c.beneficiaryId !== me().id || c.status !== 'awaiting_completion') return fail(c?.beneficiaryId !== me().id ? 'Chỉ người hưởng xác nhận hoàn thành.' : 'Không thể xác nhận ở trạng thái này.', c?.beneficiaryId !== me().id ? 'ERR_SOD_CONFLICT' : 'ERR_INVALID_STATE');
      if (el.dataset.decision === 'dispute') return formModal('Phản đối kết quả', 'upg-cmt-dispute', `<input type="hidden" name="id" value="${h(c.id)}">${area('reason', 'Lý do phản đối', '', 'required minlength="5"')}<p class="small muted">HR được phân công (C&B độc lập với cam kết lương) sẽ đối soát. Không ai đóng thay bạn.</p>`);
      c.status = 'completed'; c.completedAt = clock(); closeTasks(c.id); cmtHist(c, 'Người hưởng xác nhận hoàn thành');
      done('Cam kết đã hoàn thành.', 'Xác nhận hoàn thành cam kết', c.id);
    },
    'upg-cmt-resolve': (_, el) => formModal('Kết luận đối soát', 'upg-cmt-resolve', `<input type="hidden" name="id" value="${h(el.dataset.id)}">${area('conclusion', 'Kết luận', '', 'required minlength="5"')}<p class="small muted">Sau kết luận, cam kết quay về Đang theo dõi; người hưởng vẫn là người xác nhận hoàn thành.</p>`),
    'upg-cmt-amend': (_, el) => { const c = getCmt(el.dataset.id); formModal('Sửa nội dung hoặc hạn', 'upg-cmt-amend', `<input type="hidden" name="id" value="${h(c.id)}">${inp('title', 'Tiêu đề', c.title, 'text', 'required maxlength="120"')}${area('content', 'Nội dung', c.content, 'required')}${inp('due', 'Hạn hiện hành', c.currentDue || '', 'date')}${area('reason', 'Lý do thay đổi', '', 'required minlength="5"')}<p class="small muted">Tạo bản đề xuất mới; bản đã xác nhận vẫn được nhắc đến khi hai bên xác nhận bản mới. Hạn gốc giữ nguyên.</p>`); },
    'upg-cmt-amend-confirm': (_, el) => {
      const c = getCmt(el.dataset.id), party = c && partyOf(c, me().id);
      if (!c?.amend || !party || c.amend.confirm[party]) return fail('Không có bản sửa chờ bạn xác nhận.', 'ERR_INVALID_STATE');
      if (el.dataset.decision === 'disagree') { cmtHist(c, `Không đồng ý bản sửa v${c.amend.no}; giữ nguyên v${c.version}`); c.amend = null; return done('Đã từ chối bản sửa. Bản hiện hành giữ nguyên.', 'Từ chối bản sửa cam kết', c.id); }
      c.amend.confirm[party] = 'agree';
      if (c.amend.confirm.beneficiary && c.amend.confirm.owner) {
        const a = c.amend, changes = [];
        if (a.title !== c.title) changes.push('Tiêu đề'); if (a.content !== c.content) changes.push('Nội dung');
        const dueChanged = a.due && a.due !== c.currentDue; if (dueChanged) changes.push(`Hạn ${fmt(c.currentDue)} → ${fmt(a.due)}`);
        c.versions = list(c.versions); c.versions.push({ no: a.no, changes: changes.join(', ') || 'Đính chính', by: a.by, at: clock(), reason: a.reason });
        c.title = a.title; c.content = a.content; c.version = a.no;
        if (dueChanged) { c.currentDue = a.due; c.reschedules++; }
        c.amend = null; cmtHist(c, `Hai bên xác nhận v${a.no}${dueChanged ? '; số lần dời hạn ' + c.reschedules : ''}`);
      } else cmtHist(c, `Đồng ý bản sửa v${c.amend.no}`);
      done('Đã ghi nhận xác nhận bản sửa.', 'Xác nhận bản sửa cam kết', c.id);
    },
    'upg-cmt-cancel': (_, el) => formModal('Đề nghị hủy cam kết', 'upg-cmt-cancel', `<input type="hidden" name="id" value="${h(el.dataset.id)}">${area('reason', 'Lý do', '', 'required minlength="5"')}<p class="small muted">Bên còn lại xác nhận riêng, sau đó HR độc lập (C&B với cam kết lương) kiểm tra. Trong lúc chờ, nghĩa vụ vẫn chạy.</p>`),
    'upg-cmt-cancel-confirm': (_, el) => {
      const c = getCmt(el.dataset.id), party = c && partyOf(c, me().id);
      if (!c?.cancel || !party || c.cancel.by === me().id) return fail('Không có đề nghị hủy chờ bạn.', 'ERR_INVALID_STATE');
      if (el.dataset.decision === 'disagree') { cmtHist(c, 'Không đồng ý hủy; giữ nguyên cam kết'); c.cancel = null; return done('Đã từ chối đề nghị hủy.', 'Từ chối hủy cam kết', c.id); }
      c.cancel.otherConfirmed = true; cmtHist(c, 'Bên còn lại xác nhận đề nghị hủy; chờ kiểm tra độc lập'); done('Đã xác nhận. Chờ HR/C&B kiểm tra độc lập.', 'Xác nhận hủy cam kết', c.id);
    },
    'upg-cmt-cancel-check': (_, el) => formModal('Kiểm tra đề nghị hủy', 'upg-cmt-cancel-check', `<input type="hidden" name="id" value="${h(el.dataset.id)}">${sel('decision', 'Kết quả', [['approve', 'Chấp thuận hủy'], ['reject', 'Không chấp thuận']])}${area('note', 'Ghi chú kiểm tra', '', 'required minlength="5"')}`),
    'upg-cmt-handover': (_, el) => {
      const c = getCmt(el.dataset.id);
      if (!c || c.pendingOwnerId !== me().id) return fail('Không có việc bàn giao cho bạn.', 'ERR_FORBIDDEN');
      if (el.dataset.decision === 'decline') return formModal('Từ chối nhận bàn giao', 'upg-cmt-decline', `<input type="hidden" name="id" value="${h(c.id)}">${area('reason', 'Lý do', '', 'required minlength="5"')}`);
      c.ownerId = me().id; c.pendingOwnerId = null; c.needsAssignment = false; closeTasks(c.id, ['handover']);
      if (c.status === 'awaiting') c.confirmations.owner = null;
      cmtHist(c, 'Nhận bàn giao; hạn ' + fmt(c.currentDue) + ' giữ nguyên'); done('Bạn đã nhận bàn giao cam kết.', 'Nhận bàn giao cam kết', c.id);
    },
    'upg-cmt-assign': (_, el) => {
      const c = getCmt(el.dataset.id); if (!c || !hrChecker(c)(me().id)) return fail('Bạn không có quyền phân công cam kết này.', 'ERR_FORBIDDEN');
      const cands = DIRECTORY.filter(p => p.id !== c.beneficiaryId && (c.level === 'salary' ? hasCap(p.id, 'cb') : hasCap(p.id, 'line_manager') || hasCap(p.id, 'hr_admin')));
      formModal('Phân công người phụ trách', 'upg-cmt-assign', `<input type="hidden" name="id" value="${h(c.id)}">${sel('to', 'Người nhận', cands.map(p => [p.id, p.name]))}<p class="small muted">Người nhận có việc "Nhận bàn giao" và chỉ thấy mã, hạn trước khi nhận.</p>`);
    },
    /* Ủy quyền */
    'upg-del-new': () => {
      const mine = []; if (has('line_manager')) mine.push(['leave', DELEGABLE.leave], ['idp', DELEGABLE.idp]); if (has('hr_admin')) mine.push(['profile', DELEGABLE.profile]);
      if (!mine.length) return fail('Bạn không có quyền duyệt để ủy quyền. Không ủy quyền lại quyền nhận từ người khác.', 'ERR_FORBIDDEN');
      formModal('Tạo ủy quyền', 'upg-del-new', `${sel('to', 'Người nhận', DIRECTORY.filter(p => p.id !== me().id).map(p => [p.id, p.name]))}<fieldset class="field"><legend>Nhóm việc</legend>${mine.map(([k, l]) => `<label><input type="checkbox" name="s_${k}" checked> ${h(l)}</label>`).join('<br>')}</fieldset><div class="field-row">${inp('start', 'Từ ngày', clock(), 'date', 'required')}${inp('end', 'Đến ngày', addDays(clock(), 4), 'date', 'required')}</div>${area('reason', 'Lý do', '', 'required minlength="5"')}<p class="small muted">Tối đa 30 ngày kể cả hai đầu (DEC-UPG-09). Không ủy quyền được: ${NOT_DELEGABLE.join(', ')}.</p>`);
    },
    'upg-del-revoke': (_, el) => {
      const d = list(S().delegations).find(x => x.id === el.dataset.id);
      if (!d || !(d.fromId === me().id || has('security'))) return fail('Chỉ người giao hoặc Bảo mật thu hồi được.', 'ERR_FORBIDDEN');
      d.status = 'revoked'; d.revokedAt = clock(); d.revokedBy = me().id; done('Đã thu hồi ủy quyền ' + d.id + '. Việc đang chờ trở về người giao.', 'Thu hồi ủy quyền', d.id);
    },
    /* Hồ sơ */
    'upg-mgr-change': (_, el) => {
      const p = person(el.dataset.id); if (!p || !inHrScope(me().id, p.id)) return fail('Bạn không có quyền đổi quản lý của hồ sơ này.', 'ERR_FORBIDDEN');
      formModal('Đổi quản lý trực tiếp · ' + p.name, 'upg-mgr-change', `<input type="hidden" name="id" value="${p.id}">${sel('to', 'Quản lý mới', DIRECTORY.filter(x => x.id !== p.id && x.id !== managerOf(p.id) && (hasCap(x.id, 'line_manager') || hasCap(x.id, 'hr_admin'))).map(x => [x.id, x.name]))}${inp('effective', 'Ngày hiệu lực', clock(), 'date', `required min="${clock()}"`)}${area('reason', 'Lý do', '', 'required minlength="5"')}<p class="small muted">Tại ngày hiệu lực: quản lý cũ mất quyền theo vai trò cũ, việc duyệt đang mở chuyển sang quản lý mới, cam kết đang mở tạo việc "Nhận bàn giao" với hạn và lịch sử giữ nguyên.</p>`);
    },
    'upg-export': () => formModal('Xuất danh sách hồ sơ', 'upg-export', `<p class="small">Tệp chỉ gồm trường bạn được xem: mã, họ tên, vị trí, đơn vị, quản lý. Không có lương, phụ cấp, căn cứ bảo hiểm.</p>${area('reason', 'Lý do xuất', '', 'required minlength="5"')}<p class="small muted">Có dấu nhận diện người xuất và ghi nhật ký. Ngưỡng 100 hồ sơ trong 5 phút (SG-UPG-05).</p>`),
    /* Demo */
    'upg-run-job': () => { const n = runReminderJob(); C.save(); C.render(); C.toast(n ? `Job nhắc 07:00 ngày ${fmt(clock())}: tạo ${n} việc mới.` : `Job nhắc ngày ${fmt(clock())}: không có việc mới (chạy lại không tạo trùng).`, 'info'); }
  };
  function submitIdp(planId, no, rev) {
    const p = getPlan(planId), v = getVersion(p, no);
    if (!p || p.ownerId !== me().id) return fail('Chỉ chủ sở hữu gửi duyệt kế hoạch.', 'ERR_FORBIDDEN');
    if (!['draft', 'returned'].includes(v?.status)) return fail('Không thể gửi khi kế hoạch đang ' + statusLabel(v?.status) + '.', 'ERR_INVALID_STATE');
    if (rev && String(v.rev) !== String(rev)) return fail('Kế hoạch vừa thay đổi. Tải lại trang (409).', 'ERR_INVALID_STATE');
    const errs = idpConditions(p, v);
    if (errs.length) return fail(errs.map(e => e.msg).join(' '), errs[0].code);
    const approver = managerOf(p.ownerId);
    v.status = 'pending'; v.approverId = approver; v.submittedAt = clock(); v.returnReason = ''; p.everSubmitted = true;
    touch(p, v, `Gửi duyệt v${v.no}`);
    done(`Đã gửi duyệt. Việc "Duyệt IDP" đã vào Hộp yêu cầu của ${nameOf(approver)}.`, 'Gửi duyệt IDP', p.id);
    return true;
  }
  function decideIdp(fd) {
    const p = getPlan(fd.get('plan')), v = getVersion(p, fd.get('no')), decision = fd.get('decision'), reason = String(fd.get('reason') || '').trim();
    if (!p || !v) return fail('Không tìm thấy kế hoạch.', 'ERR_FORBIDDEN');
    if (String(v.rev) !== String(fd.get('rev'))) return fail('Kế hoạch đã có thay đổi hoặc quyết định khác. Tải lại để xem bản mới (409).', 'ERR_INVALID_STATE');
    const chk = canDecideIdp(p, v); if (!chk.ok) return fail(chk.msg, chk.code);
    if (decision === 'return' && !reason) return fail('Vui lòng nhập lý do.', 'ERR_REASON_REQUIRED');
    const by = chk.delegation ? ` (thực hiện thay ${nameOf(chk.delegation.fromId)} theo ủy quyền ${chk.delegation.id})` : '';
    if (decision === 'approve') {
      const prev = effectiveVersion(p); if (prev) prev.status = 'superseded';
      v.status = clock() >= p.periodStart ? 'in_progress' : 'approved'; v.decidedBy = me().id;
      touch(p, v, `Duyệt v${v.no}${reason ? ': ' + reason : ''}${by}`);
      const key = p.id + '@v' + v.no; if (!S().ldNeeds.includes(key)) S().ldNeeds.push(key);
      for (const c of cmts()) if (c.sourceId === p.id && c.anchorType === 'idp_approved' && !c.anchorDate && c.status === 'tracking') { c.anchorDate = clock(); c.originalDue = c.currentDue = computeDue(c); cmtHist(c, 'IDP được duyệt: đặt ngày mốc và tính hạn'); }
    } else { v.status = 'returned'; v.returnReason = reason; touch(p, v, `Yêu cầu sửa v${v.no}: ${reason}${by}`); }
    C.closeModal(); done(decision === 'approve' ? 'Đã duyệt kế hoạch.' : 'Đã trả kế hoạch để sửa.', 'Quyết định IDP' + by, p.id);
  }

  /* ================================================================ Forms ================================================================ */
  const forms = {
    'upg-inbox-filter': (_, fd) => { Object.assign(S().ui, { inboxType: fd.get('type') || 'all', inboxStatus: fd.get('status') || 'all', inboxQ: String(fd.get('q') || ''), inboxFrom: fd.get('from') || '', inboxTo: fd.get('to') || '', inboxPage: 1 }); C.save(); C.render(); },
    'upg-emp-filter': (_, fd) => { S().ui.empQ = String(fd.get('q') || ''); S().ui.empPage = 1; C.save(); C.render(); },
    'upg-hc-filter': (_, fd) => { Object.assign(S().ui, { hcStatus: fd.get('status') || 'all', hcDue: fd.get('due') || 'all', hcQ: String(fd.get('q') || '').trim() }); C.save(); C.render(); },
    'upg-cmt-period': (_, fd) => { S().ui.cmtPeriod = fd.get('period'); C.save(); C.render(); },
    'upg-idp-comp': (_, fd, f) => {
      const p = getPlan(fd.get('plan')), v = getVersion(p, fd.get('no'));
      if (!p || p.ownerId !== me().id || !['draft', 'returned'].includes(v?.status)) return fail('Không thể sửa ở trạng thái này.', 'ERR_IDP_LOCKED');
      const lib = list(C.state.competencyLibrary), chosen = lib.filter(c => fd.get('c_' + c.id)).map(c => ({ id: c.id, current: c.current, target: Number(fd.get('t_' + c.id)) }));
      const bad = chosen.find(c => !(c.target > c.current && c.target <= 5));
      if (bad) return fail(`${compName(bad.id)}: mức mục tiêu phải lớn hơn mức hiện tại (${bad.current}) và không quá 5.`, 'ERR_IDP_TARGET_LEVEL');
      if (chosen.length > 3) return fail(`Bạn đang chọn ${chosen.length} năng lực. Tối đa 3.`, 'ERR_IDP_COMPETENCY_COUNT');
      v.competencies = chosen; v.activities = v.activities.map(a => chosen.some(c => c.id === a.competency) ? a : { ...a, competency: '' });
      touch(p, v, 'Cập nhật năng lực trọng tâm'); C.closeModal(); done('Đã lưu năng lực trọng tâm.', 'Sửa IDP', p.id);
    },
    'upg-idp-activity': (_, fd) => {
      const p = getPlan(fd.get('plan')), v = getVersion(p, fd.get('no'));
      if (!p || p.ownerId !== me().id || !['draft', 'returned'].includes(v?.status)) return fail('Không thể sửa khi kế hoạch đang chờ duyệt.', 'ERR_IDP_LOCKED');
      const a = { id: fd.get('id') || 'A' + Date.now().toString(36), title: String(fd.get('title') || '').trim(), type: fd.get('type'), competency: fd.get('competency'), due: fd.get('due'), desc: String(fd.get('desc') || '').trim() };
      if (!activityValid(p, v, a)) return fail('Hoạt động cần tên, loại, năng lực trọng tâm và hạn trong kỳ ' + fmt(p.periodStart) + '–' + fmt(p.periodEnd) + '.', 'ERR_IDP_ACTIVITY_INVALID');
      const i = v.activities.findIndex(x => x.id === a.id); if (i >= 0) v.activities[i] = a; else v.activities.push(a);
      touch(p, v, (i >= 0 ? 'Sửa' : 'Thêm') + ' hoạt động: ' + a.title); C.closeModal(); done('Đã lưu hoạt động.', 'Sửa IDP', p.id);
    },
    'upg-idp-withdraw': (_, fd) => {
      const p = getPlan(fd.get('plan')), v = getVersion(p, fd.get('no')), reason = String(fd.get('reason') || '').trim();
      if (!p || p.ownerId !== me().id) return fail('Chỉ chủ sở hữu rút được.', 'ERR_FORBIDDEN');
      if (v.status !== 'pending' || String(v.rev) !== String(fd.get('rev'))) return fail('Kế hoạch đã có quyết định nên không rút được (409).', 'ERR_INVALID_STATE');
      if (!reason) return fail('Vui lòng nhập lý do.', 'ERR_REASON_REQUIRED');
      v.status = 'draft'; touch(p, v, 'Rút lại v' + v.no + ': ' + reason); C.closeModal(); done('Đã rút kế hoạch về Nháp. Việc chờ duyệt đã hủy.', 'Rút IDP', p.id);
    },
    'upg-idp-decide': (_, fd) => decideIdp(fd),
    'upg-idp-progress': (_, fd) => {
      const p = getPlan(fd.get('plan')), v = getVersion(p, fd.get('no')), pct = Number(fd.get('percent'));
      if (!p || p.ownerId !== me().id) return fail('Chỉ chủ sở hữu ghi tiến độ.', 'ERR_FORBIDDEN');
      if (!['approved', 'in_progress'].includes(v?.status)) return fail('Kế hoạch đang khóa.', 'ERR_IDP_LOCKED');
      if (!(pct >= 0 && pct <= 100)) return fail('Tiến độ từ 0 đến 100.', 'ERR_CMT_REQUIRED_FIELD');
      p.progress.push({ id: 'P' + Date.now().toString(36), activityId: fd.get('activity'), version: v.no, percent: pct, note: String(fd.get('note') || ''), evidence: String(fd.get('evidence') || ''), at: clock() });
      if (v.status === 'approved') { v.status = 'in_progress'; p.history.push({ at: histAt(), by: me().id, action: 'Chuyển Đang thực hiện (lần ghi tiến độ đầu)' }); }
      v.rev++; C.closeModal(); done('Đã ghi tiến độ. Nội dung đã duyệt không đổi.', 'Ghi tiến độ IDP', p.id);
    },
    'upg-idp-overdue': (_, fd) => {
      const p = getPlan(fd.get('plan')), eff = p && effectiveVersion(p), reason = String(fd.get('reason') || '').trim();
      if (!p || managerOf(p.ownerId) !== me().id) return fail('Chỉ quản lý trực tiếp hiện hành xử lý.', 'ERR_FORBIDDEN');
      if (!isOverdue(p)) return fail('Kế hoạch chưa quá kỳ.', 'ERR_INVALID_STATE');
      if (!reason) return fail('Vui lòng nhập lý do.', 'ERR_REASON_REQUIRED');
      if (fd.get('choice') === 'close') { eff.status = 'closed_incomplete'; touch(p, eff, 'Đóng chưa đạt: ' + reason); }
      else { const end = fd.get('end'); if (!end || end <= clock()) return fail('Ngày kết thúc mới phải sau hôm nay.', 'ERR_INVALID_STATE'); if (openVersion(p)) return fail('Đã có bản sửa đang mở.', 'ERR_INVALID_STATE'); const no = Math.max(...p.versions.map(x => x.no)) + 1; p.versions.push({ no, status: 'draft', rev: 1, returnReason: 'Gia hạn đến ' + fmt(end) + ': ' + reason, competencies: structuredClone(eff.competencies), activities: structuredClone(eff.activities), newEnd: end }); p.periodEndProposed = end; p.history.push({ at: histAt(), by: me().id, action: `Đề nghị gia hạn bằng v${no}: ${reason}` }); }
      C.closeModal(); done(fd.get('choice') === 'close' ? 'Đã đóng kế hoạch chưa đạt. Không ghi hoàn thành.' : 'Đã tạo phiên bản gia hạn để nhân viên rà soát và gửi duyệt.', 'Xử lý IDP quá kỳ', p.id);
    },
    'upg-cmt-new': (_, fd) => {
      const v = k => String(fd.get(k) || '').trim(), uid = me().id;
      const c = { title: v('title'), content: v('content'), source: v('source'), sourceId: v('sourceId'), beneficiaryId: v('beneficiary'), ownerId: v('owner'), backupId: v('backup') || null, level: v('level'), anchorType: v('anchorType'), anchorDate: v('anchorDate') || null, ruleDays: Number(v('ruleDays')), ruleKind: v('ruleKind'), obligation: v('obligation'), evidenceType: v('evidenceType'), condition: v('condition') };
      const req = [['title', 'tiêu đề'], ['content', 'nội dung đã thống nhất'], ['sourceId', 'mã bản ghi nguồn'], ['beneficiaryId', 'người hưởng'], ['ownerId', 'chủ trách nhiệm'], ['evidenceType', 'loại bằng chứng'], ['condition', 'điều kiện hoàn thành']].find(([k]) => !c[k]);
      if (req) return fail(`Vui lòng nhập ${req[1]}.`, 'ERR_CMT_REQUIRED_FIELD');
      if (c.anchorType === 'date' && !c.anchorDate) return fail('Vui lòng nhập ngày mốc khi mốc là ngày cụ thể.', 'ERR_CMT_REQUIRED_FIELD');
      if (c.beneficiaryId === c.ownerId) return fail('Người hưởng và chủ trách nhiệm phải khác nhau.', 'ERR_CMT_REQUIRED_FIELD');
      if (c.backupId && [c.ownerId, c.beneficiaryId].includes(c.backupId)) return fail('Người dự phòng phải khác chủ trách nhiệm và người hưởng.', 'ERR_CMT_REQUIRED_FIELD');
      if (c.level === 'salary' && !has('cb')) return fail('Chỉ C&B được giao tạo cam kết nhóm Lương & đãi ngộ.', 'ERR_FORBIDDEN');
      if (!(inHrScope(uid, c.beneficiaryId) || managerOf(c.beneficiaryId) === uid || has('cb'))) return fail('Người hưởng không thuộc phạm vi của bạn.', 'ERR_FORBIDDEN');
      if (c.source === 'recruitment' && !person(c.beneficiaryId)) return fail('Cam kết từ Tuyển dụng chỉ tạo khi ứng viên đã nhận việc và có mã nhân viên (ASM-UPG-06).', 'ERR_FORBIDDEN');
      const dup = visibleCmts().filter(x => OPEN_CMT.includes(x.status) && x.beneficiaryId === c.beneficiaryId && x.source === c.source && x.obligation === c.obligation && x.anchorType === c.anchorType);
      if (dup.length && !v('duplicateReason')) return fail(`Đã có cam kết tương tự đang mở (${dup.map(x => x.id).join(', ')}). Nhập lý do tạo riêng để tiếp tục.`, 'WARN_CMT_DUPLICATE');
      const id = nextCode('CK');
      C.state.commitments.push(cmt({ ...c, id, status: 'proposed', confirmations: { beneficiary: null, owner: null }, createdBy: uid, createdAt: clock(), duplicateReason: v('duplicateReason'), history: [{ at: clock(), by: uid, action: 'Tạo đề xuất v1' + (dup.length ? ' (đã cảnh báo trùng: ' + v('duplicateReason') + ')' : '') }] }));
      C.closeModal(); done(`Đã ghi nhận cam kết ${id} ở trạng thái Đề xuất. Gửi xác nhận để hai bên đồng ý.`, 'Tạo cam kết', id); C.goPath('cam-ket/' + id);
    },
    'upg-cmt-disagree': (_, fd) => { const c = getCmt(fd.get('id')), r = String(fd.get('reason') || '').trim(), party = c && partyOf(c, me().id); if (!c || !party || c.status !== 'awaiting') return fail('Không thể thao tác.', 'ERR_INVALID_STATE'); if (!r) return fail('Vui lòng nhập lý do.', 'ERR_REASON_REQUIRED'); c.status = 'proposed'; c.confirmations = { beneficiary: null, owner: null }; cmtHist(c, 'Không đồng ý: ' + r + ' → trả về Đề xuất'); C.closeModal(); done('Đã trả cam kết về Đề xuất cho người tạo chỉnh.', 'Không đồng ý cam kết', c.id); },
    'upg-cmt-anchor': (_, fd) => { const c = getCmt(fd.get('id')), uid = me().id; if (!c || c.status !== 'tracking' || !(c.ownerId === uid || inHrScope(uid, c.beneficiaryId) && c.level !== 'salary' || c.level === 'salary' && has('cb'))) return fail('Bạn không có quyền cập nhật ngày mốc.', 'ERR_FORBIDDEN'); c.anchorDate = fd.get('anchorDate'); const due = computeDue(c); if (!c.originalDue) c.originalDue = due; c.currentDue = due; cmtHist(c, `Cập nhật ngày mốc ${fmt(c.anchorDate)} (nguồn: ${fd.get('sourceRef')}); hạn ${fmt(due)}`); C.closeModal(); done('Đã cập nhật ngày mốc và tính hạn ' + fmt(due) + '.', 'Cập nhật mốc cam kết', c.id); },
    'upg-cmt-prove': (_, fd) => {
      const c = getCmt(fd.get('id')), uid = me().id;
      if (!c || c.status !== 'tracking' || !(c.ownerId === uid || c.forwardedTo === uid)) return fail('Chỉ chủ trách nhiệm hoặc người dự phòng đã nhận chuyển tiếp ghi bằng chứng.', 'ERR_FORBIDDEN');
      const type = fd.get('type');
      if (type !== c.evidenceType) return fail(`Cam kết này cần ${EVIDENCE[c.evidenceType]}.${type === 'invite' ? ' Lời mời không chứng minh buổi gặp đã diễn ra.' : ''}`, 'ERR_CMT_EVIDENCE_TYPE');
      c.evidence.push({ id: 'EV-' + Date.now().toString(36), type, desc: String(fd.get('desc') || ''), date: fd.get('date'), file: fd.get('file') || '', by: uid, version: c.version });
      if (fd.get('delay')) c.delayReason = fd.get('delay');
      c.status = 'awaiting_completion'; closeTasks(c.id, ['reminder7', 'reminder0', 'overdue']); cmtHist(c, 'Ghi bằng chứng: ' + EVIDENCE[type]);
      C.closeModal(); done('Đã ghi bằng chứng. Chờ người hưởng xác nhận hoàn thành.', 'Ghi bằng chứng cam kết', c.id);
    },
    'upg-cmt-dispute': (_, fd) => {
      const c = getCmt(fd.get('id')), r = String(fd.get('reason') || '').trim();
      if (!c || c.beneficiaryId !== me().id || c.status !== 'awaiting_completion') return fail('Không thể thao tác.', 'ERR_INVALID_STATE');
      if (!r) return fail('Vui lòng nhập lý do.', 'ERR_REASON_REQUIRED');
      const excluded = [c.createdBy, c.beneficiaryId, c.ownerId, ...c.evidence.map(e => e.by)];
      const recon = DIRECTORY.find(p => !excluded.includes(p.id) && (c.level === 'salary' ? hasCap(p.id, 'cb') : inHrScope(p.id, c.beneficiaryId)));
      c.status = 'reconciling'; c.disputeReason = r; c.reconcilerId = recon?.id || null; if (!recon) c.needsAssignment = true;
      cmtHist(c, 'Người hưởng phản đối: ' + r + (recon ? ' · giao đối soát ' + nameOf(recon.id) : ' · thiếu người đối soát hợp lệ, giữ hàng chờ kín'));
      C.closeModal(); done('Đã ghi phản đối. Cam kết chuyển Đang đối soát.', 'Phản đối cam kết', c.id);
    },
    'upg-cmt-resolve': (_, fd) => {
      const c = getCmt(fd.get('id')), uid = me().id;
      if (!c || c.status !== 'reconciling') return fail('Không thể thao tác.', 'ERR_INVALID_STATE');
      if (c.reconcilerId !== uid || [c.createdBy, c.beneficiaryId, c.ownerId, ...c.evidence.map(e => e.by)].includes(uid)) return fail('Người đối soát phải độc lập với người tạo, người hưởng, chủ trách nhiệm và người cung cấp bằng chứng.', 'ERR_SOD_CONFLICT');
      c.status = 'tracking'; c.resolution = String(fd.get('conclusion') || ''); cmtHist(c, 'Kết luận đối soát: ' + c.resolution + ' → Đang theo dõi');
      C.closeModal(); done('Đã ghi kết luận. Cam kết quay về Đang theo dõi.', 'Đối soát cam kết', c.id);
    },
    'upg-cmt-amend': (_, fd) => {
      const c = getCmt(fd.get('id')); if (!c || c.ownerId !== me().id || c.status !== 'tracking') return fail('Chỉ chủ trách nhiệm sửa khi cam kết Đang theo dõi.', 'ERR_FORBIDDEN');
      if (c.amend) return fail('Đã có một bản sửa chờ xác nhận.', 'ERR_INVALID_STATE');
      c.amend = { no: c.version + 1, title: String(fd.get('title')), content: String(fd.get('content')), due: fd.get('due') || c.currentDue, reason: String(fd.get('reason') || ''), by: me().id, confirm: { beneficiary: null, owner: null } };
      cmtHist(c, `Đề xuất bản sửa v${c.amend.no}: ${c.amend.reason}`); C.closeModal(); done('Đã tạo bản sửa. Hai bên cần xác nhận lại.', 'Sửa cam kết', c.id);
    },
    'upg-cmt-cancel': (_, fd) => { const c = getCmt(fd.get('id')), r = String(fd.get('reason') || '').trim(); if (!c || !partyOf(c, me().id) || !OPEN_CMT.includes(c.status)) return fail('Không thể đề nghị hủy.', 'ERR_INVALID_STATE'); if (!r) return fail('Vui lòng nhập lý do.', 'ERR_REASON_REQUIRED'); c.cancel = { by: me().id, reason: r, otherConfirmed: false }; cmtHist(c, 'Đề nghị hủy: ' + r); C.closeModal(); done('Đã gửi đề nghị hủy. Nghĩa vụ vẫn chạy trong lúc chờ.', 'Đề nghị hủy cam kết', c.id); },
    'upg-cmt-cancel-check': (_, fd) => {
      const c = getCmt(fd.get('id')), uid = me().id;
      if (!c?.cancel?.otherConfirmed || !hrChecker(c)(uid) || [c.beneficiaryId, c.ownerId, c.createdBy].includes(uid)) return fail('Bạn không phải người kiểm tra độc lập của đề nghị này.', 'ERR_SOD_CONFLICT');
      if (fd.get('decision') === 'approve') { c.status = 'cancelled'; c.cancelledAt = clock(); closeTasks(c.id); cmtHist(c, 'Kiểm tra độc lập chấp thuận hủy: ' + fd.get('note')); } else cmtHist(c, 'Kiểm tra độc lập không chấp thuận hủy: ' + fd.get('note'));
      c.cancel = null; C.closeModal(); done(c.status === 'cancelled' ? 'Cam kết đã hủy và chỉ đọc.' : 'Giữ nguyên cam kết.', 'Kiểm tra hủy cam kết', c.id);
    },
    'upg-cmt-decline': (_, fd) => { const c = getCmt(fd.get('id')), r = String(fd.get('reason') || '').trim(); if (!c || c.pendingOwnerId !== me().id) return fail('Không có việc bàn giao cho bạn.', 'ERR_FORBIDDEN'); if (!r) return fail('Vui lòng nhập lý do.', 'ERR_REASON_REQUIRED'); c.pendingOwnerId = null; c.needsAssignment = true; closeTasks(c.id, ['handover']); cmtHist(c, 'Từ chối nhận bàn giao: ' + r + ' → hàng chờ phân công'); C.closeModal(); done('Đã từ chối. Cam kết về hàng chờ phân công đúng mức bảo mật.', 'Từ chối bàn giao', c.id); },
    'upg-cmt-assign': (_, fd) => { const c = getCmt(fd.get('id')), to = fd.get('to'); if (!c || !hrChecker(c)(me().id)) return fail('Bạn không có quyền phân công.', 'ERR_FORBIDDEN'); c.pendingOwnerId = to; c.needsAssignment = false; addTask({ kind: 'handover', cmtId: c.id, assigneeId: to, title: 'Nhận bàn giao cam kết', due: c.currentDue }); cmtHist(c, 'Phân công ' + nameOf(to) + ': chờ nhận bàn giao'); C.closeModal(); done('Đã tạo việc "Nhận bàn giao" cho ' + nameOf(to) + '.', 'Phân công cam kết', c.id); },
    'upg-del-new': (_, fd) => {
      const scope = Object.keys(DELEGABLE).filter(k => fd.get('s_' + k)), start = fd.get('start'), end = fd.get('end'), to = fd.get('to'), reason = String(fd.get('reason') || '').trim();
      if (!scope.length) return fail('Chọn ít nhất một nhóm việc.', 'ERR_CMT_REQUIRED_FIELD');
      if (scope.includes('profile') && !has('hr_admin') || scope.some(s => s !== 'profile') && !has('line_manager')) return fail('Chỉ ủy quyền quyền duyệt của chính bạn; không ủy quyền lại.', 'ERR_SOD_CONFLICT');
      if (to === me().id) return fail('Không tự ủy quyền cho chính mình.', 'ERR_SOD_CONFLICT');
      if (!start || !end || end < start || start < clock()) return fail('Khoảng ngày không hợp lệ; ngày bắt đầu từ hôm nay.', 'ERR_INVALID_STATE');
      if (diffDays(start, end) + 1 > 30) return fail('Ủy quyền tối đa 30 ngày kể cả hai đầu. Muốn kéo dài hãy tạo ủy quyền mới sau khi hết hạn.', 'ERR_INVALID_STATE');
      if (!reason) return fail('Vui lòng nhập lý do.', 'ERR_REASON_REQUIRED');
      const id = nextCode('UQ'); S().delegations.push({ id, fromId: me().id, toId: to, scope, start, end, reason, status: 'active', createdAt: clock() });
      C.closeModal(); done(`Đã tạo ủy quyền ${id} cho ${nameOf(to)} từ ${fmt(start)} đến hết ${fmt(end)}.`, 'Tạo ủy quyền', id);
    },
    'upg-mgr-change': (_, fd) => {
      const id = fd.get('id'), to = fd.get('to'), effective = fd.get('effective'), reason = String(fd.get('reason') || '').trim();
      if (!inHrScope(me().id, id)) return fail('Bạn không có quyền.', 'ERR_FORBIDDEN');
      if (!effective || effective < clock()) return fail('Ngày hiệu lực từ hôm nay trở đi.', 'ERR_INVALID_STATE');
      if (!reason) return fail('Vui lòng nhập lý do.', 'ERR_REASON_REQUIRED');
      const ch = { employeeId: id, from: managerOf(id), to, effective, reason, by: me().id, applied: false };
      S().managerChanges.push(ch); applyManagerChange(ch);
      C.closeModal(); done(ch.applied ? `Đã đổi quản lý. Việc đang mở chuyển cho ${nameOf(to)}.` : `Đã lên lịch đổi quản lý ngày ${fmt(effective)}.`, 'Đổi quản lý trực tiếp', id);
    },
    'upg-export': (_, fd) => {
      const reason = String(fd.get('reason') || '').trim(); if (!has('export')) return fail('Bạn chưa được cấp quyền xuất.', 'ERR_FORBIDDEN');
      if (!reason) return fail('Vui lòng nhập lý do.', 'ERR_REASON_REQUIRED');
      const rows = DIRECTORY.filter(p => inHrScope(me().id, p.id)), win = list(S().exports).filter(e => e.by === me().id && Date.now() - e.ts < 5 * 60 * 1000).reduce((s, e) => s + e.count, 0);
      if (win + rows.length > 100) { logDenied('Xuất vượt ngưỡng DLP', rows.length); C.closeModal(); return fail('Vượt 100 hồ sơ trong 5 phút: chặn phiên tải, khóa tạm tài khoản và cảnh báo P1 cho Bảo mật.', 'ERR_FORBIDDEN'); }
      S().exports.push({ by: me().id, ts: Date.now(), count: rows.length, reason });
      const csv = ['Mã,Họ tên,Vị trí,Đơn vị,Quản lý', ...rows.map(p => [p.id, p.name, p.title, p.unit, nameOf(managerOf(p.id))].map(x => `"${String(x).replace(/"/g, '""')}"`).join(','))].join('\n') + `\n"Xuất bởi ${me().id} ngày ${fmt(clock())} · Lý do: ${reason.replace(/"/g, '""')}"`;
      C.download?.('nhan-su-' + clock() + '.csv', '﻿' + csv, 'text/csv');
      C.closeModal(); done(`Đã xuất ${rows.length} hồ sơ, không có trường lương. Lần xuất được ghi nhật ký.`, 'Xuất hồ sơ: ' + reason, rows.length + ' hồ sơ');
    }
  };

  /* ---------- Tìm kiếm bản ghi trong phạm vi quyền (FR-UPG-007) ---------- */
  function searchRecords() {
    const uid = me().id, out = [];
    for (const p of DIRECTORY.filter(p => inHrScope(uid, p.id) || managerOf(p.id) === uid)) out.push({ path: 'nhan-su/' + p.id, title: p.name, subtitle: 'Hồ sơ · ' + p.id + ' · ' + p.title, icon: 'user' });
    for (const p of idps()) { const v = openVersion(p) || effectiveVersion(p) || p.versions[0]; if (idpRole(p, v).view) out.push({ path: 'phat-trien/idp/' + p.id, title: p.name + ' · ' + nameOf(p.ownerId), subtitle: 'IDP · ' + statusLabel(v.status), icon: 'sparkles' }); }
    for (const c of visibleCmts()) out.push({ path: 'cam-ket/' + c.id, title: cmtAccess(c) === 'minimal' && c.level !== 'normal' ? c.id : c.title, subtitle: 'Cam kết · ' + c.id, icon: 'flag' });
    for (const r of C.visibleRequests()) out.push({ path: 'hop-yeu-cau/' + r.id, title: r.title, subtitle: 'Yêu cầu · ' + r.id + (r.legacyId ? ' · ' + r.legacyId : ''), icon: 'inbox' });
    return out;
  }

  window.HRMUpgrade = {
    defaults, views, actions, forms, STATUS, statusLabel, pill,
    bind(c) { C = c; },
    managerOf, reportsOf, person, nameOf, capsOf, DIRECTORY, inHrScope, viaDelegation, delegationsTo, delegationActive,
    pendingCount, inboxItems, inboxTab, focusItems, shiftToday, teamImpact, canTeam, runReminderJob, applyManagerChange, searchRecords, nextCode, cmtAccess, cmtKpis, idpConditions, canDecideIdp,
    onClock() { for (const ch of list(S().managerChanges)) applyManagerChange(ch); },
    notifications() {
      const uid = me().id, soon = list(S().delegations).filter(d => (d.fromId === uid || d.toId === uid) && delegationActive(d) && d.end <= addWorkingDays(clock(), 1));
      return { soon: soon.map(d => `Ủy quyền ${d.id} hết hạn sau ngày ${fmt(d.end)}`), due: visibleCmts().filter(c => (c.ownerId === uid || c.forwardedTo === uid) && c.status === 'tracking' && c.currentDue && diffDays(clock(), c.currentDue) <= 7).map(c => (c.level === 'salary' && !has('cb') ? 'Có cập nhật cam kết thuộc nhóm Lương & đãi ngộ' : c.title) + ' · ' + dueText(c.currentDue)) };
    }
  };
})();
