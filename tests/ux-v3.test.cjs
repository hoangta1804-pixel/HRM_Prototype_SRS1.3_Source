'use strict';

// Giao diện v3 (docs/ux-v3-audit.md): Tổng quan hai phạm vi, quy tắc đếm chung, khung mới, lịch, công việc, đọc lại trạng thái.
// Chạy trên mã đã build với bộ điều phối sự kiện thật; DOM giả chỉ cung cấp bề mặt trình duyệt.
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
    structuredClone, URLSearchParams, Date, Intl, URL, Blob, crypto: webcrypto,
    setTimeout() { return 1; }, clearTimeout() {},
    FormData: class { constructor(form) { this.values = form.values; } get(key) { return this.values[key] ?? null; } },
    addEventListener() {}, scrollTo() {}
  });
  context.window = context;
  for (const file of ['ops.js', 'talent.js', 'governance.js', 'core.js', 'traceability.js', 'payroll-engine.js', 'payroll-internal.js', 'ux.js', 'payroll-period-data.js', 'payroll-v12.js', 'attendance-scope.js', 'upgrade.js', 'app.js']) {
    vm.runInContext(require('../scripts/inline-sources.cjs').script(file), context, { filename: file });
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
  function key(k) { for (const fn of listeners.keydown || []) fn({ key: k, preventDefault() {}, ctrlKey: false, metaKey: false, shiftKey: false }); }
  function change(name, value) { for (const fn of listeners.change || []) fn({ target: { dataset: { change: name }, value } }); }
  function go(hash) { context.location.hash = hash; C.render(); return nodes.get('app').innerHTML; }
  return { C, ctx: context, nodes, listeners, errors, click, form, key, change, go, role(v) { C.state.currentRole = v; } };
}

const src = require('../scripts/inline-sources.cjs');
const mainOf = html => html.split('<main')[1].split('</main>')[0];
const toasts = app => app.nodes.get('toast-root').children.map(t => t.innerHTML).join(' | ');
const stripLabels = html => [...html.split('class="v3-strip')[1].split('class="v3-dash-grid"')[0].matchAll(/class="v3-stat-label">([^<]+)</g)].map(m => m[1]);
const U = app => app.ctx.HRMUpgrade;

test('V3-DASH-01: Nhân viên — Chào, ngày làm việc theo đồng hồ mẫu, Tạo yêu cầu đúng vai trò; dải Ca | Phép | Đơn tôi gửi | Việc đến hạn, ô ca rộng nhất có nút chính theo bản ghi công', () => {
  const app = boot(); app.role('employee');
  const html = mainOf(app.go('#/tong-quan'));
  assert.match(html, /<h1>Chào Minh Anh<\/h1>/);
  assert.match(html, /Thứ Năm, 03\/12\/2026/);
  assert.match(html, /Phạm vi: Của tôi/);
  assert.doesNotMatch(html, /class="v3-seg"/, 'một phạm vi thì không có bộ chọn');
  assert.deepEqual(stripLabels(html), ['Ca hôm nay', 'Phép còn lại', 'Đơn tôi gửi đang chờ', 'Việc đến hạn']);
  assert.match(html, /class="v3-stat v3-stat-shift"[\s\S]*08:30–17:30[\s\S]*Đã vào ca lúc 08:27[\s\S]*class="btn btn-primary" data-action="ops-checkout"/);
  const menu = html.split('upg-more-menu')[1].split('</details>')[0];
  assert.deepEqual([...menu.matchAll(/>([^<>]+)<\/button>/g)].map(m => m[1]), ['Đơn nghỉ phép', 'Đổi ca', 'Điều chỉnh chấm công', 'Cập nhật hồ sơ']);
  assert.match(src.styles().find(s => s.name === 'v3.css').code, /\.v3-strip-4\{grid-template-columns:1\.6fr 1fr 1fr 1fr\}/);
});

test('V3-DASH-02: Cần làm trước tối đa 5 dòng, quá hạn → hôm nay → hạn gần → chưa có hạn, không lặp tên, mở đúng chi tiết; liên kết Cần tôi xử lý (n) và Công việc của tôi (m)', () => {
  const app = boot(); app.role('employee');
  const items = U(app).focusItems();
  const rank = x => !x.due ? 3 : x.due < '2026-12-03' ? 0 : x.due === '2026-12-03' ? 1 : 2;
  for (let i = 1; i < items.length; i++) assert.ok(rank(items[i - 1]) <= rank(items[i]), 'thứ tự hạn');
  assert.equal(new Set(items.map(x => x.title)).size, items.length, 'không lặp tên');
  assert.equal(new Set(items.map(x => x.obj)).size, items.length, 'mỗi đối tượng một dòng');
  const html = mainOf(app.go('#/tong-quan')), focus = html.split('Cần làm trước')[1].split('</section>')[0];
  const rows = [...focus.matchAll(/class="v3-focus-row"/g)];
  assert.ok(rows.length >= 3 && rows.length <= 5, 'tối đa 5 dòng');
  assert.match(focus, /<li class="v3-focus-row"><span class="v3-focus-main"><button type="button" class="text-link upg-strong upg-object-link" data-action="ops-task-detail" data-id="TK005">Cập nhật mẫu hướng dẫn check-in<\/button>/, 'việc quá hạn đứng đầu');
  assert.match(focus, /upg-due is-over/);
  const n = U(app).inboxTab('pending').length;
  assert.match(focus, new RegExp('href="#/hop-yeu-cau\\?tab=pending">Cần tôi xử lý \\(' + n + '\\)'));
  assert.match(focus, /href="#\/cong-viec">Công việc của tôi \(\d+\)/);
  app.click('ops-task-detail', { id: 'TK005' });
  assert.match(app.nodes.get('modal-root').innerHTML, /Cập nhật mẫu hướng dẫn check-in/);
});

test('V3-DASH-03: Quản lý — mặc định Nhóm của tôi; dải Đang làm việc | Nghỉ hôm nay | Chờ tôi duyệt | Việc quá hạn có mốc thời gian; Đơn chờ duyệt có Xem đơn; vắng mặt chỉ tên; việc sắp trễ có người phụ trách; không có biểu đồ', () => {
  const app = boot(); app.role('manager');
  const html = mainOf(app.go('#/tong-quan'));
  assert.match(html, /data-scope="nhom"/);
  assert.match(html, /<h1>Nhóm Sản phẩm<\/h1>/);
  assert.match(html, /Phạm vi: Nhóm Sản phẩm · 2 người báo cáo trực tiếp/);
  assert.match(html, /class="v3-seg-item active" href="#\/tong-quan\?tab=nhom" aria-current="page">Nhóm của tôi/);
  assert.deepEqual(stripLabels(html), ['Đang làm việc', 'Nghỉ hôm nay', 'Chờ tôi duyệt', 'Việc quá hạn']);
  for (const cell of html.split('class="v3-strip')[1].split('v3-dash-grid')[0].split('class="v3-stat ').slice(1)) assert.match(cell, /Tính đến 03\/12\/2026|Mọi thời điểm/, 'mỗi ô có mốc thời gian');
  assert.match(html, /data-action="upg-task-overdue"/);
  const reqs = html.split('Đơn chờ duyệt')[1].split('</section>')[0];
  assert.match(reqs, /<th>Người gửi<\/th><th>Loại<\/th><th>Thời gian áp dụng<\/th><th>Trạng thái<\/th>/);
  assert.match(reqs, />Xem đơn<\/button>/); assert.match(reqs, /10\/12\/2026–11\/12\/2026 · 2 ngày/);
  assert.match(html, /Lịch vắng mặt[\s\S]*Nguyễn Minh Anh · chờ duyệt/);
  assert.doesNotMatch(html, /Việc cá nhân/, 'không lộ lý do nghỉ');
  assert.match(html, /Việc sắp trễ[\s\S]*Phụ trách: Nguyễn Minh Anh/);
  assert.doesNotMatch(html, /<svg[^>]*class="(chart|spark)|<canvas|xu hướng/i, 'không vẽ xu hướng giả');
  assert.doesNotMatch(html, /lương|Lương/, 'không thêm quyền xem lương');
});

test('V3-DASH-04: Ô Ca hôm nay theo bản ghi công — Vào ca → Ra ca → Đã ra ca; thiếu dữ liệu hiện “—” kèm lý do, không có nút giả; đồng hồ khác ngày mẫu thì không có nút', () => {
  const app = boot(); app.role('employee');
  Object.assign(app.C.state.attendance, { inTime: null, outTime: null, events: [] });
  let html = mainOf(app.go('#/tong-quan'));
  assert.match(html, /Ca Hành chính · Chưa vào ca[\s\S]*data-action="ops-checkin"/);
  app.click('ops-checkin'); html = mainOf(app.go('#/tong-quan'));
  assert.match(html, /Đã vào ca lúc 08:30/); assert.match(html, /class="btn btn-primary" data-action="ops-checkout"/);
  app.click('ops-checkout'); html = mainOf(app.go('#/tong-quan'));
  assert.match(html, /Ca hôm nay<\/span><strong class="v3-stat-value">08:30–17:30<\/strong><small>Ca Hành chính · Đã ra ca 17:30/);
  assert.doesNotMatch(html, /data-action="ops-check(in|out)"/);
  app.C.state.upg.clock = '2026-12-04'; html = mainOf(app.go('#/tong-quan'));
  assert.match(html, /Chấm công mẫu chỉ có cho ngày 03\/12\/2026/); assert.doesNotMatch(html, /data-action="ops-check(in|out)"/);
  app.C.state.upg.clock = '2026-12-03';
  // v1.2.1 P0 (HOT-03): ô Ca hôm nay đọc cùng lớp dữ liệu với trang Hôm nay — công của chính tài khoản, không có nút chấm công.
  const expect = { manager: /Ca hôm nay<\/span><strong class="v3-stat-value">08:30–17:30<\/strong><small>Ca Hành chính · Chưa ghi nhận công/, hr: /Ca hôm nay<\/span><strong class="v3-stat-value">09:00–18:00<\/strong><small>Ca Hành chính linh hoạt · Đã vào ca lúc 09:12/, cb: /Ca hôm nay<\/span><strong class="v3-stat-value">Chưa có lịch<\/strong><small>Bạn chưa có lịch làm việc hôm nay/, dpo: /Bạn chưa có lịch làm việc hôm nay/, security: /Bạn chưa có lịch làm việc hôm nay/, executive: /Ca hôm nay<\/span><strong class="v3-stat-value">—<\/strong><small>Tài khoản chưa liên kết hồ sơ nhân sự/ };
  for (const r of Object.keys(expect)) {
    app.role(r); html = mainOf(app.go('#/tong-quan?tab=toi'));
    assert.match(html, expect[r], r);
    assert.doesNotMatch(html, /data-action="ops-check(in|out)"|Phép còn lại|08:27/, r);
  }
});

test('V3-DASH-05: Phạm vi hiện rõ; liên kết “Nhóm của tôi” của người không có quyền → thông báo và “Của tôi”; quản lý chọn lại “Của tôi”', () => {
  const app = boot(); app.role('employee');
  let html = mainOf(app.go('#/tong-quan?tab=nhom'));
  assert.match(html, /Tài khoản này không quản lý nhóm nào nên không xem được phạm vi “Nhóm của tôi”. Đang hiển thị “Của tôi”./);
  assert.match(html, /data-scope="toi"/); assert.doesNotMatch(html, /Đơn chờ duyệt|Lịch vắng mặt/);
  for (const r of ['hr', 'cb', 'dpo', 'security']) { app.role(r); assert.doesNotMatch(mainOf(app.go('#/tong-quan')), /class="v3-seg"|data-scope="nhom"/, r); }
  app.role('manager'); html = mainOf(app.go('#/tong-quan?tab=toi'));
  assert.match(html, /<h1>Chào Anh Thư<\/h1>/); assert.match(html, /class="v3-seg-item active" href="#\/tong-quan\?tab=toi"/);
  app.role('executive'); assert.match(mainOf(app.go('#/tong-quan')), /<h1>Nhóm Điều hành<\/h1>/);
});

test('V3-COUNT-01: một quy tắc đếm — menu, chuông, dải chỉ số, Hộp yêu cầu và Tổng quan cùng số; cam kết và việc nhắc hạn của nó chỉ là một dòng, giữ hạn sớm nhất', () => {
  const app = boot();
  app.role('manager'); app.C.state.upg.clock = '2026-12-20'; app.click('upg-run-job'); app.C.state.upg.clock = '2026-12-03';
  for (const r of ['employee', 'manager', 'hr', 'cb', 'dpo', 'security', 'executive']) {
    app.role(r);
    const pend = U(app).inboxTab('pending'), n = pend.length, html = app.go('#/tong-quan');
    assert.equal(new Set(pend.map(i => i.obj)).size, n, r + ': mỗi đối tượng một dòng');
    assert.equal(U(app).pendingCount(), n, r);
    if (n) assert.match(html, new RegExp('<span class="nav-count" aria-label="' + n + ' việc chờ xử lý">' + n + '</span>'), r + ': menu');
    if (html.includes('data-scope="nhom"')) assert.match(html, new RegExp('Chờ tôi duyệt</span><strong class="v3-stat-value">' + n + '</strong>'), r + ': dải chỉ số');
    const inbox = mainOf(app.go('#/hop-yeu-cau?tab=pending'));
    assert.match(inbox, new RegExp('data-tab="pending">Cần tôi xử lý<span class="upg-count">' + n + '</span>'), r + ': thẻ Hộp yêu cầu');
    for (const i of pend.filter(i => i.obj?.startsWith('ck:'))) {
      const raw = U(app).inboxItems().filter(x => x.actionable && x.obj === i.obj && x.due);
      if (raw.length) assert.equal(i.due, raw.map(x => x.due).sort()[0], r + ': giữ hạn sớm nhất');
    }
  }
  app.role('manager'); const html = mainOf(app.go('#/hop-yeu-cau'));
  assert.ok(html.indexOf('Cần tôi xử lý') < html.indexOf('Đơn tôi gửi'), 'Cần tôi xử lý đứng đầu');
});

test('V3-SHELL-01: không còn dải demo riêng; nhãn Bản demo trên thanh trên; menu thu về 64px, lưu theo tài khoản, có chú thích; Ctrl K; đổi tài khoản đặt lại phạm vi công việc', () => {
  const app = boot(); app.role('employee');
  let html = app.go('#/tong-quan');
  assert.doesNotMatch(html, /upg-demo-bar/);
  assert.match(html.split('<header class="topbar">')[1].split('</header>')[0], /class="v3-demo-chip"[\s\S]*Bản demo/);
  assert.match(html, /<kbd>Ctrl K<\/kbd>/); assert.match(html, /aria-keyshortcuts="Control\+K"/);
  assert.match(html, /<div class="app-shell ">/); assert.match(html, /aria-label="Thu gọn menu"/);
  app.click('app-sidebar-toggle'); html = app.go('#/tong-quan');
  assert.match(html, /<div class="app-shell is-collapsed">/); assert.match(html, /aria-label="Mở rộng menu"/);
  assert.doesNotMatch(html.split('upg-portals')[0], /<details class="ux-nav-group"/, 'nhóm trải phẳng khi thu gọn');
  assert.match(html, /data-route="approvals" title="Hộp yêu cầu" data-tip="Hộp yêu cầu"/);
  app.change('app-role', 'manager'); assert.match(app.go('#/tong-quan'), /<div class="app-shell ">/, 'lưu theo từng tài khoản');
  app.change('app-role', 'employee'); assert.match(app.go('#/tong-quan'), /<div class="app-shell is-collapsed">/, 'giữ sau khi quay lại/tải lại');
  const css = src.styles().find(s => s.name === 'v3.css').code;
  for (const x of ['grid-template-columns:224px', 'grid-template-columns:64px', '--v3-top:56px', '#1D4ED8', '#F7F9FC', '#172033', '#526175', '#E1E7EF', 'content:attr(data-tip)', '@media(max-width:1023px)', 'tabular-nums']) assert.ok(css.includes(x), x);
  assert.ok(src.indexFile ? fs.readFileSync(src.indexFile, 'utf8').indexOf('data-source="v3.css"') > fs.readFileSync(src.indexFile, 'utf8').indexOf('data-source="upgrade.css"') : true, 'v3.css nạp sau upgrade.css');
  app.C.state.opsUI.taskScope = 'all'; app.change('app-role', 'hr');
  assert.equal(app.C.state.opsUI.taskScope, 'mine');
});

test('V3-CAL-01: lịch Tuần mặc định trên máy tính, có Ngày/Tháng/Danh sách; một lịch mỗi trang (bỏ lưới tuần trùng); ca và giờ bằng chữ; điều hướng tuần', () => {
  const app = boot(); app.role('employee');
  let html = mainOf(app.go('#/lich-lam-viec'));
  assert.equal((html.match(/class="v3-week-day/g) || []).length, 7);
  assert.doesNotMatch(html, /class="ops-week"|class="week-grid"/, 'không còn lưới tuần trùng');
  assert.equal((html.match(/class="card v3-card v3-calendar"/g) || []).length, 1);
  assert.match(html, /Tuần 30\/11\/2026 – 06\/12\/2026/);
  assert.match(html, /Ca Hành chính · 08:30–17:30/); assert.match(html, /aria-label="Ngày 03\/12\/2026, hôm nay"/);
  assert.match(html, /class="v3-seg-item active" href="#\/lich-lam-viec\?v=tuan"/);
  for (const [v, re] of [['ngay', /Thứ Năm, 03\/12\/2026 · hôm nay/], ['thang', /Tháng 12\/2026/], ['ds', /class="v3-cal-list"/]]) assert.match(mainOf(app.go('#/lich-lam-viec?v=' + v)), re, v);
  app.go('#/lich-lam-viec?v=tuan'); app.click('upg-cal-nav', { step: '7' });
  assert.match(mainOf(app.go('#/lich-lam-viec?v=tuan')), /Tuần 07\/12\/2026 – 13\/12\/2026[\s\S]*Nghỉ · chờ duyệt/);
  app.click('upg-cal-nav', { step: '0' });
  assert.match(mainOf(app.go('#/lich-lam-viec?v=tuan')), /Tuần 30\/11\/2026/);
});

test('V3-TASK-01: Công việc mặc định Việc của tôi; “Tất cả việc tôi được xem” chỉ khi có; thẻ hiện người phụ trách; ô Việc quá hạn mở danh sách lọc Quá hạn', () => {
  const app = boot(); app.role('manager');
  app.go('#/tong-quan'); app.click('upg-task-overdue');
  assert.match(app.ctx.location.hash, /^#?\/cong-viec$/);
  assert.equal(app.C.state.opsUI.taskFilter, 'overdue');
  let html = mainOf(app.go('#/cong-viec'));
  assert.match(html, /<option value="overdue" selected>Quá hạn<\/option>/);
  assert.match(html, /1 công việc phù hợp bộ lọc/);
  assert.match(html, /Cập nhật mẫu hướng dẫn check-in/); assert.doesNotMatch(html, /Hoàn thiện hành trình onboarding/);
  assert.match(html, /Phụ trách: Nguyễn Minh Anh/);
  app.role('employee'); app.C.state.opsUI.taskFilter = 'all'; html = mainOf(app.go('#/cong-viec'));
  assert.doesNotMatch(html, /Tất cả việc tôi được xem|Phụ trách:/, 'nhân viên chỉ có việc của mình');
  app.role('hr'); app.C.state.opsUI.taskScope = 'mine'; html = mainOf(app.go('#/cong-viec'));
  assert.match(html, /<option value="all">Tất cả việc tôi được xem<\/option>/);
  app.form('ops-task-filter', { query: '', status: 'all', scope: 'all' });
  assert.match(mainOf(app.go('#/cong-viec')), /Phụ trách: Nguyễn Minh Anh/);
});

test('V3-STALE-01: phiên khác vừa duyệt đơn → trước khi ghi đọc lại trạng thái, không ghi quyết định thứ hai; nhấn đúp chỉ ghi một lần; từ chối vẫn cần lý do', () => {
  const app = boot(); app.role('manager'); app.go('#/hop-yeu-cau');
  const r = app.C.state.requests.find(x => x.type === 'leave' && x.status === 'pending');
  app.form('core-approval', { id: r.id, decision: 'rejected', reason: '' });
  assert.equal(app.C.state.requests.find(x => x.id === r.id).status, 'pending', 'từ chối thiếu lý do bị chặn');
  app.C.save();
  const KEY = 'peopleos-upg11-v1', stored = JSON.parse(app.ctx.localStorage.getItem(KEY));
  stored.requests.find(x => x.id === r.id).status = 'approved'; stored.requests.find(x => x.id === r.id).decidedBy = 'E002';
  app.ctx.localStorage.setItem(KEY, JSON.stringify(stored));
  const auditBefore = app.C.state.audit.length;
  app.form('core-approval', { id: r.id, decision: 'rejected', reason: 'Trùng lịch dự án' });
  assert.match(toasts(app), new RegExp(r.id + ' · Đơn này vừa được xử lý ở phiên khác \\(đã duyệt\\)'));
  assert.equal(app.C.state.requests.find(x => x.id === r.id).status, 'approved', 'đọc lại trạng thái');
  assert.equal(app.C.state.audit.length, auditBefore, 'không ghi quyết định thứ hai');
  assert.equal(app.C.state.currentRole, 'manager', 'giữ tài khoản của phiên hiện tại');
  const app2 = boot(); app2.role('manager'); app2.go('#/hop-yeu-cau');
  const r2 = app2.C.state.requests.find(x => x.type === 'leave' && x.status === 'pending');
  app2.form('core-approval', { id: r2.id, decision: 'approved', reason: '' });
  const n = app2.C.state.audit.length;
  app2.form('core-approval', { id: r2.id, decision: 'approved', reason: '' });
  assert.equal(app2.C.state.audit.length, n, 'lần gửi thứ hai không ghi thêm');
  assert.equal(app2.C.state.requests.find(x => x.id === r2.id).status, 'approved');
});
