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
  return {
    C, ctx: context, nodes, errors, storage, click, form, listeners,
    role(value) { C.state.currentRole = value; },
    decide(request, decision = 'approved', reason = 'Đã kiểm tra bằng chứng và phạm vi yêu cầu.') {
      form('core-approval', { id: request.id, decision, reason });
    },
    request(type, relatedId) { return C.state.requests.find(r => r.type === type && (!relatedId || r.relatedId === relatedId) && r.status === 'pending'); }
  };
}


test('UX-S01: navigation has at most 6 product groups; every accessible route is reachable from the sidebar or its tabs; denied routes are not offered',()=>{
  const app=boot(),{C,ctx}=app;
  const byPath=Object.fromEntries(Object.keys(C.routeInfo).map(id=>[C.pathOf(id),id]));
  const details=['employee-detail','commitment-detail','request-detail','idp-detail','coverage'];
  for(const role of ['employee','manager','hr','cb','executive','dpo','security']){
    app.role(role);ctx.location.hash='#/tong-quan';C.render();
    const sidebar=app.nodes.get('app').innerHTML.split('<aside')[1].split('</aside>')[0];
    const product=sidebar.split('upg-portals')[0];
    assert.ok((product.match(/data-nav-group=/g)||[]).length<=6,role+': product groups');
    const linked=[...sidebar.matchAll(/data-route="([^"]+)"/g)].map(m=>m[1]);
    for(const r of linked)assert.equal(C.canView(r),true,role+': sidebar offers denied '+r);
    const reach=new Set(linked),hrefs=[...new Set([...sidebar.matchAll(/href="#\/([^"]+)" data-route=/g)].map(m=>m[1].replace(/&amp;/g,'&')))];
    for(const href of hrefs){ctx.location.hash='#/'+href;C.render();for(const m of app.nodes.get('app').innerHTML.matchAll(/class="upg-tab[^"]*" href="#\/([^"]+)"/g)){const id=byPath[m[1]]||byPath[m[1].split('?')[0]];assert.ok(id,'tab path '+m[1]);assert.equal(C.canView(id),true,role+': tab offers denied '+id);reach.add(id);}}
    for(const r of Object.keys(C.routeInfo).filter(x=>!details.includes(x)&&C.canView(x)))assert.ok(reach.has(r),role+': '+r+' is not reachable');
    assert.doesNotMatch(sidebar,/class="nav-link [^"]*locked/);
  }
});

test('UX-S02: switching from a payroll route returns employee to an accessible page without losing records',()=>{
  const app=boot();app.role('cb');app.ctx.location.hash='#/tinh-luong';
  const before=plain(app.C.state.leaves);
  for(const fn of app.listeners.change)fn({target:{dataset:{change:'app-role'},value:'employee'}});
  assert.equal(app.C.user().role,'employee');assert.equal(app.ctx.location.hash,'/tong-quan');
  assert.deepEqual(plain(app.C.state.leaves),before);
});

test('UX-S03: unknown URLs open Tổng quan with a "path changed" notice; denied URLs show 403 without revealing the page',()=>{
  const app=boot();app.ctx.location.hash='#/missing-page';app.C.render();
  assert.equal(app.ctx.location.hash,'/tong-quan');
  assert.match(app.nodes.get('app').innerHTML,/Đường dẫn đã thay đổi/);
  assert.equal(app.C.canView('missing-page'),false);
  app.ctx.location.hash='#/tinh-luong/ho-so-luong';app.C.render();
  const html=app.nodes.get('app').innerHTML;
  assert.match(html,/Bạn không có quyền truy cập trang này/);assert.doesNotMatch(html,/Hồ sơ lương/);
});

test('UX-S04: global search is accent insensitive and opens the selected task directly',()=>{
  const app=boot();app.role('cb');app.click('app-search');
  for(const fn of app.listeners.input)fn({target:{dataset:{input:'app-search'},value:'dai ngo'}});
  assert.match(app.nodes.get('search-results').innerHTML,/Đãi ngộ/);
  app.role('hr');app.click('app-search');
  for(const fn of app.listeners.input)fn({target:{dataset:{input:'app-search'},value:'ho so luong'}});
  assert.doesNotMatch(app.nodes.get('search-results').innerHTML,/Hồ sơ lương/);
  app.role('employee');app.click('app-search');
  for(const fn of app.listeners.input)fn({target:{dataset:{input:'app-search'},value:'onboarding'}});
  assert.match(app.nodes.get('search-results').innerHTML,/app-search-task/);
  assert.match(app.nodes.get('search-results').innerHTML,/data-id="TK001"/);
  app.click('app-search-task',{id:'TK001'});
  assert.match(app.nodes.get('modal-root').innerHTML,/Hoàn thiện hành trình onboarding/);
  assert.match(app.nodes.get('modal-root').innerHTML,/Trần Anh Thư/);
});

test('UX-S05: search and direct search action do not show unrelated tasks to employee or DPO',()=>{
  const app=boot();app.C.state.tasks.push({id:'OTHER-PRIVATE',title:'Restricted unique material',ownerId:'E099',reviewerId:'E098'});
  for(const role of ['employee','dpo']){
    app.role(role);app.click('app-search');
    for(const fn of app.listeners.input)fn({target:{dataset:{input:'app-search'},value:'Restricted unique material'}});
    assert.doesNotMatch(app.nodes.get('search-results').innerHTML,/OTHER-PRIVATE|Restricted unique material/);
    app.click('app-search-task',{id:'OTHER-PRIVATE'});assert.equal(app.nodes.get('modal-root').innerHTML,'');
  }
});

test('UX-S06: pending badge and notifications use the unified inbox and suppress stale task decisions',()=>{
  const app=boot();app.role('manager');
  const initial=app.C.actionableRequests().length;assert.equal(initial,2);
  const inbox=app.C.inboxCount();
  const t=app.C.state.tasks.find(x=>x.id==='TK003');t.reviewerId='E006';
  assert.equal(app.C.actionableRequests().length,initial-1);
  assert.equal(app.C.inboxCount(),inbox-1);
  app.C.render();assert.match(app.nodes.get('app').innerHTML,new RegExp('aria-label="'+(inbox-1)+' việc chờ xử lý"'));
  app.click('app-notifications');assert.match(app.nodes.get('modal-root').innerHTML,new RegExp('Cần xử lý \\('+(inbox-1)+'\\)'));
  app.role('executive');t.status='accepted';
  assert.equal(app.C.actionableRequests().some(r=>r.relatedId===t.id),false);
});

test('UX-S07: button helper emits native accessibility attributes and all rendered action/form targets resolve',()=>{
  const app=boot(),{C,ctx}=app;
  assert.match(C.button('Lọc','app-search',{'aria-pressed':true,role:'button'}),/aria-pressed="true" role="button"/);
  assert.doesNotMatch(C.button('Lọc','app-search',{'aria-pressed':true}),/data-aria/);
  const appNames=new Set([...require('../scripts/inline-sources.cjs').script('app.js').matchAll(/'(app-[a-z-]+)'\s*:/g)].map(x=>x[1]));appNames.add('modal-close');
  const mods=[ctx.HRMUpgrade,ctx.HRMOps,ctx.HRMTalent,ctx.HRMGov,ctx.HRMCore,ctx.HRMPayrollInternal];
  const acts=new Set([...appNames,...mods.flatMap(m=>Object.keys(m.actions||{}))]);
  const forms=new Set(mods.flatMap(m=>Object.keys(m.forms||{})));
  for(const role of ['employee','manager','hr','cb','executive','dpo','security']){
    app.role(role);
    for(const route of Object.keys(C.routeInfo)){
      ctx.location.hash='#/'+route;C.render();const html=app.nodes.get('app').innerHTML;
      for(const match of html.matchAll(/data-action="([^"]+)"/g))assert.ok(acts.has(match[1]),role+'/'+route+': unresolved '+match[1]);
      for(const match of html.matchAll(/data-form="([^"]+)"/g))assert.ok(forms.has(match[1]),role+'/'+route+': unresolved form '+match[1]);
    }
  }
});

test('UX-S08: shared workflow describes current step, escapes content and does not alter source data',()=>{
  const app=boot(),steps=[{label:'Chuẩn bị',description:'<input>'},'Tính lương','Duyệt'],before=JSON.stringify(steps);
  const html=app.C.workflow(steps,1);assert.equal((html.match(/aria-current="step"/g)||[]).length,1);
  assert.match(html,/&lt;input&gt;/);assert.equal(JSON.stringify(steps),before);
  assert.match(app.C.emptyState({title:'Chưa có',message:'Thêm hồ sơ',action:app.C.button('Mở','app-go',{route:'profile'})}),/data-route="profile"/);
});

test('UX-S09: navigating back from a dirty form waits for discard and cancel keeps the form',()=>{
  const app=boot();let warning=null,ran=0;
  const modal={querySelector:selector=>selector==='.ux-unsaved'?warning:null,prepend:node=>{warning=node;node.remove=()=>warning=null;}};
  app.ctx.document.querySelector=selector=>selector==='.modal-body'?modal:selector==='.ux-unsaved'?warning:null;
  const input={dataset:{},closest:()=>({}),isConnected:true,focus(){}};
  for(const fn of app.listeners.input)fn({target:input});
  app.C.requestTransition(()=>ran++);assert.equal(ran,0);assert.ok(warning);
  app.click('app-keep-editing');assert.equal(ran,0);assert.equal(warning,null);
  app.C.requestTransition(()=>ran++);assert.equal(ran,0);
  app.click('app-discard');assert.equal(ran,1);assert.equal(app.nodes.get('modal-root').innerHTML,'');
  app.C.requestTransition(()=>ran++);assert.equal(ran,2,'Clean transition executes immediately');
});
