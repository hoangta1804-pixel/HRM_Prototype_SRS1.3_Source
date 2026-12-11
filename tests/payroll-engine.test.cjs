'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const engine=(()=>{const m={exports:{}};new Function('module','exports',require('../scripts/inline-sources.cjs').script('payroll-engine.js'))(m,m.exports);return m.exports;})();
const vectors=require('../docs/payroll-golden-vectors.json');
const clone=x=>JSON.parse(JSON.stringify(x));
function merge(target,patch){
  if(patch===null||Array.isArray(patch)||typeof patch!=='object')return clone(patch);
  const out={...target};
  for(const [key,value]of Object.entries(patch))out[key]=value!==null&&!Array.isArray(value)&&typeof value==='object'?merge(out[key]||{},value):clone(value);
  return out;
}
function sample(){return {employee:engine.createSampleRun().employees[0],policy:engine.createSamplePolicy()};}
for(const vector of vectors.goldenVectors){
  test(vector.id+' '+vector.label,()=>{
    const {employee,policy}=sample();
    const actual=engine.calculateEmployee(merge(employee,vector.employeeOverrides||{}),merge(policy,vector.policyOverrides||{}));
    assert.equal(actual.ok,true,JSON.stringify(actual.errors));
    for(const [key,value]of Object.entries(vector.expectedAmounts))assert.equal(actual.amounts[key],value,vector.id+' '+key+' — '+vector.arithmetic);
    assert.equal(actual.productionReady,false);
    assert.equal(actual.demo,true);
    assert(actual.warnings.some(w=>w.code==='DEMO_POLICY'));
  });
}
for(const vector of vectors.errorVectors){
  test(vector.id+' chặn '+vector.expectedError,()=>{
    const base=sample();
    let policy=vector.policyNull?null:merge(base.policy,vector.policyOverrides||{});
    let actual;
    if(vector.kind==='batch'){
      let run=merge(engine.createSampleRun(),vector.runOverrides||{});
      if(vector.duplicateFirstEmployee)run.employees.push(clone(run.employees[0]));
      if(vector.firstEmployeeOverrides)run.employees[0]=merge(run.employees[0],vector.firstEmployeeOverrides);
      if(vector.runNull)run=null;
      actual=engine.calculateBatch(run,policy);
      assert.equal(actual.totals,null);
    }else{
      let employee=merge(base.employee,vector.employeeOverrides||{});
      for(const k of vector.omitEmployeeFields||[])delete employee[k];
      if(vector.employeeNull)employee=null;
      actual=engine.calculateEmployee(employee,policy);
    }
    assert.equal(actual.ok,false,vector.id);
    if(vector.expectedDamageCap)assert.equal(actual.damageDeductionCap,vector.expectedDamageCap,vector.arithmetic);
    assert(actual.errors.some(e=>e.code===vector.expectedError),vector.id+' '+JSON.stringify(actual.errors));
  });
}
test('PAY-B01 tổng ba nhân viên bằng golden độc lập',()=>{
  const b=engine.calculateBatch(engine.createSampleRun(),engine.createSamplePolicy());
  assert.equal(b.ok,true,JSON.stringify(b.errors));
  assert.equal(b.employeeCount,3);
  for(const [k,v]of Object.entries(vectors.batchGolden))if(k!=='employeeCount')assert.equal(b.totals[k],v,k);
  assert.deepEqual(b.results.map(r=>r.employeeName),['Nguyễn Minh Anh','Trần Anh Thư','Vũ Đức Minh']);
});
test('PAY-B02 một nhân viên lỗi chặn tổng batch, không cộng thiếu người',()=>{
  const r=engine.createSampleRun();r.employees[1].insuranceBase='';
  const b=engine.calculateBatch(r,engine.createSamplePolicy());
  assert.equal(b.ok,false);assert.equal(b.totals,null);assert.equal(b.results.length,3);
  assert(b.errors.some(x=>x.employeeId==='E002'&&x.code==='MONEY_INVALID'));
});
test('PAY-B03 cùng input cho cùng output và không thay đổi input',()=>{
  const r=engine.createSampleRun(),p=engine.createSamplePolicy();
  const oldRun=clone(r),oldPolicy=clone(p);
  function freeze(o){if(o&&typeof o==='object'){Object.values(o).forEach(freeze);Object.freeze(o);}return o;}
  freeze(r);freeze(p);
  assert.deepEqual(engine.calculateBatch(r,p),engine.calculateBatch(r,p));
  assert.deepEqual(r,oldRun);assert.deepEqual(p,oldPolicy);
});
test('PAY-B04 canonical JSON ổn định và thứ tự array được giữ',()=>{
  assert.equal(engine.canonicalize({z:3,a:[{b:2,a:1},true,null]}),'{"a":[{"a":1,"b":2},true,null],"z":3}');
  assert.equal(engine.canonicalize({a:1,b:2}),engine.canonicalize({b:2,a:1}));
});
test('PAY-B05 input không phải JSON trả lỗi rõ; canonicalize từ chối',()=>{
  for(const value of [undefined,BigInt(1),NaN,Infinity,Symbol('x'),new Date('2026-12-03')]){
    const {employee,policy}=sample();employee.extra=value;
    assert.equal(engine.calculateEmployee(employee,policy).ok,false);
    assert(engine.calculateEmployee(employee,policy).errors.some(e=>e.code==='JSON_INPUT_INVALID'));
    assert.throws(()=>engine.canonicalize({value}),TypeError);
  }
  const cyclic={};cyclic.self=cyclic;assert.throws(()=>engine.canonicalize(cyclic),TypeError);
  assert.throws(()=>engine.canonicalize(new Array(2)),TypeError);
});
test('PAY-B06 PIT chọn ngày trả tiền; bảo hiểm chọn insuranceMonth',()=>{
  const {employee,policy}=sample();employee.period='2026-11';employee.insuranceMonth='2026-12';employee.paymentDate='2026-12-25';
  assert.equal(engine.calculateEmployee(employee,policy).ok,true);
  employee.insuranceMonth='2026-06';
  assert(engine.calculateEmployee(employee,policy).errors.some(e=>e.code==='PERIOD_POLICY_NOT_EFFECTIVE'&&e.field==='insuranceMonth'));
});
test('PAY-B07 không lấy gross prorated làm cơ sở bảo hiểm',()=>{
  const {employee,policy}=sample();employee.paidMinutes=5280;employee.unpaidWorkingDays=11;employee.overtimeMinutes.WEEKDAY=0;
  const x=engine.calculateEmployee(employee,policy);
  assert.equal(x.amounts.regularPay,'15000000');assert.equal(x.amounts.employeeInsurance,'3150000');
  assert.equal(x.insuranceBreakdown.find(r=>r.code==='SI').declaredBase,'30000000');
});
test('PAY-B08 trần BHTN và BHXH đúng tại biên và một đồng vượt',()=>{
  const {employee,policy}=sample();employee.insuranceBase='50600001';
  const x=engine.calculateEmployee(employee,policy);
  assert.equal(x.insuranceBreakdown.find(r=>r.code==='SI').base,'50600000');
  assert.equal(x.insuranceBreakdown.find(r=>r.code==='UI').base,'50600001');
  employee.insuranceBase='106200001';
  assert.equal(engine.calculateEmployee(employee,policy).insuranceBreakdown.find(r=>r.code==='UI').base,'106200000');
});
test('PAY-B09 mọi hồ sơ bảo hiểm đặc biệt bị chặn độc lập',()=>{
  for(const field of ['extendedSickLeave','maternityLeave','retired','multipleEmployments','specialInsuranceProfile']){
    const {employee,policy}=sample();employee[field]=true;employee.insuranceExemptionRef='EXPLICIT-REF';
    assert(engine.calculateEmployee(employee,policy).errors.some(e=>e.code==='INSURANCE_SPECIAL_CASE_UNSUPPORTED'&&e.field===field));
  }
});
test('PAY-B10 số âm net được giải thích, không âm thầm kẹp về0',()=>{
  const {employee,policy}=sample();employee.advanceRepayment='100000000';
  const x=engine.calculateEmployee(employee,policy);
  assert.equal(x.ok,false);assert.equal(x.amounts.netPay,'-69546136');assert(x.errors.some(e=>e.code==='NEGATIVE_NET_PAY'));
});
test('PAY-B11 đổi status không biến kết quả thành production',()=>{
  const r=engine.createSampleRun(),p=engine.createSamplePolicy();p.status='APPROVED';p.legalApprovalStatus='APPROVED';p.legalApprovalRef='DEMO-REF-NOT-ACTUAL-APPROVAL';
  const b=engine.calculateBatch(r,p);assert.equal(b.ok,true);assert.equal(b.productionReady,false);
  r.purpose='PRODUCTION';assert(engine.calculateBatch(r,p).errors.some(e=>e.code==='PRODUCTION_GATE_BLOCKED'));
});
test('PAY-B12 browser UMD dùng cùng hàm và số liệu với Node',()=>{
  const context={};vm.createContext(context);
  vm.runInContext(require('../scripts/inline-sources.cjs').script('payroll-engine.js'),context);
  const browser=context.HRM_PAYROLL_ENGINE;assert(browser);
  const b=browser.calculateBatch(browser.createSampleRun(),browser.createSamplePolicy());
  assert.equal(b.ok,true);assert.equal(b.totals.netPay,'117101900');
});
test('PAY-B13 zero được chấp nhận tường minh, trường tiền thiếu không thay bằngzero',()=>{
  const {employee,policy}=sample();employee.taxableAllowance='0';
  assert.equal(engine.calculateEmployee(employee,policy).ok,true);
  delete employee.taxableAllowance;
  assert(engine.calculateEmployee(employee,policy).errors.some(e=>e.code==='MONEY_INVALID'&&e.field==='taxableAllowance'));
});
test('PAY-B14 đối soát các tổng kế toán với từng dòng hợp lệ',()=>{
  const b=engine.calculateBatch(engine.createSampleRun(),engine.createSamplePolicy());
  for(const r of b.results){
    const a=r.amounts,n=k=>BigInt(a[k]);
    assert.equal(n('netPay'),n('grossEarnings')+n('reimbursement')-n('employeeInsurance')-n('pit')-n('advanceRepayment')-n('damageDeduction')-n('otherDeduction'));
    assert.equal(n('employerCost'),n('grossEarnings')+n('reimbursement')+n('employerInsurance'));
    assert.equal(r.insuranceBreakdown.reduce((s,x)=>s+BigInt(x.employee),0n),n('employeeInsurance'));
    assert.equal(r.taxBands.reduce((s,x)=>s+BigInt(x.tax),0n),n('pit'));
  }
});
