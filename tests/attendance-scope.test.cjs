'use strict';
// v1.2.1 P0 · Lớp dữ liệu công theo chủ sở hữu và mục đích đọc (attendance-scope.js). Chạy trên mã đã build với bộ điều phối thật.
// They verify workflow correctness; a VM DOM is not evidence of browser accessibility.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {webcrypto} = require('node:crypto');
const dist = path.join(__dirname,'..','dist');
const plain = x => JSON.parse(JSON.stringify(x));

function boot(seed) {
  const nodes=new Map(),listeners={},errors=[],storage=new Map(seed||[]),downloads=[];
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
const mainOf=html=>{const i=html.indexOf('<main');return i<0?html:html.slice(i);};
const today=a=>mainOf(a.route('attendance'));
const E001_LEAK=/08:27|Nguyễn Minh Anh|Minh Anh|E001/;

test('HOT-01: E003, E008, E006 mở Hôm nay (thẳng, qua Tổng quan, sau tải lại) không thấy công của E001',()=>{
  const a=boot();
  for(const role of ['hr','cb','executive']){
    a.role(role);assert.doesNotMatch(today(a),E001_LEAK,role+' mở thẳng');
    a.ctx.location.hash='#/tong-quan?tab=toi';a.C.render();const cell=(mainOf(a.nodes.get('app').innerHTML).match(/Ca hôm nay[\s\S]*?<\/small>/)||[''])[0];assert.ok(cell,role+' có ô Ca hôm nay');assert.doesNotMatch(cell,E001_LEAK,role+' Tổng quan');
    assert.doesNotMatch(today(a),/Đang xem/,role+' không có dải Đang xem');
  }
  a.C.save();const stored=a.storage.get('peopleos-upg11-v1');  const c=boot([['peopleos-upg11-v1',stored]]);assert.ok(c.C.state.attendanceBook,'đọc lại từ bộ nhớ');c.role('cb');assert.doesNotMatch(today(c),E001_LEAK,'sau tải lại');
});
test('HOT-03: bốn trạng thái của Hôm nay theo dữ liệu mẫu; E001 giữ nguyên luồng cá nhân',()=>{
  const a=boot();
  a.role('hr');let html=today(a);assert.match(html,/data-today-state="recorded"/);assert.match(html,/09:12/);
  a.role('cb');html=today(a);assert.match(html,/data-today-state="no_schedule"/);assert.match(html,/Bạn chưa có lịch làm việc hôm nay/);assert.match(html,/data-action="app-go" data-route="payroll"[^>]*>Mở Đối soát kỳ công/);
  a.role('executive');html=today(a);assert.match(html,/data-today-state="unlinked"/);assert.match(html,/chưa liên kết hồ sơ nhân sự/);
  a.role('manager');html=today(a);assert.match(html,/data-today-state="scheduled"/);assert.match(html,/08:30–17:30/);
  for(const role of ['hr','cb','executive','manager'])assert.doesNotMatch((a.role(role),today(a)),/ops-check(in|out)|ops-correction|ops-attendance-source/,role);
  a.role('employee');html=today(a);assert.match(html,/08:27/);assert.match(html,/data-action="ops-checkout"/);assert.match(html,/Yêu cầu sửa công/);
  a.role('hr');a.ctx.location.hash='#/tong-quan?tab=toi';a.C.render();assert.match(a.nodes.get('app').innerHTML,/09:00–18:00<\/strong><small>Ca Hành chính linh hoạt · Đã vào ca lúc 09:12/);
});
test('HOT-04: đối soát cần C&B + phân công; thu hồi là mất quyền; HR Admin, Điều hành, xuất dữ liệu bị từ chối; nhật ký không có giờ công',()=>{
  const a=boot(),A=a.ctx.HRMAttendanceScope;
  a.role('cb');let r=A.read(a.C,'E001','reconcile');assert.equal(r.ok,true);assert.equal(r.anyRecord.inTime,'08:27');
  r.anyRecord.inTime='00:00';assert.equal(a.C.state.attendance.inTime,'08:27','trả bản sao');
  assert.equal(A.read(a.C,'E003','reconcile').ok,false,'ngoài nhóm được phân công');
  assert.equal(A.read(a.C,'E001','export').ok,false);
  A.revoke(a.C,'RA-DEMO-01');assert.equal(A.read(a.C,'E001','reconcile').ok,false);
  for(const role of ['hr','executive']){a.role(role);for(const p of ['reconcile','self','export'])assert.equal(A.read(a.C,'E001',p).ok,false,role+' '+p);}
  a.role('manager');assert.equal(A.read(a.C,'E001','approval').ok,true);a.role('executive');assert.equal(A.read(a.C,'E001','approval').ok,false);
  const log=a.C.state.attendanceAccessLog;assert.ok(log.length>=8);
  for(const x of log){assert.deepEqual(Object.keys(x).sort(),['at','by','purpose','result','target']);const {at,...rest}=x;assert.doesNotMatch(JSON.stringify(rest),/\d{1,2}:\d{2}|₫|inTime|outTime|minutes/);}
  assert.ok(log.some(x=>x.result==='denied'&&x.by==='E003'));assert.ok(log.some(x=>x.result==='allowed'&&x.by==='E008'&&x.purpose==='reconcile'));
});
test('HOT-02: đổi tài khoản liên tục E001→E008→E003→E006→E001, nội dung ngay sau khi đổi là của tài khoản mới',()=>{
  const a=boot(),seq=[['employee',/08:27/],['cb',/Bạn chưa có lịch làm việc hôm nay/],['hr',/09:12/],['executive',/chưa liên kết hồ sơ nhân sự/],['employee',/08:27/]];
  for(const [role,re] of seq){a.role(role);a.click('app-role',{role});const html=today(a);assert.match(html,re,role);if(role!=='employee')assert.doesNotMatch(html,E001_LEAK,role);}
});
test('P0-SCOPE: dải “Đang xem” bỏ khỏi Hôm nay, vẫn còn ở Nghỉ phép và Ghi thời gian cho người xử lý',()=>{
  const a=boot();a.role('cb');
  a.ctx.location.hash='#/lich-lam-viec?bang=hom-nay';a.C.render();assert.doesNotMatch(a.nodes.get('app').innerHTML,/Đang xem: Nguyễn Minh Anh/);
  a.ctx.location.hash='#/lich-lam-viec?bang=nghi-phep';a.C.render();assert.match(a.nodes.get('app').innerHTML,/Đang xem: Nguyễn Minh Anh \(E001\)/);
});
