'use strict';

// Bản vá UI/UX v2.1 (docs/ux-v2.1-audit.md): kiểm tra trên mã đã build và bộ điều phối sự kiện thật.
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

const ROLES = ['employee', 'manager', 'hr', 'cb', 'dpo', 'security', 'executive'];
const src = require('../scripts/inline-sources.cjs');
const routeIds = C => Object.keys(C.routeInfo).filter(id => C.pathOf(id) !== id && id !== 'coverage');
const sidebarOf = html => html.split('<aside')[1].split('</aside>')[0];
const productNav = html => sidebarOf(html).split('upg-portals')[0];
const mainOf = html => html.split('<main')[1].split('</main>')[0];
function resolver(C) {
  const byPath = Object.fromEntries(routeIds(C).map(id => [C.pathOf(id), id]));
  return p => {
    p = String(p).replace(/&amp;/g, '&').replace(/^#?\/?/, '');
    if (byPath[p]) return byPath[p];
    const [path, q = ''] = p.split('?');
    if (path === 'lich-lam-viec') { const b = new URLSearchParams(q).get('bang'); return b === 'hom-nay' ? 'attendance' : b === 'nghi-phep' ? 'leave' : 'shifts'; }
    return byPath[path] || (C.routeInfo[path] ? path : null);
  };
}
function* everyPage(app) {
  for (const r of ROLES) { app.role(r); for (const id of routeIds(app.C)) if (app.C.canView(id)) yield [r, id, app.go('#/' + app.C.pathOf(id))]; }
}

test('UXV21-SHELL-01: (cập nhật cho v3) nhãn Bản demo trên thanh trên; công cụ demo nằm trong menu riêng, đặt lại tách khỏi công cụ khác; Esc đóng menu', () => {
  const app = boot(), html = app.go('#/tong-quan');
  const top = html.split('<header class="topbar">')[1].split('</header>')[0], panel = html.split('<div class="upg-demo-panel')[1].split('<main')[0];
  assert.match(top, /id="upg-demo-toggle"[^>]*aria-expanded="false"[^>]*aria-controls="upg-demo-panel"[^>]*>[\s\S]*<span>Bản demo<\/span>/);
  assert.doesNotMatch(top, /role-switch|demo-clock|app-reset/);
  assert.doesNotMatch(html, /upg-demo-bar/, 'không còn dải demo riêng phía trên');
  assert.match(panel, /hidden>/); assert.match(panel, /<strong>Dữ liệu mẫu<\/strong>/);
  const tools = panel.split('upg-demo-danger')[0], danger = panel.split('upg-demo-danger')[1];
  for (const x of ['id="role-switch"', 'id="demo-clock"', 'upg-run-job']) assert.ok(tools.includes(x), x);
  assert.ok(!tools.includes('app-reset') && danger.includes('data-action="app-reset"'));
  app.click('app-demo-toggle');
  assert.match(app.nodes.get('app').innerHTML, /aria-expanded="true"/);
  assert.doesNotMatch(app.nodes.get('app').innerHTML, /aria-label="Menu bản demo" hidden/);
  app.key('Escape');
  assert.match(app.nodes.get('app').innerHTML, /aria-expanded="false"/);
});
test('UXV21-SHELL-02: đặt lại dữ liệu mẫu luôn qua hộp xác nhận', () => {
  const app = boot(); app.go('#/tong-quan');
  app.C.state.upg.clock = '2026-12-10';
  app.click('app-reset');
  assert.match(app.nodes.get('modal-root').innerHTML, /Xác nhận đặt lại/);
  assert.equal(app.C.state.upg.clock, '2026-12-10');
});

test('UXV21-NAV-01: Cá nhân là một điểm vào; không trùng liên kết menu và thẻ; giữ Nghỉ việc và Ủy quyền theo vai trò', () => {
  const app = boot();
  for (const r of ROLES) {
    app.role(r); const html = app.go('#/ca-nhan/ho-so'), nav = productNav(html);
    assert.equal((nav.match(/data-route="profile"/g) || []).length, 1, r);
    assert.match(nav, /data-route="profile" title="Cá nhân"/);
    for (const x of ['commitments', 'payslip', 'offboarding', 'delegations', 'projects']) assert.doesNotMatch(nav, new RegExp(`data-route="${x}"`), r + ' ' + x);
    const tabs = [...html.matchAll(/class="upg-tab[^"]*" href="#\/([^"]+)"/g)].map(m => m[1]);
    const menu = [...nav.matchAll(/href="#\/([^"]+)" data-route/g)].map(m => m[1]).filter(p => p !== 'ca-nhan/ho-so');
    assert.deepEqual(menu.filter(p => tabs.includes(p)), [], r + ': trùng menu và thẻ');
    assert.ok(tabs.includes('ca-nhan/nghi-viec'), r + ': Nghỉ việc');
    assert.equal(tabs.includes('ca-nhan/uy-quyen'), ['manager', 'hr', 'security', 'executive'].includes(r), r + ': Ủy quyền');
  }
  app.role('employee');
  assert.ok(app.go('#/cong-viec').includes('href="#/cong-viec/du-an"'), 'Dự án còn ở thẻ của Công việc');
});

test('UXV21-NAV-02: chỉ nhóm menu đang dùng mở sẵn; lựa chọn mở/thu gọn giữ theo từng tài khoản', () => {
  const app = boot();
  app.role('manager');
  assert.doesNotMatch(app.go('#/tong-quan'), /data-nav-group="[a-z]+" open/);
  assert.match(app.go('#/muc-tieu'), /data-nav-group="grow" open/);
  assert.doesNotMatch(app.go('#/muc-tieu'), /data-nav-group="work" open/);
  app.go('#/tong-quan');
  const sum = { parentElement: { dataset: { navGroup: 'grow' }, open: false } };
  sum.closest = sel => sel.includes('summary') ? sum : null;
  for (const fn of app.listeners.click) fn({ target: sum, preventDefault() {} });
  assert.match(app.go('#/tong-quan'), /data-nav-group="grow" open/);
  app.role('employee');
  assert.doesNotMatch(app.go('#/tong-quan'), /data-nav-group="grow" open/);
});

test('UXV21-PRUNE-01: không còn nút hoặc liên kết trong trang dẫn tới màn người dùng không được mở (mọi vai trò × mọi màn)', () => {
  const app = boot(), resolve = resolver(app.C);
  for (const [r, id, html] of everyPage(app)) {
    for (const m of html.matchAll(/data-route="([^"]+)"/g)) assert.ok(!app.C.routeInfo[m[1]] || app.C.canView(m[1]), `${r} ${id}: ${m[1]}`);
    for (const m of html.matchAll(/(?:data-path="|href="#\/)([^"]+)"/g)) { const t = resolve(m[1]); assert.ok(!t || app.C.canView(t), `${r} ${id}: ${m[1]}`); }
  }
  assert.deepEqual(app.errors, []);
});

test('UXV21-PRUNE-02: Điều hành ở Tính lương không thấy lối tắt hồ sơ/chính sách lương và được giải thích bước tiếp; C&B vẫn thấy', () => {
  const app = boot();
  app.role('executive'); let html = mainOf(app.go('#/tinh-luong'));
  assert.doesNotMatch(html, /Xem hồ sơ lương|Xem chính sách|data-route="salary-profiles"|data-route="payroll-policy"/);
  assert.match(html, /việc duyệt sẽ xuất hiện trong Hộp yêu cầu của bạn/);
  assert.doesNotMatch(html, /Bạn có thể xem hồ sơ và chính sách/);
  app.role('cb'); html = mainOf(app.go('#/tinh-luong'));
  assert.match(html, /Xem hồ sơ lương/);
});

test('UXV21-LABEL-01: không còn nút "Mở" / "Mở việc" chung chung; Tổng quan dùng tên đối tượng làm liên kết và mở đúng bản ghi', () => {
  const app = boot();
  for (const [r, id, html] of everyPage(app)) for (const m of html.matchAll(/<button[^>]*>((?:(?!<\/button>)[\s\S])*)<\/button>/g)) assert.doesNotMatch(m[1].replace(/<[^>]+>/g, '').trim(), /^Mở( việc)?$/, `${r} ${id}`);
  app.role('employee'); const html = app.go('#/tong-quan');
  assert.match(html, /Cần tôi xử lý \(\d+\)/); assert.match(html, /Công việc của tôi \(\d+\)/);
  assert.match(html, /class="text-link upg-strong upg-object-link" data-action="ops-task-detail" data-id="TK\d+"/);
  assert.match(html, /upg-due is-(over|today)/);
  app.go('#/tong-quan'); app.click('app-guide');
  assert.match(app.nodes.get('modal-root').innerHTML, /Xem lịch làm việc/);
});

test('UXV21-INBOX-01: Hộp yêu cầu không mời tạo đơn sai vai trò; nhóm Tạo yêu cầu chỉ ở thẻ Tôi gửi; ba thẻ có số đếm', () => {
  const app = boot();
  app.role('manager');
  for (const hash of ['#/hop-yeu-cau', '#/hop-yeu-cau?tab=mine']) { const html = mainOf(app.go(hash)); assert.doesNotMatch(html, /ops-leave-new/, hash); }
  const html = mainOf(app.go('#/hop-yeu-cau'));
  assert.equal((html.match(/data-action="upg-inbox-tab"[^>]*>[^<]+<span class="upg-count">\d+<\/span>/g) || []).length, 3);
  app.role('employee');
  assert.doesNotMatch(mainOf(app.go('#/hop-yeu-cau?tab=pending')), /Tạo yêu cầu/);
  const mine = mainOf(app.go('#/hop-yeu-cau?tab=mine'));
  assert.match(mine, /<span>Tạo yêu cầu<\/span>/); assert.match(mine, /data-action="ops-leave-new"/);
});

test('UXV21-INBOX-02: bộ lọc phụ thu gọn, hiện số bộ lọc đang dùng; ô hạn không xuống dòng', () => {
  const app = boot(); app.role('manager');
  let html = mainOf(app.go('#/hop-yeu-cau'));
  assert.match(html, /<details class="upg-filter-more" >/); assert.doesNotMatch(html, /đang dùng/);
  assert.match(html, /class="upg-nowrap"/);
  assert.match(html.split('upg-filter-more')[0], /name="q"/, 'từ khóa luôn hiện');
  Object.assign(app.C.state.upg.ui, { inboxFrom: '2026-01-01', inboxTo: '2026-12-31' });
  html = mainOf(app.go('#/hop-yeu-cau'));
  assert.match(html, /Bộ lọc khác · 2 đang dùng/); assert.match(html, /Xóa bộ lọc/);
});

test('UXV21-SCOPE-01: người xử lý mở nghỉ, bảng giờ thấy rõ đang xem dữ liệu của ai; Hôm nay không có dải phạm vi (v1.2.1); nhân viên không có dải', () => {
  const app = boot();
  for (const r of ROLES) for (const hash of ['#/lich-lam-viec?bang=hom-nay', '#/lich-lam-viec?bang=nghi-phep', '#/cong-viec/ghi-thoi-gian']) {
    app.role(r); const html = app.go(hash), has = /Đang xem: Nguyễn Minh Anh \(E001\)/.test(html);
    // v1.2.1 P0: Hôm nay chỉ hiện công của chính tài khoản → không vai trò nào thấy dải “Đang xem”; Nghỉ phép, Ghi thời gian giữ nguyên.
    assert.equal(has, !hash.includes('hom-nay') && ['manager', 'hr', 'cb', 'executive'].includes(r), r + ' ' + hash);
  }
});

test('UXV21-PROFILE-01: hồ sơ hiện trạng thái và ngày gia nhập một lần; một thao tác chính; giải thích khi chỉ gửi được hỗ trợ', () => {
  const app = boot(); app.role('employee');
  let html = mainOf(app.go('#/ca-nhan/ho-so'));
  assert.equal((html.match(/Đang làm việc/g) || []).length, 1);
  assert.equal((html.match(/Ngày gia nhập/g) || []).length, 1);
  assert.equal((html.match(/data-action="core-profile-edit"/g) || []).length, 1);
  assert.doesNotMatch(html, /profile-cover|avatar large/);
  assert.match(html, /Liên kết liên quan/);
  app.role('hr'); html = mainOf(app.go('#/ca-nhan/ho-so'));
  assert.match(html, /chỉ Nguyễn Minh Anh có hồ sơ mẫu/); assert.doesNotMatch(html, /Mở hỗ trợ/);
  assert.match(html, /btn btn-primary"[^>]*data-route="helpdesk"|data-action="app-go" data-route="helpdesk"/);
});

test('UXV21-IDP-01: IDP giải thích tên đầy đủ, hiện mức dạng 3/5 và đọc đúng "3 trên 5"', () => {
  const app = boot(); app.role('employee');
  const html = mainOf(app.go('#/phat-trien/idp'));
  assert.match(html, /Kế hoạch phát triển cá nhân \(IDP\)/);
  assert.match(html, /aria-label="Mức hiện tại \d trên 5, mục tiêu \d trên 5"/);
  assert.match(html, /<span class="muted small" aria-hidden="true">Hiện tại \d\/5 · mục tiêu \d\/5<\/span>/);
});

test('UXV21-PRIV-01: đổi tài khoản mẫu bắt xác thực lại trước khi xem phiếu lương', () => {
  const app = boot(); app.role('employee'); app.go('#/ca-nhan/phieu-luong');
  app.C.state.payslip.mfa = true;
  app.C.state.payrollInternal ||= {}; Object.assign(app.C.state.payrollInternal, { slipAccess: 'E001|R1', slipRunId: 'R1', showExternalSlip: true });
  app.change('app-role', 'manager'); app.change('app-role', 'employee');
  assert.equal(app.C.state.payslip.mfa, false);
  assert.equal(app.C.state.payrollInternal.slipAccess, null);
  assert.equal(app.C.state.payrollInternal.showExternalSlip, false);
});

test('UXV21-PRIV-02: URL trong mọi màn chỉ mang mã bản ghi và tham số được phép (bang, tab, v) — không mang lương, điểm, lý do', () => {
  const app = boot();
  for (const [r, id, html] of everyPage(app)) for (const m of html.matchAll(/(?:data-path="|href="#\/)([^"]+)"/g)) {
    const q = m[1].replace(/&amp;/g, '&').split('?')[1]; if (!q) continue;
    for (const k of new URLSearchParams(q).keys()) assert.ok(['bang', 'tab', 'v'].includes(k), `${r} ${id}: ${m[1]}`);
  }
});

test('UXV21-DPO-01: cổng DPO mở Sổ yêu cầu; thẻ Quyền riêng tư cá nhân mở Yêu cầu của tôi; hai điểm vào khác nhau', () => {
  const app = boot(); app.role('dpo');
  let html = app.go('#/tong-quan');
  assert.match(sidebarOf(html).split('upg-portals')[1], /href="#\/ca-nhan\/quyen-rieng-tu\?tab=register"/);
  html = app.go('#/ca-nhan/quyen-rieng-tu?tab=register');
  assert.equal(app.C.state.gov.privacyTab, 'register'); assert.match(html, /class="upg-tab[^"]*" href="#\/dpo\/su-co"/);
  html = app.go('#/ca-nhan/quyen-rieng-tu');
  assert.equal(app.C.state.gov.privacyTab, 'mine'); assert.match(html, /class="upg-tab[^"]*" href="#\/ca-nhan\/phieu-luong"/);
  app.click('gov-privacy-tab', { tab: 'register' }); app.C.render();
  assert.equal(app.C.state.gov.privacyTab, 'register', 'nút chuyển trong trang được giữ');
});

test('UXV21-FORM-01: biểu mẫu đang xử lý không nhận lần gửi thứ hai; nhãn trường không gắn "Không bắt buộc" cho ô lọc/ô chọn', () => {
  const app = boot(); app.role('manager'); app.go('#/hop-yeu-cau');
  const busy = { dataset: { form: 'upg-inbox-filter', busy: 'true' }, values: { q: 'IDP', type: 'all', status: 'all' }, reportValidity: () => true };
  busy.closest = () => busy;
  for (const fn of app.listeners.submit) fn({ target: busy, preventDefault() {} });
  assert.equal(app.C.state.upg.ui.inboxQ, '');
  app.form('upg-inbox-filter', { q: 'IDP', type: 'all', status: 'all' });
  assert.equal(app.C.state.upg.ui.inboxQ, 'IDP');
  const ux = src.script('ux.js'), shell = src.script('app.js');
  assert.ok(!ux.includes("input.required?'Bắt buộc':'Không bắt buộc'"));
  assert.match(ux, /isFilter=/);
  assert.match(shell, /Chưa gửi được biểu mẫu\. Dữ liệu bạn nhập vẫn được giữ\. Hãy thử lại\./);
  assert.match(shell, /f\.dataset\.busy === 'true'/);
});

test('UXV21-COUNT-01: số màn mở được theo vai trò giữ mốc 28, 33, 38, 34, 31, 33, 38 (không thêm/bớt quyền)', () => {
  const app = boot(), ids = routeIds(app.C);
  assert.equal(ids.length, 48);
  assert.deepEqual(ROLES.map(r => { app.role(r); return ids.filter(id => app.C.canView(id)).length; }).join(','), '28,33,38,34,31,33,38');
});

test('UXV21-CAL-01: lịch tháng có chú giải và nhãn thứ/ngày cho dạng danh sách trên điện thoại; ngày vẫn đọc được bằng trình đọc màn hình', () => {
  const app = boot(); app.role('employee');
  const html = mainOf(app.go('#/lich-lam-viec?v=thang'));
  assert.match(html, /class="upg-cal-legend"/);
  for (const x of ['Hôm nay', 'Cuối tuần', 'Nghỉ · chờ duyệt', 'Nghỉ · đã duyệt']) assert.ok(html.includes(`</i>${x}</li>`), x);
  assert.match(html, /<span class="upg-cal-wd" aria-hidden="true">T5 · 03\/12\/2026<\/span>/);
  assert.match(html, /aria-label="Ngày 03\/12\/2026, hôm nay/);
  assert.match(src.styles().find(s => s.name === 'upgrade.css').code, /\.upg-cal-wd\{display:inline/);
});

test('UXV21-INBOX-03: IDP và cam kết mở trong ngăn bên cạnh danh sách với nút quyết định, dòng "Đang xem" và liên kết trang đầy đủ', () => {
  const app = boot(); app.role('manager');
  const html = mainOf(app.go('#/hop-yeu-cau'));
  const m = html.match(/data-action="upg-inbox-peek" data-kind="idp" data-id="([^"]+)"(?: data-no="(\d+)")?/);
  assert.ok(m, 'hàng IDP mở ngăn bên');
  app.click('upg-inbox-peek', { kind: 'idp', id: m[1], no: m[2] || '' });
  const drawer = app.nodes.get('modal-root').innerHTML;
  assert.match(drawer, /Đang xem: Kế hoạch của/);
  assert.match(drawer, /Kế hoạch phát triển cá nhân \(IDP\)/);
  assert.match(drawer, /Mở trang đầy đủ/);
  app.role('employee');
  const mine = mainOf(app.go('#/hop-yeu-cau'));
  const c = mine.match(/data-action="upg-inbox-peek" data-kind="cmt" data-id="([^"]+)"/);
  assert.ok(c, 'hàng cam kết mở ngăn bên');
  app.click('upg-inbox-peek', { kind: 'cmt', id: c[1] });
  assert.match(app.nodes.get('modal-root').innerHTML, /data-action="upg-cmt-confirm"/);
});

test('UXV21-HC-01: Cam kết (Nhân sự) có bộ lọc theo hạn, trạng thái và từ khóa; chỉ lọc hiển thị', () => {
  const app = boot(); app.role('hr');
  let html = mainOf(app.go('#/nhan-su/cam-ket'));
  assert.match(html, /data-form="upg-hc-filter"/);
  const total = Number(html.match(/(\d+)\/(\d+) cam kết/)[2]), before = app.C.state.commitments.length;
  app.form('upg-hc-filter', { q: 'zzz-khong-co', due: 'all', status: 'all' });
  html = mainOf(app.go('#/nhan-su/cam-ket'));
  assert.match(html, new RegExp(`0/${total} cam kết · 1 bộ lọc đang dùng`));
  app.click('upg-hc-clear');
  assert.match(mainOf(app.go('#/nhan-su/cam-ket')), new RegExp(`${total}/${total} cam kết`));
  assert.equal(app.C.state.commitments.length, before);
});

test('UXV21-SUCC-01: Kế nhiệm có bảng thay thế cho ma trận 9 ô', () => {
  const app = boot(); app.role('executive');
  const html = mainOf(app.go('#/bao-cao/ke-nhiem'));
  assert.match(html, /class="nine-box" aria-hidden="true"/);
  assert.match(html, /Xem ma trận dạng bảng/);
  const table = html.split('upg-ninebox-table')[1];
  assert.equal((table.match(/<tr><td>/g) || []).length, 9);
  assert.match(table, /<td>Nhân tài chủ chốt<\/td><td>Cao<\/td><td>Cao<\/td><td>Nguyễn Minh Anh<\/td>/);
});

test('UXV21-LEAVE-01: lý do không gửi được đơn nghỉ hiện ngay cạnh trường ngày; quy tắc giữ nguyên', () => {
  const app = boot(); app.role('employee'); app.go('#/lich-lam-viec?bang=nghi-phep');
  const before = app.C.state.leaves.length;
  for (const [values, field, msg] of [
    [{ start: '2026-12-01', end: '2026-12-02', type: 'annual' }, 'start', 'Ngày bắt đầu phải từ hôm nay trở đi.'],
    [{ start: '2026-12-10', end: '2026-12-08', type: 'annual' }, 'end', 'Ngày kết thúc phải bằng hoặc sau ngày bắt đầu.']]) {
    const marks = [], f = { dataset: { form: 'ops-leave' }, values, reportValidity: () => true };
    f.closest = () => f; f.querySelector = sel => ({ setCustomValidity: m => marks.push([sel, m]) });
    for (const fn of app.listeners.submit) fn({ target: f, preventDefault() {} });
    assert.deepEqual(marks, [[`[name="${field}"]`, msg]]);
  }
  assert.equal(app.C.state.leaves.length, before, 'không tạo đơn khi lỗi');
});

test('UXV21-P3-01: một nút chính mỗi trang — Cơ hội nghề nghiệp và trạng thái trống của Phân quyền dùng nút phụ', () => {
  const app = boot(); app.role('employee');
  assert.doesNotMatch(mainOf(app.go('#/phat-trien/nghe-nghiep')), /btn btn-primary"[^>]*data-action="talent-career-apply"/);
  assert.match(src.script('governance.js'), /b\(C,'Tạo đề xuất đầu tiên','gov-access-new',\{\},'secondary'\)/);
});
