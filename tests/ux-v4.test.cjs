'use strict';
// Giao diện v4 (docs/ux-v4-audit.md): lịch theo chính tài khoản, hành động đúng ngày, tháng tiến đúng tháng, tên đơn dd/mm/yyyy, phông và màu.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');
const src = require('../scripts/inline-sources.cjs');
const root = path.join(__dirname, '..');

function boot() {
  const nodes = new Map(), listeners = {}, errors = [], storage = new Map();
  const node = () => ({ innerHTML: '', style: {}, children: [], dataset: {}, isConnected: true, append(c) { this.children.push(c); }, setAttribute() {}, focus() {}, click() {}, remove() {}, querySelector() { return null; }, querySelectorAll() { return []; } });
  const document = { title: '', body: node(), activeElement: null, getElementById(id) { if (!nodes.has(id)) nodes.set(id, node()); return nodes.get(id); }, createElement: node, querySelector() { return null; }, addEventListener(t, fn) { (listeners[t] ||= []).push(fn); } };
  const context = vm.createContext({ document, location: { hash: '#/tong-quan' }, localStorage: { getItem: k => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v) }, console: { log() {}, warn() {}, error: (...a) => errors.push(a.map(String).join(' ')) }, structuredClone, URLSearchParams, Date, Intl, URL, Blob, crypto: webcrypto, setTimeout() { return 1; }, clearTimeout() {}, FormData: class { constructor(f) { this.values = f.values; } get(k) { return this.values[k] ?? null; } }, addEventListener() {}, scrollTo() {} });
  context.window = context;
  for (const { name, code } of src.scripts()) vm.runInContext(code, context, { filename: name });
  const C = context.HRM;
  const click = (action, data = {}) => { const el = { dataset: { action, ...data }, disabled: false }; el.closest = () => el; for (const fn of listeners.click || []) fn({ target: el, preventDefault() {} }); assert.deepEqual(errors, []); };
  const form = (name, values) => { const el = { dataset: { form: name }, values, reportValidity: () => true }; el.closest = () => el; for (const fn of listeners.submit || []) fn({ target: el, preventDefault() {} }); assert.deepEqual(errors, []); };
  const go = hash => { context.location.hash = hash; C.render(); assert.deepEqual(errors, []); return nodes.get('app').innerHTML.split('<main')[1].split('</main>')[0]; };
  const day = date => { click('upg-cal-day', { date }); return nodes.get('modal-root').innerHTML; };
  return { C, ctx: context, nodes, click, form, go, day, role(r) { C.state.currentRole = r; } };
}

test('V4-SCOPE-01: tab Lịch chỉ hiện ca của chính tài khoản; không vai trò nào khác thấy ca, giờ vào hay việc của E001', () => {
  const app = boot();
  for (const r of ['manager', 'hr', 'cb', 'dpo', 'security', 'executive']) for (const v of ['ngay', 'tuan', 'thang', 'ds']) {
    app.role(r); const html = app.go('#/lich-lam-viec?v=' + v);
    assert.doesNotMatch(html, /Của tôi · Minh Anh|08:27|Hoàn thiện hành trình onboarding|ops-shift-request/, r + ' ' + v);
  }
  app.role('hr'); assert.match(app.go('#/lich-lam-viec?v=tuan'), /09:00–18:00[\s\S]*Vào 09:12/);
  app.role('cb'); assert.match(app.go('#/lich-lam-viec'), /Bạn chưa có lịch làm việc/);
});

test('V4-SCOPE-02: DPO và Bảo mật không thấy đơn nghỉ, số dư hay bảng giờ của E001', () => {
  const app = boot();
  for (const r of ['dpo', 'security']) for (const p of ['#/lich-lam-viec?bang=nghi-phep', '#/cong-viec/ghi-thoi-gian']) { app.role(r); assert.doesNotMatch(app.go(p), /Minh Anh|10\/12\/2026|6 ngày|2,5 giờ/, r + ' ' + p); }
});

test('V4-CAL-01: chi tiết ngày chỉ có hành động hợp lệ của đúng ngày đó', () => {
  const app = boot(); app.role('employee'); app.go('#/lich-lam-viec?v=tuan');
  assert.match(app.day('2026-12-04'), /data-run="ops-shift-request" data-date="2026-12-04"[\s\S]*data-run="ops-leave-new"/);
  assert.doesNotMatch(app.day('2026-12-03'), /ops-shift-request/, 'hôm nay chưa nhận đổi ca');
  assert.doesNotMatch(app.day('2026-12-05'), /ops-shift-request|ops-leave-new/, 'cuối tuần không có ca');
  assert.doesNotMatch(app.day('2026-12-10'), /ops-shift-request|ops-leave-new/, 'đã có đơn nghỉ');
  assert.match(app.day('2026-12-02'), /Thiếu giờ ra[\s\S]*ops-correction/);
});

test('V4-CAL-02: tháng tiến đúng một tháng và giữ ngày cuối tháng hợp lệ', () => {
  const app = boot(); app.role('employee'); app.C.state.upg.ui.calDay = '2027-01-31'; const seen = [];
  for (let i = 0; i < 12; i++) { app.click('upg-cal-nav', { step: '1', unit: 'thang' }); seen.push(app.C.state.upg.ui.calDay.slice(0, 7)); }
  assert.equal(new Set(seen).size, 12); assert.equal(seen[0], '2027-02');
});

test('V4-SHIFT-01: đơn đổi ca lưu yyyy-MM-dd, tên đơn dd/mm/yyyy, lịch hiện đang chờ, không nhận đơn thứ hai cùng ngày', () => {
  const app = boot(); app.role('employee'); const send = () => app.form('ops-shift', { date: '2026-12-04', start: '09:00', end: '18:00', reason: 'Việc cá nhân' });
  send(); send(); const rows = app.C.state.requests.filter(r => r.type === 'shift');
  assert.equal(rows.length, 1); assert.equal(rows[0].title, 'Đổi ca ngày 04/12/2026'); assert.equal(rows[0].shift.date, '2026-12-04');
  assert.match(app.go('#/lich-lam-viec?v=tuan'), /Đổi ca · chờ duyệt/);
});

test('V4-DATE-01: đọc và ghi ngày giờ không đảo ngày và tháng', () => {
  const V = boot().ctx.HRMV4;
  assert.equal(V.toIso('04/12/2026'), '2026-12-04'); assert.equal(V.toVi('2026-12-04'), '04/12/2026');
  for (const x of ['31/02/2026', '2026-12-04', '12/31/2026', '']) assert.equal(V.toIso(x), null, x);
  assert.equal(V.toTime('9:00'), '09:00'); assert.equal(V.toTime('24:00'), null);
});

test('V4-REPORT-01: Báo cáo giữ nguyên số liệu tổng hợp và quyền xuất', () => {
  const app = boot(); app.role('hr'); const html = app.go('#/bao-cao');
  for (const x of ['24', '91,7%', '22 / 24 nhân sự', '92%', '83,3% nhân sự', '12 người', '9 người', '7 người', '5 người']) assert.ok(html.includes(x), x);
  assert.doesNotMatch(html, /Jul|Aug|Sep|Oct|Nov|Dec/); assert.match(html, /talent-analytics-export/);
});

test('V4-STYLE-01: v4.css nạp sau cùng, dùng phông trong dự án và bộ màu đã chọn', () => {
  const names = src.styles().map(s => s.name), css = src.styles().find(s => s.name === 'v4.css').code;
  assert.equal(names.at(-1), 'v4.css'); assert.doesNotMatch(css, /https?:\/\/(?!www\.w3\.org)/);
  for (const f of css.match(/fonts\/[\w-]+\.woff2/g)) assert.ok(fs.existsSync(path.join(root, 'dist', f)), f);
  for (const x of ['--v3-primary:#4938E8', '--v4-indigo:#5A55F6', '--v4-lime:#CDF343', '--v3-brand:#0F6B66', 'prefers-reduced-motion']) assert.ok(css.includes(x), x);
});
