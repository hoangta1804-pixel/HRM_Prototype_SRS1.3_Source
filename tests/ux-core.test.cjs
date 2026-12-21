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
    structuredClone, URLSearchParams, Date, Intl, URL, Blob, crypto: webcrypto,
    setTimeout() { return 1; }, clearTimeout() {},
    FormData: class { constructor(form) { this.values = form.values; } get(key) { return this.values[key] ?? null; } },
    addEventListener() {}, scrollTo() {}
  });
  context.window = context;
  for (const file of ['ops.js', 'talent.js', 'governance.js', 'core.js', 'payroll-engine.js', 'payroll-internal.js', 'traceability.js', 'payroll-period-data.js', 'payroll-v12.js', 'attendance-scope.js', 'upgrade.js', 'app.js']) {
    vm.runInContext(require('../scripts/inline-sources.cjs').script(file), context, { filename: file });
  }
  const C = context.HRM;
  function rawClick(action, data = {}) {
    const el = { dataset: { action, ...data }, disabled: false };
    el.closest = () => el;
    for (const fn of listeners.click || []) fn({ target: el, preventDefault() {} });
    assert.deepEqual(errors, [], 'No swallowed app/action exception');
  }
  // v1.2 (PAY-UX-03): Gửi duyệt / Duyệt / Công bố mở bước xác nhận; click() mô phỏng "bấm + xác nhận".
  function click(action, data = {}) {
    rawClick(action, data);
    if (!['pay-submit', 'pay-approve', 'pay-publish'].includes(action) || data.confirm) return;
    const m = (nodes.get('modal-root')?.innerHTML || '').match(/data-action="([^"]+)" data-id="([^"]*)" data-confirm="([^"]+)"/);
    if (m && m[1] === action && m[2] === String(data.id)) rawClick(action, { ...data, confirm: m[3].replace(/&amp;/g, '&') });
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

// SRS-POS-UPG 1.1: mã yêu cầu chuẩn hóa RQ-YYYY-NNNNN (RQ-LV001→RQ-2026-00001, RQ-TK003→RQ-2026-00002, RQ-PROFILE-001→RQ-2026-00003).
function rendered(app, view) { return app.ctx.HRMCore.views[view](app.C); }
function metric(html, label) {
  const escaped=label.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const match=html.match(new RegExp('class="stat-label">'+escaped+'[\\s\\S]*?class="stat-value">([^<]*)'));
  assert.ok(match, 'Metric exists: '+label);
  return match[1];
}

test('UX-C01: six role dashboards have distinct priorities and counts follow scoped state', () => {
  const app=boot(), titles=new Set();
  for (const role of ['employee','manager','hr','executive','dpo','security']) {
    app.role(role);
    const html=rendered(app,'dashboard');
    titles.add(html.match(/<h1>(.*?)<\/h1>/)[1]);
    assert.doesNotMatch(html,/09:30|6 tuần gần đây|chart-bars/);
    assert.match(html,/Ngày dữ liệu mẫu/);
  }
  assert.equal(titles.size,6);
  app.role('employee');
  assert.equal(metric(rendered(app,'dashboard'),'Công việc đang mở'),'4');
  const own=app.C.state.tasks.find(t=>t.id==='TK005');
  own.status='accepted';
  assert.equal(metric(rendered(app,'dashboard'),'Công việc đang mở'),'3');
  app.C.state.tasks.push({id:'OTHER',ownerId:'OTHER',reviewerId:'OTHER',title:'Private unrelated task',status:'todo',due:'2026-12-03'});
  assert.equal(metric(rendered(app,'dashboard'),'Công việc đang mở'),'3');
  app.role('dpo');
  assert.doesNotMatch(rendered(app,'dashboard'),/Private unrelated task|Hoàn thiện hành trình onboarding|Phép khả dụng/);
  assert.equal(metric(rendered(app,'dashboard'),'Yêu cầu dữ liệu đang mở'),'1');
  app.C.state.gov.dsrs[0].status='completed';
  assert.equal(metric(rendered(app,'dashboard'),'Yêu cầu dữ liệu đang mở'),'0');
});

test('UX-C02: dashboard does not mutate fixtures or invent activity when lists are empty', () => {
  const app=boot();
  for (const role of ['employee','manager','hr','executive','dpo','security']) {
    app.role(role);const before=JSON.stringify(app.C.state);
    rendered(app,'dashboard');
    assert.equal(JSON.stringify(app.C.state),before);
  }
  app.role('employee');
  app.C.state.tasks=[];app.C.state.goals=[];app.C.state.requests=[];app.C.state.handbookDocs=[];
  const html=rendered(app,'dashboard');
  assert.equal(metric(html,'Công việc đang mở'),'0');
  assert.match(html,/Bạn đã theo dõi hết việc đang chờ/);
  assert.doesNotMatch(html,/NaN|undefined/);
});

test('UX-C03: inbox aligns actionable count with assigned reviewer and retains own requests', () => {
  const app=boot();app.role('manager');
  let html=rendered(app,'approvals');
  assert.equal(metric(html,'Chờ bạn quyết định'),'2');
  assert.match(html,/RQ-2026-00002/);
  app.role('hr');html=rendered(app,'approvals'); // SRS-POS-UPG 1.1: đơn nghỉ chỉ do quản lý trực tiếp duyệt; HR Admin còn yêu cầu hồ sơ.
  assert.equal(metric(html,'Chờ bạn quyết định'),'1');
  assert.doesNotMatch(html,/RQ-2026-00002/);
  assert.match(html,/RQ-2026-00003/);
  app.C.state.requests.push({id:'HR-OWN',type:'profile',title:'Own HR profile request',requesterId:'E003',requester:'Lê Hoàng Lan',allowedRoles:['hr'],status:'pending',created:'2026-12-03'});
  html=rendered(app,'approvals');
  assert.match(html,/HR-OWN/);
  assert.equal(metric(html,'Của tôi đang chờ'),'1');
  assert.equal(metric(html,'Chờ bạn quyết định'),'1');
  app.C.state.requests.push({id:'WRONG-CHECKER',type:'probation',title:'Assigned elsewhere',requesterId:'E001',requester:'Employee',allowedRoles:['hr'],approverId:'OTHER',status:'pending',created:'2026-12-03'});
  assert.doesNotMatch(rendered(app,'approvals'),/WRONG-CHECKER/);
});

test('UX-C04: direct request detail cannot reveal a request outside visibility', () => {
  const app=boot();app.role('dpo');
  app.click('core-approval',{id:'RQ-2026-00003'});
  assert.equal(app.nodes.get('modal-root').innerHTML,'');
  app.role('employee');app.click('core-approval',{id:'RQ-2026-00003'});
  const html=app.nodes.get('modal-root').innerHTML;
  assert.match(html,/Cập nhật địa điểm làm việc/);
  assert.doesNotMatch(html,/data-form="core-approval"/);
});

test('UX-C05: request search/type/status filters combine, support accents, and recover to all', () => {
  const app=boot();app.role('hr');
  app.form('core-approval-search',{q:'dia diem',type:'profile',status:'pending'});
  let html=rendered(app,'approvals');
  assert.match(html,/RQ-2026-00003/);
  assert.doesNotMatch(html,/RQ-2026-00001/);
  assert.equal(metric(html,'Dòng đang hiển thị'),'1');
  app.form('core-approval-search',{q:'no-match',type:'profile',status:'approved'});
  html=rendered(app,'approvals');
  assert.match(html,/Không có yêu cầu khớp bộ lọc/);
  app.click('core-approval-show-all');
  assert.equal(app.C.state.coreUI.approvalFilter,'all');
  assert.equal(app.C.state.coreUI.approvalSearch,'');
  assert.match(rendered(app,'approvals'),/RQ-2026-00003/);
});

test('UX-C06: profile does not inherit another employee phone/join date; denied form is not offered', () => {
  const app=boot();app.role('manager');
  const html=rendered(app,'profile');
  assert.match(html,/Trần Anh Thư/);
  assert.doesNotMatch(html,/090 000 0101|17\/6\/2024|data-action="core-profile-edit"/);
  assert.match(html,/Chưa có dữ liệu/);
  app.click('core-profile-edit');
  assert.equal(app.nodes.get('modal-root').innerHTML,'');
  app.role('employee');assert.match(rendered(app,'profile'),/data-action="core-profile-edit"/);
});

test('UX-C07: people search keeps base scope count and profile modal uses same scope', () => {
  const app=boot();app.role('manager');
  assert.equal(metric(rendered(app,'employees'),'Hồ sơ trong phạm vi'),'3');
  assert.doesNotMatch(rendered(app,'employees'),/data-route="import"/);
  app.form('core-people-search',{q:'quoc bao'});
  const html=rendered(app,'employees');
  assert.equal(metric(html,'Hồ sơ trong phạm vi'),'3');
  assert.equal(metric(html,'Kết quả tìm kiếm'),'1');
  assert.match(html,/Bùi Quốc Bảo/);
  app.click('core-person',{id:'E009'});
  assert.equal(app.nodes.get('modal-root').innerHTML,'');
  app.click('core-people-clear');
  assert.equal(metric(rendered(app,'employees'),'Kết quả tìm kiếm'),'3');
});

test('UX-C08: handbook/offboarding CTA is only offered when existing handler permits it', () => {
  const app=boot();app.role('executive');
  assert.doesNotMatch(rendered(app,'handbook'),/data-action="core-handbook-new"/);
  assert.doesNotMatch(rendered(app,'offboarding'),/data-action="core-offboard-new"/);
  app.role('hr');assert.match(rendered(app,'handbook'),/data-action="core-handbook-new"/);
  assert.doesNotMatch(rendered(app,'offboarding'),/data-action="core-offboard-new"/);
  app.role('employee');assert.match(rendered(app,'offboarding'),/data-action="core-offboard-new"/);
});

test('UX-C09: support filter scopes rows and can recover closed history', () => {
  const app=boot();
  app.C.state.tickets.push({id:'HD-CLOSED',title:'Closed own issue',category:'Chính sách',ownerId:'E001',status:'Đã giải quyết',created:'2026-12-01',description:'Own history'});
  app.C.state.tickets.push({id:'HD-OTHER',title:'Other private issue',category:'Chính sách',ownerId:'E002',status:'Đang xử lý',created:'2026-12-01',description:'Other history'});
  assert.doesNotMatch(rendered(app,'helpdesk'),/HD-CLOSED|HD-OTHER/);
  app.form('core-ticket-search',{q:'closed',status:'closed'});
  assert.match(rendered(app,'helpdesk'),/HD-CLOSED/);
  app.click('core-ticket-show-all');
  const html=rendered(app,'helpdesk');assert.match(html,/HD-001|HD-CLOSED/);assert.doesNotMatch(html,/HD-OTHER/);
  app.role('hr');assert.match(rendered(app,'helpdesk'),/HD-OTHER/);
});

test('UX-C10: payroll appears as separate queue and links to exact run without changing approval', () => {
  const app=boot();app.role('cb');
  const p=app.ctx.HRMPayrollInternal.init(app.C).policies[0];
  app.form('pay-new',{period:'2026-12',paymentDate:'2026-12-25',legalEntityId:'DEMO-VN',payGroupId:'MONTHLY-DEMO',policy:p.id+'@'+p.version,sourceSnapshotRef:'UX-TEST-SOURCE',sourceApproved:'on'});
  const run=app.C.state.payrollInternal.runs[0];
  assert.ok(run);
  app.click('pay-calculate',{id:run.id});app.click('pay-submit',{id:run.id});
  assert.equal(run.status,'Submitted');
  app.role('executive');
  const before=JSON.stringify(run),requestCount=app.C.state.requests.length,html=rendered(app,'approvals');
  assert.match(html,/Lương nội bộ · bước tiếp theo/);
  assert.ok(html.includes('data-id="'+run.id+'"'));
  assert.equal(app.C.state.requests.length,requestCount);
  app.click('core-payroll-open',{id:run.id});
  assert.equal(app.C.state.payrollInternal.selectedRunId,run.id);
  assert.equal(app.ctx.location.hash,'/tinh-luong');
  assert.equal(JSON.stringify(run),before);
  app.role('employee');assert.doesNotMatch(rendered(app,'approvals'),/Lương nội bộ · bước tiếp theo/);
});

test('UX-C11: offboarding keeps owner/receiver actions and hides unrelated case details', () => {
  const app=boot();
  app.form('core-offboard',{requestedDate:'2027-01-04',reason:'Unique owner reason for scope testing.'});
  assert.equal(app.C.state.offboarding.createdAt,'2026-12-03');
  app.role('dpo');
  const hidden=rendered(app,'offboarding');
  assert.match(hidden,/Không có hồ sơ bàn giao trong phạm vi/);
  assert.doesNotMatch(hidden,/Unique owner reason/);
  app.role('manager');assert.match(rendered(app,'offboarding'),/Unique owner reason/);
  app.role('employee');assert.match(rendered(app,'offboarding'),/data-action="core-offboard-item"/);
  app.role('cb');assert.match(rendered(app,'offboarding'),/data-action="core-offboard-schedule"/);
});

test('UX-C12: coverage derives metadata counts and does not offer inaccessible routes', () => {
  const app=boot();app.role('security');
  const html=rendered(app,'coverage');
  assert.equal(metric(html,'Phân hệ có điều hướng'),String(new Set(Object.values(app.C.routeInfo).map(r=>r.module).filter(Boolean)).size));
  assert.match(html,/M26 bổ sung tính lương nội bộ/);
  assert.doesNotMatch(html,/data-route="import"|data-route="payroll-internal"/);
});


test('UX-C13: missing handbook source yields recovery action, not a failing create-version form', () => {
  const app=boot();app.role('hr');app.C.state.handbookDocs=[];
  const html=rendered(app,'handbook');
  assert.match(html,/Chưa có tài liệu được công bố/);
  assert.doesNotMatch(html,/data-action="core-handbook-new"/);
  app.click('core-handbook-new');
  assert.equal(app.nodes.get('modal-root').innerHTML,'');
  app.form('core-handbook',{version:'2.2',effective:'2026-12-10',content:'Nội dung bản mẫu.'});
  assert.equal(app.C.state.handbookDraft,null);
});

test('UX-C14: approval detail retains the submitted leave note separately from the decision', () => {
  const app=boot(), submitted='Chăm sóc người thân <mẫu>\nĐã bố trí người nhận bàn giao.';
  app.form('ops-leave',{type:'annual',start:'2026-12-14',end:'2026-12-14',reason:submitted});
  const leave=app.C.state.leaves.find(l=>l.start==='2026-12-14'),request=app.request('leave',leave.id);
  app.role('manager');
  const before=JSON.stringify(app.C.state);
  app.click('core-approval',{id:request.id});
  let html=app.nodes.get('modal-root').innerHTML;
  assert.match(html,/Ghi chú khi gửi đơn nghỉ/);
  assert.match(html,/Chăm sóc người thân &lt;mẫu&gt;<br>Đã bố trí người nhận bàn giao\./);
  assert.doesNotMatch(html,/<mẫu>/);
  assert.equal(JSON.stringify(app.C.state),before,'Opening detail does not modify source or approval');
  app.decide(request,'approved','Đã kiểm tra người nhận bàn giao.');
  app.role('employee');app.click('core-approval',{id:request.id});
  html=app.nodes.get('modal-root').innerHTML;
  assert.match(html,/Ghi chú khi gửi đơn nghỉ/);
  assert.match(html,/Ý kiến quyết định đã ghi nhận/);
  assert.match(html,/Đã kiểm tra người nhận bàn giao\./);
  assert.doesNotMatch(html,/data-form="core-approval"/);
  assert.equal(leave.reason,submitted);
  assert.doesNotMatch(rendered(app,'approvals'),/Số kỳ lương M26/);
  assert.match(rendered(app,'approvals'),/Số kỳ lương nội bộ/);
});

test('UX-C15: cancellation shows its own note, never substitutes the leave reason or an unrelated source', () => {
  const app=boot(),leave=app.C.state.leaves.find(l=>l.id==='LV002');
  leave.reason='Lý do nghỉ gốc cần được giữ nguyên.';
  app.click('ops-leave-withdraw',{id:leave.id});
  const request=app.request('leave_cancel',leave.id);
  app.role('manager');app.click('core-approval',{id:request.id});
  let html=app.nodes.get('modal-root').innerHTML;
  assert.match(html,/Chưa ghi lý do đề nghị hủy/);
  assert.match(html,/Lý do nghỉ gốc cần được giữ nguyên\./);
  leave.cancelReason='Căn cứ hủy tại đơn nghỉ.';
  request.cancelReason='Căn cứ hủy tại bản đề nghị cụ thể.';
  app.click('core-approval',{id:request.id});html=app.nodes.get('modal-root').innerHTML;
  assert.match(html,/Căn cứ hủy tại bản đề nghị cụ thể\./);
  assert.doesNotMatch(html,/Căn cứ hủy tại đơn nghỉ\./);
  delete request.cancelReason;
  app.click('core-approval',{id:request.id});
  assert.match(app.nodes.get('modal-root').innerHTML,/Căn cứ hủy tại đơn nghỉ\./);
  leave.ownerId='UNRELATED';
  app.click('core-approval',{id:request.id});html=app.nodes.get('modal-root').innerHTML;
  assert.match(html,/Chưa tìm thấy đơn nghỉ gốc phù hợp/);
  assert.doesNotMatch(html,/Lý do nghỉ gốc cần được giữ nguyên|Căn cứ hủy tại đơn nghỉ/);
});
