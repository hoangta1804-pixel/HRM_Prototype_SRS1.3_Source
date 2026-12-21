'use strict';
// UX integration tests use real modules and dispatcher; the DOM shim is not browser rendering evidence.
// They verify workflow correctness; a VM DOM is not evidence of browser accessibility.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {webcrypto} = require('node:crypto');
const dist = path.join(__dirname,'..','dist');
const plain = x => JSON.parse(JSON.stringify(x));

function boot() {
  const nodes=new Map(),listeners={},errors=[],storage=new Map(),downloads=[];
  const node=()=>({innerHTML:'',style:{},children:[],dataset:{},isConnected:true,append(x){this.children.push(x);},setAttribute(){},focus(){},click(){},remove(){},querySelector(){return null;},querySelectorAll(){return [];}});
  const document={title:'',body:node(),activeElement:null,getElementById(id){if(!nodes.has(id))nodes.set(id,node());return nodes.get(id);},createElement:node,querySelector(){return null;},addEventListener(type,fn){(listeners[type] ||= []).push(fn);}};
  const context=vm.createContext({document,location:{hash:'#/dashboard'},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},console:{log(){},warn(){},error:(...args)=>errors.push(args.map(String).join(' '))},structuredClone, URLSearchParams,Date,Intl,URL,Blob,crypto:webcrypto,setTimeout(){return 1;},clearTimeout(){},FormData:class{constructor(f){this.values=f.values;}get(k){return this.values[k]??null;}},addEventListener(){},scrollTo(){}});
  context.window=context;
  const html=fs.readFileSync(path.join(dist,'index.html'),'utf8');
  for(const [,file] of html.matchAll(/<script data-source="([^"]+)"/g))vm.runInContext(require('../scripts/inline-sources.cjs').script(file),context,{filename:file});
  const C=context.HRM;C.download=(name,text,type)=>downloads.push({name,text,type});
  function dispatch(type,el){el.closest=()=>el;for(const fn of listeners[type]||[])fn({target:el,preventDefault(){}});assert.deepEqual(errors,[],'No swallowed application exception');}
  const api={C,ctx:context,nodes,downloads,errors,storage,listeners,role(role){C.state.currentRole=role;},rawClick(action,data={}){dispatch('click',{dataset:{action,...data},disabled:false});},click(action,data={}){api.rawClick(action,data);if(['pay-submit','pay-approve','pay-publish'].includes(action)&&!data.confirm){const m=(nodes.get('modal-root')?.innerHTML||'').match(/data-action="([^"]+)" data-id="([^"]*)" data-confirm="([^"]+)"/);if(m&&m[1]===action&&m[2]===String(data.id))api.rawClick(action,{...data,confirm:m[3].replace(/&amp;/g,'&')});}},form(name,values){dispatch('submit',{dataset:{form:name},values,reportValidity:()=>true});},change(action,value){dispatch('change',{dataset:{change:action},value});},run(){return C.state.payrollInternal?.runs.find(x=>x.id===C.state.payrollInternal.selectedRunId);},route(id){context.location.hash='#/'+id;C.render();return nodes.get('app').innerHTML;}};
  api.newRun=(options={})=>{api.role('cb');const s=context.HRM_PAYROLL_ENGINE.createSampleRun(),p=context.HRM_PAYROLL_ENGINE.createSamplePolicy();api.form('pay-new',{period:s.period,paymentDate:s.paymentDate,legalEntityId:s.legalEntityId,payGroupId:s.payGroupId,policy:p.id+'@'+p.version,sourceSnapshotRef:s.sourceSnapshotRef,sourceApproved:'on',...options});return api.run();};
  api.calculate=()=>{const r=api.run();api.role('cb');api.click('pay-calculate',{id:r.id});return r;};
  api.publish=()=>{const r=api.run();if(r.status==='Draft')api.calculate();api.role('cb');api.click('pay-submit',{id:r.id});api.role('executive');api.click('pay-approve',{id:r.id});api.role('cb');api.click('pay-publish',{id:r.id});return r;};
  api.profileValues=(e,rid='')=>({employeeId:e.employeeId,runId:rid,regularSalary:e.regularSalary,overtimeSalaryBasis:e.overtimeSalaryBasis,scheduledMinutes:String(e.scheduledMinutes),paidMinutes:String(e.paidMinutes),otWeekday:String((e.overtimeMinutes||{}).WEEKDAY),otRest:String((e.overtimeMinutes||{}).WEEKLY_REST),otHoliday:String((e.overtimeMinutes||{}).PUBLIC_HOLIDAY),otNight:String((e.overtimeMinutes||{}).NIGHT),taxableAllowance:e.taxableAllowance,taxableBonus:e.taxableBonus,reimbursement:e.reimbursement,insuranceBase:e.insuranceBase,dependentCount:String(e.dependentCount),advanceRepayment:e.advanceRepayment,insuranceRegion:e.insuranceRegion,taxResidency:e.taxResidency,sourceSnapshotRef:e.sourceSnapshotRef,sourceApproved:e.sourceApproved?'on':'',reimbursementEvidenceRef:e.reimbursementEvidenceRef,advanceAuthorizationRef:e.advanceAuthorizationRef,effectiveFrom:'2026-12-16',reason:'Điều chỉnh thử nghiệm theo quyết định mẫu'});
  api.policyValues=p=>{const o={basePolicy:p.id+'@'+p.version,reason:'Giả định thử phiên bản mới',pitFrom:p.pit.effectiveFrom,pitTo:p.pit.effectiveTo,insuranceFrom:p.insurance.effectiveFrom,insuranceTo:p.insurance.effectiveTo,personalDeduction:p.pit.personalDeduction,dependentDeduction:p.pit.dependentDeduction,minBase:p.insurance.minBase,socialHealthCap:p.insurance.socialHealthCap,otTaxTreatment:p.pit.overtimeTaxTreatment};for(const k of ['I','II','III','IV'])o['cap'+k]=p.insurance.unemploymentCaps[k];for(const [k,v] of Object.entries(p.insurance.rates)){o[k+'Employee']=String(v.employeeBps/100);o[k+'Employer']=String(v.employerBps/100);}for(const [k,v] of Object.entries(p.overtime.dayRatesBps))o['ot'+k]=String(v/100);p.pit.bands.forEach((x,i)=>{o['rate'+i]=String(x.rateBps/100);if(x.upTo!==null)o['band'+i]=x.upTo;});return o;};
  return api;
}


const actionPresent=(html,action)=>html.includes('data-action="'+action+'"');
const primaryActions=html=>[...html.matchAll(/<button\b(?=[^>]*class="[^"]*\bbtn-primary\b)[^>]*>/g)].map(m=>m[0].match(/data-action="([^"]+)"/)?.[1]||'submit');
const textOnly=html=>html.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ');

test('UX-OP-01: personal actions are not offered to another persona; task creation permission matches its form',()=>{
  const a=boot(),views=a.ctx.HRMOps.views;a.role('employee');assert.ok(actionPresent(views.attendance(a.C),'ops-checkout'));assert.ok(actionPresent(views.leave(a.C),'ops-leave-new'));assert.ok(actionPresent(views.timesheet(a.C),'ops-time-submit'));
  for(const role of ['manager','hr','executive','dpo','security']){a.role(role);assert.equal(actionPresent(views.attendance(a.C),'ops-checkout'),false);assert.equal(actionPresent(views.attendance(a.C),'ops-correction'),false);assert.equal(actionPresent(views.leave(a.C),'ops-leave-new'),false);assert.equal(actionPresent(views.shifts(a.C),'ops-shift-request'),false);for(const action of ['ops-time-new','ops-time-submit','ops-time-delete'])assert.equal(actionPresent(views.timesheet(a.C),action),false);}
  const source=boot(),events=plain(source.C.state.attendance.events);source.role('cb');source.form('ops-attendance-source',{source:'EXTERNAL_READONLY'});source.role('employee');const timeline=source.ctx.HRMOps.views.attendance(source.C);assert.match(timeline,/08:27 · HRM trực tiếp/);assert.equal(actionPresent(timeline,'ops-checkout'),false);assert.deepEqual(plain(source.C.state.attendance.events),events);
  a.role('dpo');assert.equal(actionPresent(views.tasks(a.C),'ops-task-new'),false);const before=a.C.state.tasks.length;a.form('ops-task-new',{title:'Không được tự tạo',description:'Thử vai trò không phụ trách công việc',output:'Kiểm tra quyền ở form',due:'2026-12-08',project:'P001',priority:'normal'});assert.equal(a.C.state.tasks.length,before);
});

test('UX-OP-02: deleting a draft time row requires confirmation; cancel and stale state preserve data',()=>{
  const a=boot(),initial=plain(a.C.state.timeEntries);a.role('employee');a.click('ops-time-delete',{id:'TE001'});assert.deepEqual(plain(a.C.state.timeEntries),initial);assert.match(a.nodes.get('modal-root').innerHTML,/Xác nhận xóa/);assert.match(a.nodes.get('modal-root').innerHTML,/09:00–10:30/);a.click('app-close');assert.deepEqual(plain(a.C.state.timeEntries),initial);
  a.click('ops-time-delete',{id:'TE001'});a.click('ops-time-submit');a.click('ops-time-delete-confirm',{id:'TE001'});assert.equal(a.C.state.timeEntries.length,initial.length);assert.equal(a.C.state.timeStatus,'submitted');
  const b=boot();b.click('ops-time-delete',{id:'TE001'});b.click('ops-time-delete-confirm',{id:'TE001'});assert.equal(b.C.state.timeEntries.length,initial.length-1);assert.ok(b.C.state.timeEntries.every(e=>e.id!=='TE001'));assert.equal(b.C.state.timeEntries[0].id,'TE002');
});

test('UX-OP-03: task submission and return keep one dialog and a contextual back path',()=>{
  const a=boot();a.click('ops-task-detail',{id:'TK001'});a.click('ops-task-submit-modal',{id:'TK001'});let modal=a.nodes.get('modal-root').innerHTML;assert.match(modal,/Quay lại công việc/);assert.equal((modal.match(/role="dialog"/g)||[]).length,1);assert.equal(a.C.state.tasks.find(t=>t.id==='TK001').status,'in_progress');a.click('ops-task-back',{id:'TK001'});modal=a.nodes.get('modal-root').innerHTML;assert.match(modal,/Người nghiệm thu/);assert.doesNotMatch(modal,/data-form="ops-task-submit"/);
  a.click('app-close');a.role('cb');a.click('ops-task-return-modal',{id:'TK003'});assert.equal(a.nodes.get('modal-root').innerHTML,'');a.role('manager');a.click('ops-task-return-modal',{id:'TK003'});assert.match(a.nodes.get('modal-root').innerHTML,/Quay lại công việc/);assert.equal((a.nodes.get('modal-root').innerHTML.match(/role="dialog"/g)||[]).length,1);
});

test('UX-OP-04: empty projects render safely and filtered task emptiness has a working recovery action',()=>{
  const a=boot();a.C.state.projects=[];assert.match(a.ctx.HRMOps.views.projects(a.C),/Chưa có dự án trong phạm vi này/);a.form('ops-task-filter',{query:'khôngcókếtquảnày',status:'all'});const html=a.ctx.HRMOps.views.tasks(a.C);assert.match(html,/Không có công việc phù hợp/);assert.ok(actionPresent(html,'ops-task-reset-filter'));assert.deepEqual(primaryActions(html),['ops-task-reset-filter']);a.click('ops-task-reset-filter');assert.equal(a.C.state.opsUI.taskSearch,'');assert.equal(a.C.state.opsUI.taskFilter,'all');assert.match(a.ctx.HRMOps.views.tasks(a.C),/Hoàn thiện hành trình onboarding/);
});

test('UX-OP-05: external payroll offers the next valid step and never invites the maker to send',()=>{
  const a=boot();a.role('cb');let html=a.ctx.HRMOps.views.payroll(a.C);assert.deepEqual(primaryActions(html),['ops-payroll-source']);a.form('ops-payroll-source',{source:'EXTERNAL_READONLY',confirmed:'on',resolved:'on',mapped:'on'});html=a.ctx.HRMOps.views.payroll(a.C);assert.deepEqual(primaryActions(html),['ops-payroll-lock']);a.click('ops-payroll-lock');html=a.ctx.HRMOps.views.payroll(a.C);assert.equal(actionPresent(html,'ops-payroll-send'),false);assert.match(html,/người kiểm soát độc lập/i);a.role('executive');assert.deepEqual(primaryActions(a.ctx.HRMOps.views.payroll(a.C)),['ops-payroll-send']);
});

test('UX-PAY-01: each payroll stage has one appropriate primary action, and handoffs expose no forbidden action',()=>{
  const a=boot();a.role('cb');let html=a.ctx.HRMPayrollInternal.views['payroll-internal'](a.C);assert.equal((html.match(/data-action="pay-new"/g)||[]).length,1);assert.deepEqual(primaryActions(html),['pay-new']);const r=a.newRun();html=a.ctx.HRMPayrollInternal.views['payroll-internal'](a.C);assert.deepEqual(primaryActions(html),['pay-calculate']);assert.match(textOnly(html),/Chuẩn bị.*Tính lương.*Kiểm tra.*Duyệt.*Công bố/);
  a.role('executive');assert.deepEqual(primaryActions(a.ctx.HRMPayrollInternal.views['payroll-internal'](a.C)),[]);a.calculate();assert.deepEqual(primaryActions(a.ctx.HRMPayrollInternal.views['payroll-internal'](a.C)),['pay-submit']);a.click('pay-submit',{id:r.id});assert.deepEqual(primaryActions(a.ctx.HRMPayrollInternal.views['payroll-internal'](a.C)),[]);a.role('executive');assert.deepEqual(primaryActions(a.ctx.HRMPayrollInternal.views['payroll-internal'](a.C)),['pay-approve']);r.creatorId='E006';assert.equal(actionPresent(a.ctx.HRMPayrollInternal.views['payroll-internal'](a.C),'pay-approve'),false);r.creatorId='E003';a.click('pay-approve',{id:r.id});assert.deepEqual(primaryActions(a.ctx.HRMPayrollInternal.views['payroll-internal'](a.C)),[]);a.role('cb');assert.deepEqual(primaryActions(a.ctx.HRMPayrollInternal.views['payroll-internal'](a.C)),['pay-publish']);
});

test('UX-PAY-02: failed calculation has error feedback and a correction action instead of an unusable submit button',()=>{
  const a=boot(),r=a.newRun(),toasts=[];a.C.toast=(message,tone)=>toasts.push({message,tone});r.input.employees[0].overtimeMinutes.NIGHT=60;a.calculate();assert.equal(r.result.ok,false);assert.equal(r.result.totals,null);assert.equal(toasts.at(-1).tone,'danger');const html=a.ctx.HRMPayrollInternal.views['payroll-internal'](a.C);assert.match(html,/Chưa thể gửi duyệt/);assert.equal(actionPresent(html,'pay-submit'),false);assert.deepEqual(primaryActions(html),['pay-correct']);assert.match(html,/Nguyễn Minh Anh/);assert.match(html,/Không cộng các dòng đúng để bỏ qua dòng lỗi/);
});

test('UX-PAY-03: own payslip prioritizes net without implementation identifiers; external history has a return path',()=>{
  const a=boot(),r=a.newRun();a.publish();a.role('employee');a.click('pay-slip-unlock',{id:r.id});let html=a.ctx.HRMPayrollInternal.views.payslip(a.C);assert.equal((html.match(/<h1>/g)||[]).length,1);assert.match(html,/ux-pay-net/);assert.match(html,/29\.453\.864/);assert.match(html,/Thu nhập, giảm trừ và cơ sở tính thuế/);assert.doesNotMatch(textOnly(html),/M26|FR-HRM|sourceSnapshotRef|calculationSignature|OT_WEEKDAY|API-/);assert.equal(actionPresent(html,'ops-pay-mfa'),false);a.click('pay-show-external-slip');html=a.ctx.HRMPayrollInternal.views.payslip(a.C);assert.match(html,/Quay lại phiếu lương nội bộ/);assert.ok(actionPresent(html,'ops-pay-mfa'));assert.equal((html.match(/<h1>/g)||[]).length,1);a.click('pay-show-internal-slip');assert.equal(a.C.state.payrollInternal.showExternalSlip,false);assert.match(a.ctx.HRMPayrollInternal.views.payslip(a.C),/29\.453\.864/);
  a.click('pay-show-external-slip');a.role('cb');a.form('pay-correct',{id:r.id,reason:'Điều chỉnh để kiểm tra phiếu hiện hành',policy:r.policySnapshot.id+'@'+r.policySnapshot.version});a.publish();assert.equal(a.C.state.payrollInternal.showExternalSlip,false);a.role('employee');assert.match(a.ctx.HRMPayrollInternal.views.payslip(a.C),/V2/);assert.equal(actionPresent(a.ctx.HRMPayrollInternal.views.payslip(a.C),'ops-pay-mfa'),false);
});


test('UX-OP-06: the task Back action uses the real unsaved transition guard before reopening detail',()=>{
  const a=boot();assert.equal(typeof a.C.requestTransition,'function');let warning=null;
  const modal={querySelector:selector=>selector==='.ux-unsaved'?warning:null,prepend:node=>{warning=node;node.remove=()=>warning=null;}};
  a.ctx.document.querySelector=selector=>selector==='.modal-body'?modal:selector==='.ux-unsaved'?warning:null;
  a.click('ops-task-detail',{id:'TK001'});a.click('ops-task-submit-modal',{id:'TK001'});assert.ok(actionPresent(a.nodes.get('modal-root').innerHTML,'ops-task-back'));
  a.click('ops-task-back',{id:'TK001'});assert.doesNotMatch(a.nodes.get('modal-root').innerHTML,/data-form="ops-task-submit"/,'Clean form returns immediately');
  a.click('ops-task-submit-modal',{id:'TK001'});const formBefore=a.nodes.get('modal-root').innerHTML;
  const input={dataset:{},value:'Minh chứng tôi đang nhập dở',closest:()=>({}),isConnected:true,focus(){}};
  for(const fn of a.listeners.input||[])fn({target:input});
  a.click('ops-task-back',{id:'TK001'});assert.equal(a.nodes.get('modal-root').innerHTML,formBefore,'Dirty form stays until user decides');assert.ok(warning);assert.match(warning.innerHTML,/Bỏ thay đổi/);
  a.click('app-keep-editing');assert.equal(warning,null);assert.equal(a.nodes.get('modal-root').innerHTML,formBefore);assert.equal(input.value,'Minh chứng tôi đang nhập dở');
  a.click('ops-task-back',{id:'TK001'});assert.ok(warning);assert.equal(a.nodes.get('modal-root').innerHTML,formBefore);a.click('app-discard');assert.doesNotMatch(a.nodes.get('modal-root').innerHTML,/data-form="ops-task-submit"/);assert.match(a.nodes.get('modal-root').innerHTML,/Người nghiệm thu/);assert.equal((a.nodes.get('modal-root').innerHTML.match(/role="dialog"/g)||[]).length,1);assert.equal(a.C.state.tasks.find(t=>t.id==='TK001').status,'in_progress');
  const legacy=boot();delete legacy.C.requestTransition;legacy.click('ops-task-submit-modal',{id:'TK001'});legacy.click('ops-task-back',{id:'TK001'});assert.match(legacy.nodes.get('modal-root').innerHTML,/Người nghiệm thu/,'Older harness falls back to callback');
});
