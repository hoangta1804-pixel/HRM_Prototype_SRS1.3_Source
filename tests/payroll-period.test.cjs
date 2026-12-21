'use strict';
// v1.2.1 · PAY-UX-04 · Tách Dữ liệu kỳ khỏi Hồ sơ lương (payroll-period-data.js). Engine không đổi.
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
const P=a=>a.ctx.HRMPayrollPeriod;
const lastToast=a=>(a.nodes.get('toast-root').children.at(-1)||{}).innerHTML||'';

test('PERIOD-MIG-01: chuyển đổi một lần — chạy thử không đổi dữ liệu, báo cáo cân, chạy lại không nhân đôi, hoàn tác được',()=>{
  const a=boot();a.role('cb');const raw=a.ctx.HRMPayrollInternal.init(a.C);const before=plain(raw.profiles);
  // init gốc chưa chuyển đổi: chạy thử trước
  const dry=P(a).migrate(a.C,{dryRun:true});assert.equal(dry.dryRun,true);assert.equal(dry.balanced,true);assert.deepEqual(plain(raw.profiles),before);assert.equal(raw.periodInputs,undefined);
  assert.deepEqual(plain(dry.before['2026-12']),{people:3,minutes:10560+120+9600+10560,money:String(2000000+500000+1000000+5000000)});
  const rep=P(a).migrate(a.C);assert.equal(rep.balanced,true);assert.equal(Object.keys(raw.periodInputs['2026-12']).length,3);assert.equal(raw.periodInputs['2026-12'].E001.origin,'MIGRATED');assert.equal(raw.periodInputs['2026-12'].E001.status,'CONFIRMED');
  assert.ok(raw.profiles.every(p=>!('paidMinutes' in p)&&!('taxableBonus' in p)&&!('sourceSnapshotRef' in p)&&p.effectiveFrom==='2026-01-01'));
  assert.equal(P(a).migrate(a.C).alreadyDone,true);assert.equal(Object.keys(raw.periodInputs['2026-12']).length,3);
  assert.equal(P(a).rollback(a.C),true);assert.deepEqual(plain(raw.profiles),before);assert.equal(raw.periodInputs['2026-12'],undefined);
});
test('PERIOD-MIG-02: dòng không đọc được kỳ vào migrationPending; không chạm kỳ đã tạo',()=>{
  const a=boot();a.role('cb');const raw=a.ctx.HRMPayrollInternal.init(a.C);raw.profiles[1].sourceSnapshotRef='MANUAL-REF';
  raw.runs.push({id:'X',input:{employees:[]},status:'Published'});const runs=JSON.stringify(raw.runs);
  const rep=P(a).migrate(a.C);assert.equal(rep.balanced,true);assert.equal(raw.migrationPending.length,1);assert.equal(raw.migrationPending[0].employeeId,'E002');assert.equal(raw.periodInputs['2026-12'].E002,undefined);assert.equal(JSON.stringify(raw.runs),runs);
});
test('HOT-05: kỳ 01/2027 không mang phát sinh tháng 12; từ chối mã công kỳ khác; kỳ chưa có nguồn để trống phút và chặn tính',()=>{
  const a=boot(),s=a.ctx.HRM_PAYROLL_ENGINE.createSampleRun(),p=a.ctx.HRM_PAYROLL_ENGINE.createSamplePolicy();a.role('cb');
  const values={period:'2027-01',paymentDate:'2027-01-25',legalEntityId:s.legalEntityId,payGroupId:s.payGroupId,policy:p.id+'@'+p.version,sourceApproved:'on'};
  a.form('pay-new',{...values,sourceSnapshotRef:'ATT-DEMO-202612-V1'});assert.equal((a.C.state.payrollInternal.runs||[]).length,0);
  assert.match(lastToast(a),/Mã bản công ATT-DEMO-202612-V1 thuộc kỳ 12\/2026, không dùng cho kỳ 01\/2027/);
  a.form('pay-new',{...values,sourceSnapshotRef:'ATT-DEMO-202701-V1'});const r=a.C.state.payrollInternal.runs[0];assert.equal(r.input.period,'2027-01');assert.equal(r.status,'Draft');
  for(const e of r.input.employees){assert.equal(e.paidMinutes,null);assert.equal(e.scheduledMinutes,null);assert.equal(e.taxableBonus,'0');assert.equal(e.reimbursement,'0');assert.equal(e.advanceRepayment,'0');assert.equal(e.overtimeMinutes.WEEKDAY,0);assert.equal(e.sourceApproved,false);assert.equal(e.sourceSnapshotRef,'');}
  assert.equal(r.input.sourceApproved,false);assert.match(a.route('payroll-internal'),/Chưa có nguồn công/);
  a.click('pay-calculate',{id:r.id});assert.equal(r.status,'Draft');assert.equal(r.result,null);assert.match(lastToast(a),/Chưa có nguồn công cho 3 người[\s\S]*Dừng ở Chuẩn bị/);
  // Có nguồn nhưng chính sách mẫu không phủ kỳ 01/2027 → dừng ở Chuẩn bị, không tự kéo dài chính sách.
  for(const e of r.input.employees)Object.assign(e,{scheduledMinutes:10560,paidMinutes:10560,sourceSnapshotRef:'ATT-DEMO-202701-V1',sourceApproved:true});
  a.click('pay-calculate',{id:r.id});assert.equal(r.status,'Draft');assert.match(lastToast(a),/không phủ kỳ 01\/2027\. Dừng ở Chuẩn bị; không tự kéo dài chính sách mẫu/);
});
test('PERIOD-PROFILE-01: hồ sơ lương chỉ còn dữ liệu dài hạn; mỗi lần lưu là phiên bản mới, bắt buộc lý do, chặn chồng thời gian',()=>{
  const a=boot();a.role('cb');let html=a.route('salary-profiles');assert.doesNotMatch(html,/Công hưởng \/ lịch|Nguồn công/);assert.match(html,/Sửa hồ sơ/);assert.match(html,/Dữ liệu kỳ/);
  a.click('pay-profile-edit',{id:'E001'});const m=a.nodes.get('modal-root').innerHTML;assert.match(m,/name="effectiveFrom"/);assert.match(m,/name="reason"/);assert.doesNotMatch(m,/name="paidMinutes"|name="taxableBonus"|name="reimbursement"|name="otWeekday"/);
  const p=a.C.state.payrollInternal.profiles[0],base={employeeId:'E001',runId:'',mode:'long',regularSalary:'24.000.000',overtimeSalaryBasis:'24000000',taxableAllowance:'1000000',insuranceBase:'24000000',insuranceRegion:'I',taxResidency:'RESIDENT',dependentCount:'1'};
  a.form('pay-profile',{...base,effectiveFrom:'2026-12-16',reason:''});assert.equal(p.regularSalary,'30000000');assert.ok(a.ctx.HRMPayV12.lastErrors().errors.reason);
  a.form('pay-profile',{...base,effectiveFrom:'2026-12-16',reason:'Quyết định tăng lương mẫu QĐ-01'});assert.equal(p.regularSalary,'24000000');assert.equal(p.effectiveFrom,'2026-12-16');assert.equal(p.version,2);assert.equal(p.history[0].effectiveTo,'2026-12-15');assert.equal(p.history[0].values.regularSalary,'30000000');
  a.form('pay-profile',{...base,regularSalary:'25000000',effectiveFrom:'2026-12-10',reason:'Thử ngày chồng lên phiên bản hiện tại'});assert.equal(p.regularSalary,'24000000');assert.match(a.ctx.HRMPayV12.lastErrors().errors.effectiveFrom,/chồng thời gian/);
  assert.equal(P(a).versionAt(p,'2026-12-01').regularSalary,'30000000');assert.equal(P(a).versionAt(p,'2026-12-16').regularSalary,'24000000');
});
test('HOT-06: phân đoạn lương theo phiên bản — 20 triệu từ 01/12, 24 triệu từ 16/12, ngày 16 thuộc bản mới; engine tính 22.000.000',()=>{
  const a=boot();a.role('cb');P(a).ensure(a.C);const p=a.C.state.payrollInternal.profiles[0];
  Object.assign(p,{regularSalary:'20000000',effectiveFrom:'2026-12-01'});assert.equal(P(a).saveVersion(a.C,p,{regularSalary:'24000000'},'2026-12-16','Quyết định tăng lương mẫu'),null);
  assert.match(P(a).saveVersion(a.C,p,{regularSalary:'26000000'},'2026-12-16','Trùng ngày'),/chồng thời gian/);
  const days=[];for(let d=1;d<=30;d++){const date='2026-12-'+String(d).padStart(2,'0'),w=new Date(date+'T12:00:00Z').getUTCDay();if(w&&w<6)days.push({date,minutes:480});}
  assert.equal(days.length,22);const seg=P(a).salarySegments(p,days);
  assert.deepEqual(plain(seg),[{startDate:'2026-12-01',endDate:'2026-12-15',monthlySalary:'20000000',paidMinutes:5280},{startDate:'2026-12-16',endDate:'2026-12-31',monthlySalary:'24000000',paidMinutes:5280}]);
  const e=a.ctx.HRM_PAYROLL_ENGINE.createSampleRun().employees[0];Object.assign(e,{regularSalary:'24000000',salarySegments:seg,scheduledMinutes:10560,paidMinutes:10560});e.overtimeMinutes.WEEKDAY=0;
  const out=a.ctx.HRM_PAYROLL_ENGINE.calculateEmployee(e,a.ctx.HRM_PAYROLL_ENGINE.createSamplePolicy());assert.equal(out.ok,true,JSON.stringify(out.errors));assert.equal(out.amounts.regularPay,'22000000');
});
test('HOT-07: nhập cùng chứng từ hai lần không ghi nhận lần hai; chuyển đổi lại không đổi V2 12/2026; hoàn tác được',()=>{
  const a=boot(),r=a.newRun();a.publish();a.form('pay-correct',{id:r.id,reason:'Bản điều chỉnh kiểm tra HOT-07',policy:r.policySnapshot.id+'@'+r.policySnapshot.version});const v2=a.run();a.calculate();a.publish();
  assert.equal(v2.status,'Published');assert.equal(v2.result.totals.netPay,'117101900');const frozen=JSON.stringify(v2);
  const lines=[{sourceTxId:'BONUS-2027-01-E001',employeeId:'E001',field:'taxableBonus',value:'1.500.000'},{sourceTxId:'OT-2027-01-E001',employeeId:'E001',field:'ot.WEEKDAY',value:60}];
  let res=P(a).importLines(a.C,'2027-01',lines);assert.equal(res.added,2);assert.equal(res.duplicates,0);
  res=P(a).importLines(a.C,'2027-01',lines);assert.equal(res.added,0);assert.equal(res.duplicates,2);
  const e=a.C.state.payrollInternal.periodInputs['2027-01'].E001;assert.equal(e.values.taxableBonus,'1500000');assert.equal(e.origin,'IMPORT');assert.equal(e.lines.length,2);
  res=P(a).importLines(a.C,'2027-01',[{sourceTxId:'BAD-1',employeeId:'E001',field:'sourceSnapshotRef',value:'ATT-DEMO-202612-V1'},{sourceTxId:'BAD-2',employeeId:'E999',field:'paidMinutes',value:1},{sourceTxId:'BAD-3',employeeId:'E001',field:'paidMinutes',value:'-1'}]);assert.equal(res.errors.length,3);assert.equal(res.errors[0].row,1);
  a.change('pay-run-select',r.id);a.change('pay-run-select',v2.id);
  P(a).rollback(a.C);P(a).migrate(a.C);assert.equal(JSON.stringify(v2),frozen);assert.equal(v2.result.results.length,3);assert.equal(v2.result.totals.netPay,'117101900');
});
