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
    structuredClone, Date, Intl, URL, Blob, crypto: webcrypto,
    setTimeout() { return 1; }, clearTimeout() {},
    FormData: class { constructor(form) { this.values = form.values; } get(key) { return this.values[key] ?? null; } },
    addEventListener() {}, scrollTo() {}
  });
  context.window = context;
  for (const file of ['ops.js', 'talent.js', 'governance.js', 'core.js', 'traceability.js', 'payroll-engine.js', 'payroll-internal.js', 'ux.js', 'app.js']) {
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


test('UX-S01: every accessible existing route is discoverable in navigation; denied routes are not offered',()=>{
  const app=boot(),{C}=app;
  assert.equal(Object.keys(C.routeInfo).length,45);
  for(const role of ['employee','manager','hr','executive','dpo','security']){
    app.role(role);C.render();
    const sidebar=app.nodes.get('app').innerHTML.split('<aside')[1].split('</aside>')[0];
    for(const route of Object.keys(C.routeInfo).filter(x=>x!=='coverage')){
      const present=sidebar.includes('data-route="'+route+'"');
      assert.equal(present,C.canView(route),role+': '+route);
    }
    assert.doesNotMatch(sidebar,/class="nav-link [^"]*locked/);
  }
});

test('UX-S02: switching from HR-only route returns employee to an accessible page without losing records',()=>{
  const app=boot();app.role('hr');app.ctx.location.hash='#/payroll-internal';
  const before=plain(app.C.state.leaves);
  for(const fn of app.listeners.change)fn({target:{dataset:{change:'app-role'},value:'employee'}});
  assert.equal(app.C.user().role,'employee');assert.equal(app.ctx.location.hash,'/dashboard');
  assert.deepEqual(plain(app.C.state.leaves),before);
});

test('UX-S03: unknown URLs have a clear recovery view and are never presented as successful dashboard',()=>{
  const app=boot();app.ctx.location.hash='#/missing-page';app.C.render();
  assert.match(app.nodes.get('app').innerHTML,/Không tìm thấy màn hình này/);
  assert.doesNotMatch(app.nodes.get('app').innerHTML,/Chào Minh Anh/);
  assert.equal(app.C.canView('missing-page'),false);
});

test('UX-S04: global search is accent insensitive and opens the selected task directly',()=>{
  const app=boot();app.role('hr');app.click('app-search');
  for(const fn of app.listeners.input)fn({target:{dataset:{input:'app-search'},value:'dai ngo'}});
  assert.match(app.nodes.get('search-results').innerHTML,/Đãi ngộ/);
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

test('UX-S06: pending badge and notifications use actionable queue and suppress stale task decisions',()=>{
  const app=boot();app.role('manager');
  const initial=app.C.actionableRequests().length;assert.equal(initial,2);
  const t=app.C.state.tasks.find(x=>x.id==='TK003');t.reviewerId='E006';
  assert.equal(app.C.actionableRequests().length,initial-1);
  app.C.render();assert.match(app.nodes.get('app').innerHTML,/1 yêu cầu có thể xử lý/);
  app.click('app-notifications');assert.match(app.nodes.get('modal-root').innerHTML,/1 yêu cầu chờ bạn quyết định/);
  app.role('executive');t.status='accepted';
  assert.equal(app.C.actionableRequests().some(r=>r.relatedId===t.id),false);
});

test('UX-S07: button helper emits native accessibility attributes and all rendered action/form targets resolve',()=>{
  const app=boot(),{C,ctx}=app;
  assert.match(C.button('Lọc','app-search',{'aria-pressed':true,role:'button'}),/aria-pressed="true" role="button"/);
  assert.doesNotMatch(C.button('Lọc','app-search',{'aria-pressed':true}),/data-aria/);
  const appNames=new Set([...require('../scripts/inline-sources.cjs').script('app.js').matchAll(/'(app-[a-z-]+)'\s*:/g)].map(x=>x[1]));appNames.add('modal-close');
  const mods=[ctx.HRMOps,ctx.HRMTalent,ctx.HRMGov,ctx.HRMCore,ctx.HRMPayrollInternal];
  const acts=new Set([...appNames,...mods.flatMap(m=>Object.keys(m.actions||{}))]);
  const forms=new Set(mods.flatMap(m=>Object.keys(m.forms||{})));
  for(const role of ['employee','manager','hr','executive','dpo','security']){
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
