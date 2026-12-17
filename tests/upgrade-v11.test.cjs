'use strict';

// Kiểm thử chấp nhận SRS-POS-UPG 1.1 (mục 11). Chạy toàn bộ script thật trong dist/index.html.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');
const inline = require('../scripts/inline-sources.cjs');

function boot(hash = '#/tong-quan') {
  const nodes = new Map(), listeners = {}, errors = [], storage = new Map(), downloads = [];
  const node = () => ({ innerHTML: '', style: {}, children: [], dataset: {}, isConnected: true, classList: { add() {} }, append(c) { this.children.push(c); }, setAttribute() {}, focus() {}, click() {}, remove() {}, querySelector() { return null; }, querySelectorAll() { return []; } });
  const document = { title: '', body: node(), activeElement: null, getElementById(id) { if (!nodes.has(id)) nodes.set(id, node()); return nodes.get(id); }, createElement: node, querySelector() { return null; }, addEventListener(t, f) { (listeners[t] ||= []).push(f); } };
  const ctx = vm.createContext({
    document, location: { hash }, localStorage: { getItem: k => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v) },
    console: { log() {}, warn() {}, error: (...a) => errors.push(a.map(String).join(' ')) },
    structuredClone, Date, Intl, URL, URLSearchParams, Blob, crypto: webcrypto, setTimeout() { return 1; }, clearTimeout() {},
    FormData: class { constructor(f) { this.values = f.values; } get(k) { return this.values[k] ?? null; } }, addEventListener() {}, scrollTo() {}
  });
  ctx.window = ctx;
  for (const { name, code } of inline.scripts()) vm.runInContext(code, ctx, { filename: name });
  const C = ctx.HRM, U = ctx.HRMUpgrade;
  C.download = (name, text) => downloads.push({ name, text });
  const dispatch = (type, el) => { el.closest = () => el; for (const fn of listeners[type] || []) fn({ target: el, preventDefault() {} }); assert.deepEqual(errors, [], 'No swallowed exception'); };
  const toasts = () => nodes.get('toast-root').children.map(t => t.innerHTML);
  return {
    C, U, ctx, nodes, downloads, errors, toasts,
    lastToast: () => toasts().at(-1) || '',
    as(role) { C.state.currentRole = role; return this; },
    click(action, data = {}) { dispatch('click', { dataset: { action, ...data }, disabled: false }); },
    form(name, values) { dispatch('submit', { dataset: { form: name }, values, reportValidity: () => true }); },
    change(name, value) { const el = { dataset: { change: name }, value }; el.closest = () => null; for (const fn of listeners.change || []) fn({ target: el }); },
    go(path) { ctx.location.hash = '#/' + path; C.render(); return nodes.get('app').innerHTML; },
    plan: id => C.state.idps.find(p => p.id === id),
    cmt: id => C.state.commitments.find(c => c.id === id)
  };
}
const legacy = (a, old) => a.C.state.requests.find(r => r.legacyId === old);

test('TC-UPG mã yêu cầu: mọi yêu cầu dùng RQ-YYYY-NNNNN và giữ mã cũ làm bí danh tìm kiếm', () => {
  const a = boot();
  for (const r of a.C.state.requests) assert.match(r.id, /^RQ-2026-\d{5}$/);
  assert.equal(legacy(a, 'RQ-LV001').id, 'RQ-2026-00001');
  a.as('manager');
  assert.ok(a.U.searchRecords().some(x => x.path === 'hop-yeu-cau/RQ-2026-00001' && x.subtitle.includes('RQ-LV001')));
});

test('TC-UPG gửi đơn: thông báo có mã yêu cầu và liên kết Xem; ghi chú phép năm không bắt buộc', () => {
  const a = boot().as('employee');
  a.form('ops-leave', { type: 'annual', start: '2026-12-21', end: '2026-12-21', reason: '' });
  const created = a.C.state.requests.find(r => r.type === 'leave' && r.legacyId !== 'RQ-LV001');
  assert.match(created.id, /^RQ-2026-\d{5}$/);
  assert.match(a.lastToast(), new RegExp('Mã yêu cầu ' + created.id));
  assert.match(a.lastToast(), new RegExp('data-path="hop-yeu-cau/' + created.id + '"'));
});

test('TC-UPG duyệt đơn: duyệt không cần lý do; từ chối bắt buộc lý do (ERR_REASON_REQUIRED)', () => {
  const a = boot().as('manager'), r = legacy(a, 'RQ-LV001');
  a.form('core-approval', { id: r.id, decision: 'rejected', reason: '' });
  assert.equal(r.status, 'pending');
  assert.match(a.lastToast(), /ERR_REASON_REQUIRED/);
  a.form('core-approval', { id: r.id, decision: 'approved', reason: '' });
  assert.equal(r.status, 'approved');
});

test('TC-UPG đơn nghỉ chỉ do quản lý trực tiếp duyệt; HR Admin không quyết định được', () => {
  const a = boot().as('hr'), r = legacy(a, 'RQ-LV001');
  assert.equal(a.C.actionableRequests().some(x => x.id === r.id), false);
  a.form('core-approval', { id: r.id, decision: 'approved', reason: '' });
  assert.equal(r.status, 'pending');
});

test('TC-UPG tự duyệt bị chặn (SOD-UPG-01)', () => {
  const a = boot().as('employee'), r = legacy(a, 'RQ-LV001');
  a.form('core-approval', { id: r.id, decision: 'approved', reason: '' });
  assert.equal(r.status, 'pending');
  assert.match(a.lastToast(), /ERR_SOD_CONFLICT/);
});

test('TC-UPG HR Admin không có quyền lương; C&B có; Điều hành chỉ có kỳ lương để duyệt', () => {
  const a = boot();
  const payroll = ['payroll-internal', 'salary-profiles', 'payroll-policy', 'payroll'];
  a.as('hr'); for (const r of payroll) assert.equal(a.C.canView(r), false, 'hr ' + r);
  a.as('cb'); for (const r of payroll) assert.equal(a.C.canView(r), true, 'cb ' + r);
  a.as('executive'); assert.equal(a.C.canView('payroll-internal'), true); assert.equal(a.C.canView('salary-profiles'), false);
  a.as('hr');
  assert.match(a.go('tinh-luong/ho-so-luong'), /Bạn không có quyền truy cập trang này/);
  const before = (a.C.state.payrollInternal?.runs || []).length;
  a.click('pay-new');
  assert.match(a.lastToast(), /ERR_FORBIDDEN/);
  assert.equal((a.C.state.payrollInternal?.runs || []).length, before);
});

test('TC-UPG đường dẫn cũ chuyển sang đường dẫn mới; đường dẫn lạ về Tổng quan có thông báo', () => {
  const a = boot().as('employee');
  a.go('leave'); assert.equal(a.ctx.location.hash, '/lich-lam-viec?bang=nghi-phep');
  a.go('idp'); assert.equal(a.ctx.location.hash, '/phat-trien/idp');
  a.go('payroll-internal'); assert.equal(a.ctx.location.hash, '/tinh-luong');
  assert.match(a.nodes.get('app').innerHTML, /Bạn không có quyền truy cập trang này/);
  const html = a.go('khong-ton-tai');
  assert.equal(a.ctx.location.hash, '/tong-quan');
  assert.match(html, /Đường dẫn đã thay đổi/);
});

test('TC-UPG điều hướng: nhân viên không thấy Cổng nghiệp vụ; C&B chỉ thấy cổng được cấp', () => {
  const a = boot().as('employee');
  const side = html => html.split('<aside')[1].split('</aside>')[0];
  assert.doesNotMatch(side(a.go('tong-quan')), /Cổng nghiệp vụ/);
  a.as('cb');
  const cb = side(a.go('tong-quan'));
  assert.match(cb, /Cổng nghiệp vụ/); assert.match(cb, /Tính lương &amp; đãi ngộ/);
  assert.doesNotMatch(cb, /data-route="security"/);
});

test('TC-UPG đổi người dùng mẫu xóa bộ lọc của phiên trước (FR-UPG-011)', () => {
  const a = boot().as('manager');
  a.form('upg-inbox-filter', { type: 'leave', status: 'all', q: 'Minh Anh', from: '', to: '' });
  assert.equal(a.C.state.upg.ui.inboxQ, 'Minh Anh');
  a.change('app-role', 'employee');
  assert.equal(a.C.user().id, 'E001');
  assert.equal(a.C.state.upg.ui.inboxQ, '');
  assert.equal(a.C.state.upg.ui.inboxType, 'all');
});

test('TC-UPG Hộp yêu cầu hợp nhất: 3 tab, bộ đếm gồm đơn, IDP và cam kết', () => {
  const a = boot().as('manager');
  const pending = a.U.inboxTab('pending'), kinds = new Set(pending.map(i => i.typeLabel));
  assert.ok(kinds.has('Đơn nghỉ')); assert.ok(kinds.has('IDP')); assert.ok(kinds.has('Cam kết'));
  assert.equal(a.U.pendingCount(), pending.length);
  assert.equal((a.go('hop-yeu-cau').match(/data-action="upg-inbox-tab"/g) || []).length, 3);
});

test('TC-UPG IDP: gửi duyệt khóa sửa, chủ sở hữu không tự duyệt, quản lý trực tiếp duyệt', () => {
  const a = boot().as('employee');
  const p = a.plan('IDP-E001-2027'), v = p.versions[0];
  assert.equal(a.U.idpConditions(p, v).length, 0);
  a.click('upg-idp-submit', { plan: p.id, no: String(v.no), rev: String(v.rev) });
  assert.equal(v.status, 'pending'); assert.equal(v.approverId, 'E002');
  a.click('upg-idp-activity-delete', { plan: p.id, no: String(v.no), id: v.activities[0].id });
  assert.match(a.lastToast(), /ERR_IDP_LOCKED/);
  a.form('upg-idp-decide', { plan: p.id, no: String(v.no), rev: String(v.rev), decision: 'approve', reason: '' });
  assert.equal(v.status, 'pending'); assert.match(a.lastToast(), /ERR_SOD_CONFLICT/);
  a.as('manager');
  a.form('upg-idp-decide', { plan: p.id, no: String(v.no), rev: String(v.rev), decision: 'approve', reason: '' });
  assert.ok(['approved', 'in_progress'].includes(v.status));
});

test('TC-UPG IDP: trả lại bắt buộc lý do; quyết định trên bản cũ bị từ chối (409)', () => {
  const a = boot().as('manager');
  const p = a.plan('IDP-E007-2027'), v = p.versions.at(-1);
  a.form('upg-idp-decide', { plan: p.id, no: String(v.no), rev: String(v.rev), decision: 'return', reason: '' });
  assert.equal(v.status, 'pending'); assert.match(a.lastToast(), /ERR_REASON_REQUIRED/);
  a.form('upg-idp-decide', { plan: p.id, no: String(v.no), rev: String(v.rev - 1), decision: 'approve', reason: '' });
  assert.equal(v.status, 'pending'); assert.match(a.lastToast(), /409/);
  a.form('upg-idp-decide', { plan: p.id, no: String(v.no), rev: String(v.rev), decision: 'return', reason: 'Bổ sung hoạt động thực hành' });
  assert.equal(v.status, 'returned'); assert.equal(v.returnReason, 'Bổ sung hoạt động thực hành');
});

test('TC-UPG IDP: chỉ có hoạt động Học tập thì không gửi được (ERR_IDP_MISSING_PRACTICE)', () => {
  const a = boot().as('employee');
  const p = a.plan('IDP-E001-2027'), v = p.versions[0];
  v.activities = v.activities.filter(x => x.type === 'learning');
  assert.equal(a.U.idpConditions(p, v)[0].code, 'ERR_IDP_MISSING_PRACTICE');
  a.click('upg-idp-submit', { plan: p.id, no: String(v.no), rev: String(v.rev) });
  assert.equal(v.status, 'draft'); assert.match(a.lastToast(), /ERR_IDP_MISSING_PRACTICE/);
});

test('TC-UPG ủy quyền: duyệt thay có ghi vết; không duyệt kế hoạch của chính mình; hết hạn thì ERR_PERMISSION_EXPIRED', () => {
  const a = boot().as('manager');
  const own = a.plan('IDP-E002-2027'), ov = own.versions.at(-1);
  a.form('upg-idp-decide', { plan: own.id, no: String(ov.no), rev: String(ov.rev), decision: 'approve', reason: '' });
  assert.equal(ov.status, 'pending'); assert.match(a.lastToast(), /ERR_SOD_CONFLICT/);
  const p = a.plan('IDP-E003-2027'), v = p.versions.at(-1);
  a.form('upg-idp-decide', { plan: p.id, no: String(v.no), rev: String(v.rev), decision: 'approve', reason: '' });
  assert.ok(['approved', 'in_progress'].includes(v.status));
  assert.match(JSON.stringify(p.history), /ủy quyền UQ-2026-00001/);
  const b = boot().as('manager');
  b.C.state.upg.clock = '2026-12-08';
  const q = b.plan('IDP-E003-2027');
  assert.equal(b.U.canDecideIdp(q, q.versions.at(-1), 'E002').code, 'ERR_PERMISSION_EXPIRED');
});

test('TC-UPG cam kết lương: chỉ người hưởng và C&B thấy; HR Admin và quản lý không thấy', () => {
  const a = boot(), c = a.cmt('CK-2026-00002');
  assert.equal(c.level, 'salary');
  assert.equal(a.U.cmtAccess(c, 'E001'), 'full');
  assert.equal(a.U.cmtAccess(c, 'E008'), 'full');
  assert.equal(a.U.cmtAccess(c, 'E003'), null);
  assert.equal(a.U.cmtAccess(c, 'E002'), null);
  a.as('hr');
  assert.match(a.go('cam-ket/CK-2026-00002'), /Bạn không có quyền truy cập trang này/);
});

test('TC-UPG chỉ số cam kết Q4/2026: đúng hạn 33,33% trên mẫu số 3, 1 cam kết thiếu người phụ trách', () => {
  const k = boot().as('executive').U.cmtKpis('Q4-2026');
  assert.equal(k.denominator, 3);
  assert.equal(k.rate, '33,33%');
  assert.equal(k.missing, 1);
});

test('TC-UPG job nhắc 07:00 không tạo việc trùng khi chạy lại', () => {
  const a = boot().as('manager');
  a.C.state.upg.clock = '2026-12-05';
  assert.ok(a.U.runReminderJob() > 0);
  assert.equal(a.U.runReminderJob(), 0);
  a.click('upg-run-job');
  assert.match(a.lastToast(), /không tạo trùng/);
});

test('TC-UPG xuất danh sách hồ sơ không chứa dữ liệu lương', () => {
  const a = boot().as('hr');
  a.form('upg-export', { reason: 'Đối chiếu danh sách đơn vị' });
  assert.equal(a.downloads.length, 1);
  assert.doesNotMatch(a.downloads[0].text, /lương|salary|phụ cấp/i);
});

test('TC-UPG mọi màn hình hiển thị không lỗi cho 7 người dùng mẫu', () => {
  const a = boot();
  for (const role of ['employee', 'manager', 'hr', 'cb', 'dpo', 'security', 'executive']) {
    a.as(role);
    for (const id of Object.keys(a.C.routeInfo).filter(r => !r.endsWith('-detail'))) assert.doesNotMatch(a.go(a.C.pathOf(id)), /Không thể mở màn hình/, role + ' ' + id);
  }
  assert.deepEqual(a.errors, []);
});
