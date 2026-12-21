'use strict';
// Integration tests run the shipped app dispatcher, M26 UI and the real payroll engine.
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
  const api={C,ctx:context,nodes,downloads,errors,storage,role(role){C.state.currentRole=role;},rawClick(action,data={}){dispatch('click',{dataset:{action,...data},disabled:false});},click(action,data={}){api.rawClick(action,data);if(['pay-submit','pay-approve','pay-publish'].includes(action)&&!data.confirm){const m=(nodes.get('modal-root')?.innerHTML||'').match(/data-action="([^"]+)" data-id="([^"]*)" data-confirm="([^"]+)"/);if(m&&m[1]===action&&m[2]===String(data.id))api.rawClick(action,{...data,confirm:m[3].replace(/&amp;/g,'&')});}},form(name,values){dispatch('submit',{dataset:{form:name},values,reportValidity:()=>true});},change(action,value){dispatch('change',{dataset:{change:action},value});},run(){return C.state.payrollInternal?.runs.find(x=>x.id===C.state.payrollInternal.selectedRunId);},route(id){context.location.hash='#/'+id;C.render();return nodes.get('app').innerHTML;}};
  api.newRun=(options={})=>{api.role('cb');const s=context.HRM_PAYROLL_ENGINE.createSampleRun(),p=context.HRM_PAYROLL_ENGINE.createSamplePolicy();api.form('pay-new',{period:s.period,paymentDate:s.paymentDate,legalEntityId:s.legalEntityId,payGroupId:s.payGroupId,policy:p.id+'@'+p.version,sourceSnapshotRef:s.sourceSnapshotRef,sourceApproved:'on',...options});return api.run();};
  api.calculate=()=>{const r=api.run();api.role('cb');api.click('pay-calculate',{id:r.id});return r;};
  api.publish=()=>{const r=api.run();if(r.status==='Draft')api.calculate();api.role('cb');api.click('pay-submit',{id:r.id});api.role('executive');api.click('pay-approve',{id:r.id});api.role('cb');api.click('pay-publish',{id:r.id});return r;};
  api.profileValues=(e,rid='')=>({employeeId:e.employeeId,runId:rid,regularSalary:e.regularSalary,overtimeSalaryBasis:e.overtimeSalaryBasis,scheduledMinutes:String(e.scheduledMinutes),paidMinutes:String(e.paidMinutes),otWeekday:String((e.overtimeMinutes||{}).WEEKDAY),otRest:String((e.overtimeMinutes||{}).WEEKLY_REST),otHoliday:String((e.overtimeMinutes||{}).PUBLIC_HOLIDAY),otNight:String((e.overtimeMinutes||{}).NIGHT),taxableAllowance:e.taxableAllowance,taxableBonus:e.taxableBonus,reimbursement:e.reimbursement,insuranceBase:e.insuranceBase,dependentCount:String(e.dependentCount),advanceRepayment:e.advanceRepayment,insuranceRegion:e.insuranceRegion,taxResidency:e.taxResidency,sourceSnapshotRef:e.sourceSnapshotRef,sourceApproved:e.sourceApproved?'on':'',reimbursementEvidenceRef:e.reimbursementEvidenceRef,advanceAuthorizationRef:e.advanceAuthorizationRef,effectiveFrom:'2026-12-16',reason:'Điều chỉnh thử nghiệm theo quyết định mẫu'});
  api.policyValues=p=>{const o={basePolicy:p.id+'@'+p.version,reason:'Giả định thử phiên bản mới',pitFrom:p.pit.effectiveFrom,pitTo:p.pit.effectiveTo,insuranceFrom:p.insurance.effectiveFrom,insuranceTo:p.insurance.effectiveTo,personalDeduction:p.pit.personalDeduction,dependentDeduction:p.pit.dependentDeduction,minBase:p.insurance.minBase,socialHealthCap:p.insurance.socialHealthCap,otTaxTreatment:p.pit.overtimeTaxTreatment};for(const k of ['I','II','III','IV'])o['cap'+k]=p.insurance.unemploymentCaps[k];for(const [k,v] of Object.entries(p.insurance.rates)){o[k+'Employee']=String(v.employeeBps/100);o[k+'Employer']=String(v.employerBps/100);}for(const [k,v] of Object.entries(p.overtime.dayRatesBps))o['ot'+k]=String(v/100);p.pit.bands.forEach((x,i)=>{o['rate'+i]=String(x.rateBps/100);if(x.upTo!==null)o['band'+i]=x.upTo;});return o;};
  return api;
}

test('PAY-WF-01: all actual routes render for all personas with M26 installed',()=>{
  const a=boot();
  for(const role of ['employee','manager','hr','executive','dpo','security']){a.role(role);for(const route of Object.keys(a.C.routeInfo))assert.doesNotMatch(a.route(route),/Không thể mở màn hình/);}
  a.role('cb');assert.match(a.route('payroll-internal'),/Chuẩn bị kỳ lương đầu tiên/);assert.match(a.route('salary-profiles'),/Sửa hồ sơ/);assert.match(a.route('payroll-policy'),/Chính sách tính lương/);assert.deepEqual(a.errors,[]);
});

test('PAY-WF-02: real calculation → submit → independent approval → publish → own payslip',()=>{
  const a=boot(),r=a.newRun();assert.equal(r.status,'Draft');a.calculate();assert.equal(r.result.ok,true);assert.equal(r.result.totals.netPay,'117101900');a.role('cb');a.click('pay-submit',{id:r.id});assert.equal(r.status,'Submitted');a.role('executive');a.click('pay-approve',{id:r.id});assert.equal(r.status,'Approved');assert.equal(r.approval.actorId,'E006');a.role('cb');a.click('pay-publish',{id:r.id});assert.equal(r.status,'Published');
  a.role('employee');assert.match(a.route('payslip'),/Mô phỏng xác thực thành công/);a.click('pay-slip-unlock',{id:r.id});assert.match(a.route('payslip'),/Nguyễn Minh Anh/);assert.match(a.route('payslip'),/Thực nhận/);a.click('pay-slip-download',{id:r.id});assert.equal(a.downloads.length,1);assert.match(a.downloads[0].text,/E001/);assert.doesNotMatch(a.downloads[0].text,/E002/);assert.equal(r.result.productionReady,false);
});

test('PAY-WF-03: duplicate run and duplicate submissions cannot create parallel ownership',()=>{
  const a=boot(),r=a.newRun();a.newRun();assert.equal(a.C.state.payrollInternal.runs.length,1);a.calculate();a.click('pay-submit',{id:r.id});a.click('pay-submit',{id:r.id});assert.equal(r.history.filter(x=>x.text==='Gửi duyệt kỳ lương').length,1);
});

test('PAY-WF-04: existing M25 external period blocks INTERNAL; internal period blocks legacy send',()=>{
  const a=boot();a.newRun({period:'2026-11'});assert.equal(a.C.state.payrollInternal.runs.length,0);
  const r=a.newRun();a.C.state.payroll.period=r.input.period;a.C.state.payroll.status='locked';a.role('executive');a.click('ops-payroll-send');assert.equal(a.C.state.payroll.status,'locked');assert.equal(a.C.state.payroll.batches.length,0);
  a.role('cb');a.click('pay-calculate',{id:r.id});assert.equal(r.status,'Draft');
});

test('PAY-WF-05: distinct legal entity / paygroup does not falsely collide; original M25 path survives',()=>{
  for(const scope of [{legalEntityId:'OTHER-ENTITY'},{payGroupId:'OTHER-GROUP'}]){const a=boot(),r=a.newRun();a.C.state.payroll.period=r.input.period;Object.assign(a.C.state.payroll,scope);a.C.state.payroll.status='locked';a.role('executive');a.click('ops-payroll-send');assert.equal(a.C.state.payroll.status,'sent');assert.equal(a.C.state.payroll.batches.length,1);a.calculate();assert.equal(r.result.ok,true);}
});

test('PAY-WF-06: identity guard blocks maker-checker circumvention even with executive role',()=>{
  const a=boot(),r=a.newRun();a.calculate();a.click('pay-submit',{id:r.id});a.role('executive');r.creatorId='E006';a.click('pay-approve',{id:r.id});assert.equal(r.status,'Submitted');assert.equal(r.approval,null);r.creatorId='E003';r.submittedBy='E006';a.click('pay-approve',{id:r.id});assert.equal(r.status,'Submitted');
});

test('PAY-WF-07: unsupported night overtime blocks full batch and cannot publish',()=>{
  const a=boot(),r=a.newRun(),e=r.input.employees[0];a.form('pay-profile',{...a.profileValues(e,r.id),otNight:'60'});a.calculate();assert.equal(r.result.ok,false);assert.equal(r.result.totals,null);a.click('pay-submit',{id:r.id});assert.equal(r.status,'Calculated');a.click('pay-publish',{id:r.id});assert.equal(r.publishedAt,null);assert.match(a.route('payroll-internal'),/Chưa thể gửi duyệt/);
});

test('PAY-WF-08: changing result or inputs after calculation invalidates submission or publication',()=>{
  const a=boot(),r=a.newRun();a.calculate();r.result.results[0].amounts.netPay='1';a.click('pay-submit',{id:r.id});assert.equal(r.status,'Calculated');
  const b=boot(),q=b.newRun();b.calculate();b.click('pay-submit',{id:q.id});b.role('executive');b.click('pay-approve',{id:q.id});q.input.employees[0].regularSalary='1';b.role('cb');b.click('pay-publish',{id:q.id});assert.equal(q.status,'Approved');assert.equal(q.publishedAt,null);
});

test('PAY-WF-09: correction clears approval, preserves published history, and swaps only at publication',()=>{
  const a=boot(),r=a.newRun();a.publish();const result=plain(r.result);a.form('pay-correct',{id:r.id,reason:'Bổ sung thưởng được xác nhận',policy:r.policySnapshot.id+'@'+r.policySnapshot.version});const revised=a.run();assert.equal(revised.input.revision,2);assert.equal(revised.status,'Draft');assert.equal(revised.approval,null);assert.equal(revised.result,null);assert.equal(r.status,'Published');const emp=revised.input.employees[0];a.form('pay-profile',{...a.profileValues(emp,revised.id),taxableBonus:'3000000'});assert.deepEqual(plain(r.result),result);a.role('employee');assert.match(a.route('payslip'),/V1/);a.role('cb');a.publish();assert.equal(r.status,'Superseded');assert.equal(revised.status,'Published');assert.deepEqual(plain(r.result),result);assert.notEqual(revised.result.totals.netPay,r.result.totals.netPay);a.role('employee');a.change('pay-slip-select',r.id);a.click('pay-slip-unlock',{id:r.id});assert.match(a.route('payslip'),/Phiếu lịch sử/);
});

test('PAY-WF-10: employee cannot enumerate other slips, approve, export batch, or edit profiles',()=>{
  const a=boot(),r=a.newRun();a.publish();a.role('employee');const before=plain(a.C.state.payrollInternal.profiles);a.click('pay-export',{id:r.id});assert.equal(a.downloads.length,0);a.form('pay-profile',{...a.profileValues(before[0]),regularSalary:'1'});assert.deepEqual(plain(a.C.state.payrollInternal.profiles),before);a.click('pay-approve',{id:r.id});assert.equal(r.status,'Published');a.role('dpo');a.click('pay-slip-unlock',{id:r.id});assert.notEqual(a.C.state.payrollInternal.slipAccess,'E004|'+r.id);assert.doesNotMatch(a.route('payslip'),/117[.\s]?101[.\s]?900/);
});

test('PAY-WF-11: CSV escapes malicious employee text and names are HTML escaped',()=>{
  const a=boot(),r=a.newRun();r.input.employees[0].employeeName='=HYPERLINK("https://example.invalid")';a.calculate();a.click('pay-export',{id:r.id});assert.equal(a.downloads.length,1);assert.match(a.downloads[0].text,/"'=HYPERLINK\(""https:\/\/example.invalid""\)"/);assert.equal(a.ctx.HRMPayrollInternal.csvCell('\t=1+1'),'"\'\t=1+1"');assert.equal(a.ctx.HRMPayrollInternal.csvCell(' +1'),'"\' +1"');r.input.employees[1].employeeName='<img src=x onerror=alert(1)>';assert.match(a.route('payroll-internal'),/&lt;img/);assert.doesNotMatch(a.route('payroll-internal'),/<img src=x/);
});

test('PAY-WF-12: changing a policy creates a pending immutable version; existing run retains original',()=>{
  const a=boot(),r=a.newRun(),p=a.C.state.payrollInternal.policies[0],old=plain(p),values=a.policyValues(p);a.form('pay-policy',{...values,personalDeduction:'16000000'});const newer=a.C.state.payrollInternal.policies[0];assert.equal(newer.version,2);assert.equal(newer.legalApprovalStatus,'PENDING_REVIEW');assert.deepEqual(plain(a.C.state.payrollInternal.policies[1]),old);assert.equal(r.policySnapshot.version,1);assert.equal(r.policySnapshot.pit.personalDeduction,old.pit.personalDeduction);assert.equal(newer.pit.personalDeduction,'16000000');a.calculate();assert.equal(r.result.ok,true);
});

test('PAY-WF-13: editing global profiles never changes existing run snapshots or allows frozen edits',()=>{
  const a=boot(),r=a.newRun(),global=a.C.state.payrollInternal.profiles[0];a.form('pay-profile',{...a.profileValues(global),regularSalary:'35000000'});assert.equal(global.regularSalary,'35000000');assert.notEqual(r.input.employees[0].regularSalary,'35000000');a.calculate();const frozen=plain(r.input.employees[0]);a.form('pay-profile',{...a.profileValues(r.input.employees[0],r.id),regularSalary:'1'});assert.deepEqual(plain(r.input.employees[0]),frozen);
});

test('PAY-WF-14: out-of-effective payment date and unconfirmed source produce explicit blocking errors',()=>{
  const a=boot(),r=a.newRun({paymentDate:'2027-01-10',sourceApproved:''});a.calculate();assert.equal(r.result.ok,false);a.click('pay-submit',{id:r.id});assert.equal(r.status,'Calculated');assert.ok(r.result.errors.length>0);assert.equal(r.result.totals,null);
});

test('PAY-WF-15: a return records reason; correction does not retain old approval or duplicate pending revision',()=>{
  const a=boot(),r=a.newRun();a.calculate();a.click('pay-submit',{id:r.id});a.role('executive');a.form('pay-return',{id:r.id,reason:'Kiểm tra lại thưởng quý'});assert.equal(r.status,'Calculated');assert.match(r.history.at(-1).text,/Kiểm tra lại thưởng quý/);a.role('cb');a.form('pay-correct',{id:r.id,reason:'Điều chỉnh theo trả lại',policy:r.policySnapshot.id+'@'+r.policySnapshot.version});assert.equal(a.run().status,'Draft');assert.equal(r.status,'Superseded');assert.equal(a.run().approval,null);a.form('pay-correct',{id:r.id,reason:'Không được tạo lại',policy:r.policySnapshot.id+'@'+r.policySnapshot.version});assert.equal(a.C.state.payrollInternal.runs.length,2);
});

test('PAY-WF-16: a second period paid in the same month cannot silently calculate PIT independently',()=>{
  // v1.2.1: kỳ 10/2026 nạp dữ liệu kỳ riêng (ATT-DEMO-202610-V1), không mượn mã công tháng 12.
  const seed=x=>{x.role('cb');const P=x.ctx.HRMPayrollPeriod,dec=P.ensure(x.C).periodInputs['2026-12'],lines=[];for(const [id,e] of Object.entries(dec)){for(const k of ['scheduledMinutes','paidMinutes','unpaidWorkingDays'])lines.push({sourceTxId:'ATT-DEMO-202610-'+id+'-'+k,employeeId:id,field:k,value:e.values[k]});lines.push({sourceTxId:'ATT-DEMO-202610-'+id+'-ref',employeeId:id,field:'sourceSnapshotRef',value:'ATT-DEMO-202610-V1'},{sourceTxId:'ATT-DEMO-202610-'+id+'-ok',employeeId:id,field:'sourceApproved',value:true});}assert.equal(P.importLines(x.C,'2026-10',lines).errors.length,0);};
  const oct={period:'2026-10',paymentDate:'2026-12-20',sourceSnapshotRef:'ATT-DEMO-202610-V1'};
  const a=boot(),december=a.newRun();a.publish();seed(a);a.newRun(oct);assert.equal(a.C.state.payrollInternal.runs.length,1);assert.equal(december.status,'Published');
  const b=boot();seed(b);const first=b.newRun(),second=b.newRun(oct);b.calculate();assert.equal(second.result.ok,true);b.click('pay-submit',{id:second.id});b.role('executive');b.click('pay-approve',{id:second.id});assert.equal(second.status,'Approved');b.role('cb');b.change('pay-run-select',first.id);b.publish();b.click('pay-publish',{id:second.id});assert.equal(second.status,'Approved');assert.equal(second.publishedAt,null);
});

test('PAY-WF-17: Submitted run remains identical after editing master profile and creating a policy',()=>{
  const a=boot(),r=a.newRun();a.calculate();a.click('pay-submit',{id:r.id});const frozen=plain({input:r.input,policy:r.policySnapshot,result:r.result});const s=a.C.state.payrollInternal;a.form('pay-profile',{...a.profileValues(s.profiles[0]),regularSalary:'35000000'});a.form('pay-policy',{...a.policyValues(s.policies[0]),personalDeduction:'16000000'});assert.deepEqual(plain({input:r.input,policy:r.policySnapshot,result:r.result}),frozen);assert.equal(r.status,'Submitted');a.role('executive');a.click('pay-approve',{id:r.id});a.role('cb');a.click('pay-publish',{id:r.id});assert.equal(r.status,'Published');assert.deepEqual(plain(r.result),frozen.result);
});

test('PAY-WF-18: latest published slip becomes default after replacement; old selection remains selectable history',()=>{
  const a=boot(),old=a.newRun();a.publish();a.role('employee');a.change('pay-slip-select',old.id);a.click('pay-slip-unlock',{id:old.id});assert.equal(a.C.state.payrollInternal.slipRunId,old.id);a.role('cb');a.form('pay-correct',{id:old.id,reason:'Điều chỉnh kiểm thử phiên bản',policy:old.policySnapshot.id+'@'+old.policySnapshot.version});const next=a.run();a.role('employee');assert.match(a.route('payslip'),new RegExp('value="'+old.id+'" selected'));a.role('cb');a.publish();a.role('employee');assert.match(a.route('payslip'),new RegExp('value="'+next.id+'" selected'));assert.equal(a.C.state.payrollInternal.slipAccess,null);a.change('pay-slip-select',old.id);a.click('pay-slip-unlock',{id:old.id});assert.match(a.route('payslip'),/Phiếu lịch sử đã được thay/);
});

test('PAY-WF-19: custom source snapshot is consistently propagated to each employee at creation',()=>{
  const a=boot(),r=a.newRun({sourceSnapshotRef:'ATT-DEMO-CUSTOM-V9'});assert.equal(r.input.sourceSnapshotRef,'ATT-DEMO-CUSTOM-V9');assert.ok(r.input.employees.every(e=>e.sourceSnapshotRef===r.input.sourceSnapshotRef));a.calculate();assert.equal(r.result.ok,true);
});

test('PAY-WF-20: salary, insurance, overtime and negative-net errors cannot become valid totals or exports',()=>{
  for(const update of [{regularSalary:'100'},{insuranceBase:'0'},{otNight:'60'},{advanceRepayment:'999999999'}]){const a=boot(),r=a.newRun();a.form('pay-profile',{...a.profileValues(r.input.employees[0],r.id),...update});a.calculate();assert.equal(r.result.ok,false,JSON.stringify(update));assert.equal(r.result.totals,null);assert.ok(r.result.results.some(x=>x.ok));a.click('pay-submit',{id:r.id});assert.equal(r.status,'Calculated');a.click('pay-export',{id:r.id});assert.equal(a.downloads.length,0);a.click('pay-publish',{id:r.id});assert.equal(r.publishedAt,null);}
});

test('PAY-WF-21: CSV is restricted to HR/executive; an own slip never exports another employee',()=>{
  const a=boot(),r=a.newRun();a.publish();for(const role of ['employee','manager','dpo','security']){a.role(role);a.click('pay-export',{id:r.id});}assert.equal(a.downloads.length,0);a.role('cb');a.click('pay-export',{id:r.id});a.role('executive');a.click('pay-export',{id:r.id});assert.equal(a.downloads.length,2);a.role('manager');a.click('pay-slip-unlock',{id:r.id});a.click('pay-slip-download',{id:r.id});assert.equal(a.downloads.length,3);assert.match(a.downloads.at(-1).text,/E002/);assert.doesNotMatch(a.downloads.at(-1).text,/E001|E005/);
});

test('PAY-WF-22: correction compares old/new/delta for gross, employee insurance, PIT and net',()=>{
  const a=boot(),old=a.newRun();a.publish();a.form('pay-correct',{id:old.id,reason:'Bổ sung thưởng kiểm tra đối chiếu',policy:old.policySnapshot.id+'@'+old.policySnapshot.version});const next=a.run();a.form('pay-profile',{...a.profileValues(next.input.employees[0],next.id),taxableBonus:'3000000'});a.calculate();const html=a.route('payroll-internal');assert.match(html,/Đối chiếu bản điều chỉnh/);assert.match(html,/Bản cũ V1/);assert.match(html,/Bản mới V2/);assert.match(html,/Chênh lệch/);assert.match(html,/Bảo hiểm người lao động/);assert.match(html,/Thuế TNCN tạm khấu trừ/);assert.equal(BigInt(next.result.totals.grossEarnings)-BigInt(old.result.totals.grossEarnings),1000000n);assert.match(html,/\+1\.000\.000/);assert.equal(old.status,'Published');
});

test('PAY-WF-23: employee question uses authenticated persona and publication, HR reply cannot edit money',()=>{
  const a=boot(),r=a.newRun();a.publish();const frozen=plain(r.result);a.role('employee');a.click('pay-slip-unlock',{id:r.id});a.form('pay-question',{runId:r.id,employeeId:'E005',publicationId:'FORGED',title:'Cần kiểm tra khoản thưởng',detail:'Tôi cần đối chiếu khoản thưởng của kỳ này.'});const q=a.C.state.payrollInternal.questions[0];assert.equal(q.employeeId,'E001');assert.equal(q.publicationId,r.publicationId);assert.equal(q.revision,1);a.role('cb');assert.match(a.route('payroll-internal'),/Cần kiểm tra khoản thưởng/);a.form('pay-question-reply',{id:q.id,response:'C&B đã kiểm tra và sẽ bổ sung theo bản điều chỉnh.',correctionRunId:''});assert.equal(q.status,'answered');assert.deepEqual(plain(r.result),frozen);a.form('pay-correct',{id:r.id,questionId:q.id,reason:'Điều chỉnh theo thắc mắc của nhân viên',policy:r.policySnapshot.id+'@'+r.policySnapshot.version});const revised=a.run();assert.equal(q.correctionRunId,revised.id);assert.equal(q.status,'in_review');assert.equal(revised.approval,null);assert.equal(r.status,'Published');a.form('pay-question-reply',{id:q.id,response:'Đã tạo bản điều chỉnh, cần tính và duyệt trước khi công bố.',correctionRunId:revised.id});a.role('employee');a.change('pay-slip-select',r.id);a.click('pay-slip-unlock',{id:r.id});assert.match(a.route('payslip'),/Đã tạo bản điều chỉnh, cần tính và duyệt/);assert.deepEqual(plain(r.result),frozen);
});

test('PAY-WF-24: a person without a published own row cannot create a question or spoof HR reply',()=>{
  const a=boot(),r=a.newRun();r.input.employees=r.input.employees.filter(e=>e.employeeId!=='E001');a.publish();a.role('employee');a.click('pay-slip-unlock',{id:r.id});a.form('pay-question',{runId:r.id,title:'Thử phiếu người khác',detail:'Không có E001 trong phạm vi kỳ này.'});assert.equal(a.C.state.payrollInternal.questions.length,0);a.role('manager');a.click('pay-slip-unlock',{id:r.id});a.form('pay-question',{runId:r.id,title:'Thắc mắc của E002',detail:'Tôi cần đối chiếu bản công của kỳ này.'});const q=a.C.state.payrollInternal.questions[0];assert.equal(q.employeeId,'E002');a.role('employee');a.form('pay-question-reply',{id:q.id,response:'Giả mạo phản hồi không được chấp nhận.',correctionRunId:''});assert.equal(q.response,null);
});

/* ---------- v1.2 Đợt 1 (đề xuất, chờ CCB): PAY-BUG-02, PAY-UX-03, PAY-UX-05 ---------- */
const toastCount=a=>(a.nodes.get('toast-root')?.children||[]).length;
test('V12-BUG02-01: 20.000 phút trên lịch 10.560 bị chặn đúng câu kèm giờ–phút, giữ giá trị, không thông báo nổi, không lưu',()=>{
  const a=boot(),r=a.newRun(),e=r.input.employees[0],before=plain(e),toasts=toastCount(a);
  a.form('pay-profile',{...a.profileValues(e,r.id),paidMinutes:'20000'});
  const last=a.ctx.HRMPayV12.lastErrors();
  assert.equal(last.errors.paidMinutes,'Công hưởng lương là 20.000 phút, vượt 9.440 phút so với lịch 10.560 phút. Kiểm tra lịch và phần làm thêm. (333 giờ 20 phút so với 176 giờ.)');
  assert.deepEqual(plain(e),before);assert.equal(toastCount(a),toasts,'không dùng thông báo nổi');assert.equal(r.history.filter(x=>/Sửa dữ liệu kỳ/.test(x.text)).length,0);
  a.click('pay-profile-edit',{id:e.employeeId,runId:r.id});const modal=a.nodes.get('modal-root').innerHTML;
  assert.match(modal,/Tối đa 10\.560 phút \(176 giờ\) theo lịch/);assert.doesNotMatch(modal,/name="paidMinutes"[^>]*\smin="/);assert.match(modal,/name="regularSalary" type="text" inputmode="numeric" value="30\.000\.000"/);
  a.form('pay-profile',{...a.profileValues(e,r.id),paidMinutes:'20000',dependentCount:'-1'});assert.deepEqual(Object.keys(a.ctx.HRMPayV12.lastErrors().errors).sort(),['dependentCount','paidMinutes']);
});
test('V12-BUG02-02: biên 0 / 10.559 / 10.560 lưu; 10.561 / 20.000 / trống / −1 / 1,5 bị chặn',()=>{
  for(const v of ['0','10559','10560','10.560']){const a=boot(),r=a.newRun(),e=r.input.employees[0];a.form('pay-profile',{...a.profileValues(e,r.id),paidMinutes:v});assert.equal(e.paidMinutes,Number(v.replace('.','')),v);assert.equal(a.ctx.HRMPayV12.lastErrors(),null,v);}
  for(const v of ['10561','20000','','-1','1,5','1.5']){const a=boot(),r=a.newRun(),e=r.input.employees[0];a.form('pay-profile',{...a.profileValues(e,r.id),paidMinutes:v});assert.equal(e.paidMinutes,10560,v);assert.ok(a.ctx.HRMPayV12.lastErrors().errors.paidMinutes,v);}
});
test('V12-BUG02-03: lịch 0 phút đi nhánh đặc biệt; tiền dạng 30.000.000 lưu 30000000; giá trị âm/sai báo đúng trường',()=>{
  const a=boot(),r=a.newRun(),e=r.input.employees[0];
  a.form('pay-profile',{...a.profileValues(e,r.id),scheduledMinutes:'0',paidMinutes:'0'});assert.match(a.ctx.HRMPayV12.lastErrors().errors.scheduledMinutes,/lịch đặc biệt/);assert.equal(e.scheduledMinutes,10560);
  a.form('pay-profile',{...a.profileValues(e,r.id),regularSalary:'31.000.000',taxableBonus:'2.500.000'});assert.equal(e.regularSalary,'31000000');assert.equal(e.taxableBonus,'2500000');
  a.form('pay-profile',{...a.profileValues(e,r.id),otWeekday:'-30',insuranceBase:'',reimbursement:'-5',advanceRepayment:'1,000'});
  assert.deepEqual(Object.keys(a.ctx.HRMPayV12.lastErrors().errors).sort(),['advanceRepayment','insuranceBase','otWeekday','reimbursement']);assert.equal(e.overtimeMinutes.WEEKDAY,120);
});
test('V12-TC06: sửa dữ liệu khi kỳ đang Nháp không tạo bản điều chỉnh',()=>{
  const a=boot(),r=a.newRun(),e=r.input.employees[0];a.form('pay-profile',{...a.profileValues(e,r.id),paidMinutes:'10000'});
  assert.equal(a.C.state.payrollInternal.runs.length,1);assert.equal(r.input.revision,1);assert.equal(r.status,'Draft');assert.equal(e.paidMinutes,10000);
});
test('V12-TC07: số liệu mẫu giữ nguyên sau chuyển đổi dữ liệu kỳ và lớp v1.2',()=>{
  const a=boot(),r=a.newRun();a.calculate();const t=r.result.totals,net=id=>r.result.results.find(x=>x.employeeId===id).amounts.netPay;
  assert.equal(t.grossEarnings,'135375000');assert.equal(t.netPay,'117101900');assert.equal(net('E001'),'29453864');assert.equal(net('E002'),'14973636');assert.equal(net('E005'),'72674400');
});
test('V12-UX03-01: Gửi duyệt / Duyệt / Công bố mở tóm tắt; nút ghi rõ bản và số phiếu; Hủy giữ nguyên',()=>{
  const a=boot(),r=a.newRun();a.calculate();a.rawClick('pay-submit',{id:r.id});let m=a.nodes.get('modal-root').innerHTML;
  assert.equal(r.status,'Calculated');for(const re of [/DEMO-VN/,/MONTHLY-DEMO/,/Kỳ 12\/2026/,/V1 · Đã tính/,/Số người/,/135\.375\.000/,/117\.101\.900/,/Ngày trả dự kiến/,/Bản đầu tiên của kỳ/,/Ngoại lệ còn mở/,/Biến động lớn/,/Sau khi xác nhận/,/>Gửi duyệt bản V1</,/data-action="app-close"/])assert.match(m,re);
  a.click('app-close');assert.equal(r.status,'Calculated');assert.equal(r.history.filter(x=>x.text==='Gửi duyệt kỳ lương').length,0);
  a.click('pay-submit',{id:r.id});assert.equal(r.status,'Submitted');a.role('executive');a.rawClick('pay-approve',{id:r.id});assert.match(a.nodes.get('modal-root').innerHTML,/>Duyệt bản V1</);
  a.click('pay-approve',{id:r.id});a.role('cb');a.rawClick('pay-publish',{id:r.id});m=a.nodes.get('modal-root').innerHTML;assert.match(m,/>Công bố 3 phiếu</);assert.match(m,/không chuyển tiền/);assert.equal(r.status,'Approved');
});
test('V12-UX03-02: dữ liệu đổi trong lúc xác nhận → từ chối, giữ trạng thái và báo phiên bản hiện tại',()=>{
  const a=boot(),r=a.newRun();a.calculate();a.rawClick('pay-submit',{id:r.id});const token=a.nodes.get('modal-root').innerHTML.match(/data-confirm="([^"]+)"/)[1].replace(/&amp;/g,'&');
  r.input.employees[0].taxableBonus='9999999';a.rawClick('pay-submit',{id:r.id,confirm:token});assert.equal(r.status,'Calculated');assert.equal(r.history.filter(x=>x.text==='Gửi duyệt kỳ lương').length,0);
  const last=a.nodes.get('toast-root').children.at(-1);assert.match(last.innerHTML,/đã thay đổi trong lúc xác nhận[\s\S]*Bản hiện tại: V1 · Đã tính/);
});
test('V12-UX03-03: bấm xác nhận hai lần → một kết quả, một sự kiện; Trả lại nêu người nhận',()=>{
  const a=boot(),r=a.newRun();a.calculate();a.rawClick('pay-submit',{id:r.id});const token=a.nodes.get('modal-root').innerHTML.match(/data-confirm="([^"]+)"/)[1].replace(/&amp;/g,'&');
  a.rawClick('pay-submit',{id:r.id,confirm:token});a.rawClick('pay-submit',{id:r.id,confirm:token});assert.equal(r.status,'Submitted');assert.equal(r.history.filter(x=>x.text==='Gửi duyệt kỳ lương').length,1);assert.equal(a.C.state.audit.filter(x=>x.action==='Gửi duyệt lương').length,1);
  a.role('executive');a.click('pay-return',{id:r.id});assert.match(a.nodes.get('modal-root').innerHTML,/Gửi trả về: <strong>Đặng Ngọc Mai<\/strong> \(người lập bảng\)/);
});
test('V12-UX05: không còn “Tổng thu nhập thu nhập”; câu hoàn chi theo bản sửa ở màn Nhân sự, Điều hành và phiếu nhân viên',()=>{
  const a=boot(),r=a.newRun();a.publish();const htmls=[];
  for(const role of ['cb','executive']){a.role(role);htmls.push(a.route('payroll-internal'));a.click('pay-detail',{id:r.id,employeeId:'E001'});htmls.push(a.nodes.get('modal-root').innerHTML);}
  a.role('employee');a.click('pay-slip-unlock',{id:r.id});htmls.push(a.route('payslip'));
  for(const html of htmls)assert.doesNotMatch(html,/Tổng thu nhập thu nhập|gross thu nhập/i);
  assert.ok(htmls.some(x=>x.includes('Cộng vào số tiền chuyển cho nhân viên; không nằm trong Tổng thu nhập và không thuộc thu nhập chịu thuế ở bộ mẫu')));
});
