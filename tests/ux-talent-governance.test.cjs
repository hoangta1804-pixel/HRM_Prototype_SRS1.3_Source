'use strict';

// Runs the shipped talent/governance modules. The context below only supplies
// UI/persistence surfaces; all filters, guards and transitions come from dist/.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const copy = value => JSON.parse(JSON.stringify(value));
const h = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function boot(role = 'employee') {
  const ctx = vm.createContext({console, Date, Intl, Math, structuredClone});
  ctx.window = ctx;
  for (const file of ['talent.js','governance.js']) {
    vm.runInContext(require('../scripts/inline-sources.cjs').script(file), ctx, {filename:file});
  }
  const users = {
    employee:{id:'E001',name:'Nguyễn Minh Anh',role:'employee'},
    manager:{id:'E002',name:'Trần Anh Thư',role:'manager'},
    hr:{id:'E003',name:'Lê Hoàng Lan',role:'hr'},
    dpo:{id:'E004',name:'Phụ trách bảo vệ dữ liệu',role:'dpo'},
    security:{id:'E005',name:'Phụ trách bảo mật',role:'security'},
    executive:{id:'E006',name:'Điều hành',role:'executive'},
  };
  const C = {
    state:{...copy(ctx.HRMTalent.defaults),...copy(ctx.HRMGov.defaults),requests:[],audit:[],tasks:[]},
    user:()=>users[role], roleLabel:value=>value, h,
    today:'2026-12-03', date:value=>value || '—', money:value=>String(value),
    icon:()=>'<svg></svg>',
    badge:(label,tone='neutral')=>`<span class="badge ${tone}">${h(label)}</span>`,
    button:(label,action,attrs={},variant='primary')=>`<button type="button" class="btn btn-${variant}" data-action="${h(action)}" ${Object.entries(attrs).map(([key,value])=>key==='disabled'?(value?'disabled':''):`data-${key}="${h(value)}"`).join(' ')}>${h(label)}</button>`,
    saves:0, renders:0, messages:[], modal:null,
    save(){this.saves++;}, render(){this.renders++;},
    toast(message,tone){this.messages.push({message,tone});},
    audit(action,object){this.state.audit.unshift({action,object,actor:this.user().name});},
    openModal(title,body){this.modal={title,body};}, closeModal(){this.modal=null;},
    requireRole(...roles){if(roles.includes(role))return true;this.toast('Không có quyền','warning');return false;},
    go(route){this.route=route;},
  };
  const modules={talent:ctx.HRMTalent,gov:ctx.HRMGov};
  return {
    C, modules,
    role(value){role=value;},
    view(module,name){return modules[module].views[name](C);},
    action(module,name,data={}){modules[module].actions[name](C,{dataset:data});},
    form(module,name,values){modules[module].forms[name](C,{get:key=>values[key]??null});},
  };
}

test('UX: recruitment search and position filters use current candidates without mutating records', () => {
  const app=boot('hr'), before=copy(app.C.state.candidates);
  app.form('talent','talent-list-filter',{kind:'recruitment',query:'gia han',role:'Business Analyst'});
  const filtered=app.view('talent','recruitment');
  assert.match(filtered,/Đặng Gia Hân/);
  assert.doesNotMatch(filtered,/Phạm Bảo Ngọc|Bùi Thanh Hà/);
  assert.match(filtered,/Hiển thị 1 \/ 5 hồ sơ/);
  assert.deepEqual(copy(app.C.state.candidates),before);
  app.action('talent','talent-filter-clear',{kind:'recruitment'});
  assert.match(app.view('talent','recruitment'),/Hiển thị 5 \/ 5 hồ sơ/);
  app.role('employee');
  app.form('talent','talent-list-filter',{kind:'recruitment',query:'not allowed',role:'Business Analyst'});
  assert.equal(app.C.state.talentUi.recruitmentQuery,'');
});

test('UX: competency search combines with the existing group tab and offers a real reset', () => {
  const app=boot(), original=copy(app.C.state.competencyLibrary);
  app.action('talent','talent-competency-filter',{group:'Chuyên môn'});
  app.form('talent','talent-list-filter',{kind:'competencies',query:'phan tich'});
  assert.match(app.view('talent','competencies'),/Hiển thị 1 \/ 10 năng lực/);
  app.form('talent','talent-list-filter',{kind:'competencies',query:'không có dữ liệu này'});
  assert.match(app.view('talent','competencies'),/Không tìm thấy năng lực/);
  app.action('talent','talent-filter-clear',{kind:'competencies'});
  assert.match(app.view('talent','competencies'),/Hiển thị 10 \/ 10 năng lực/);
  assert.deepEqual(copy(app.C.state.competencyLibrary),original);
});

test('UX: import inspection reaches rows after 60 and filters the actual bad row', () => {
  const app=boot('hr');
  const csv='employee_id,name,department,email\n'+Array.from({length:80},(_,i)=>`T${i+1},Nhân viên kiểm thử ${i+1},Sản phẩm,${i===79?'invalid':'t'+i+'@example.test'}`).join('\n');
  app.form('gov','gov-import-validate',{csv});
  const original=copy(app.C.state.gov.importBatch);
  app.action('gov','gov-page',{kind:'import',page:'3'});
  let html=app.view('gov','import');
  assert.match(html,/T80/);
  assert.match(html,/61–80 \/ 80 bản ghi/);
  app.form('gov','gov-list-filter',{kind:'import',query:'',status:'invalid'});
  html=app.view('gov','import');
  assert.match(html,/T80/);
  assert.match(html,/1–1 \/ 1 bản ghi/);
  assert.doesNotMatch(html,/>T1<|>T60</);
  assert.equal(app.C.state.gov.ui.importPage,0);
  assert.deepEqual(copy(app.C.state.gov.importBatch),original);
});

test('UX: journal pagination reaches records after 100 and reset does not erase history', () => {
  const app=boot('dpo');
  app.C.state.audit=Array.from({length:125},(_,i)=>({date:'03/12/2026',time:'10:00',actor:'Người kiểm thử',role:'DPO',action:'Hoạt động '+i,object:'OBJ-'+i}));
  const original=copy(app.C.state.audit);
  app.action('gov','gov-page',{kind:'audit',page:'6'});
  assert.match(app.view('gov','audit'),/OBJ-124/);
  app.form('gov','gov-list-filter',{kind:'audit',query:'OBJ-124'});
  assert.equal(app.C.state.gov.ui.auditPage,0);
  assert.match(app.view('gov','audit'),/1–1 \/ 1 bản ghi/);
  app.action('gov','gov-filter-clear',{kind:'audit'});
  assert.deepEqual(copy(app.C.state.audit),original);
});

function committedImport(app) {
  app.form('gov','gov-import-validate',{csv:'employee_id,name,department,email\nT001,Nhân viên kiểm thử,Sản phẩm,test@example.test'});
  app.action('gov','gov-import-commit');
  assert.equal(app.C.state.gov.importBatch.status,'committed');
  return app.C.state.gov.importBatch.id;
}

test('UX: rollback requires a separate confirmation, preserves audit, and cannot repeat', () => {
  const app=boot('hr'), id=committedImport(app), before=copy(app.C.state.gov.importedRecords);
  app.action('gov','gov-import-rollback');
  assert.match(app.C.modal.body,/Xác nhận khôi phục/);
  assert.deepEqual(copy(app.C.state.gov.importedRecords),before);
  app.C.closeModal();
  assert.equal(app.C.state.gov.importBatch.status,'committed','Cancel leaves the committed batch untouched');
  app.action('gov','gov-import-rollback');
  app.action('gov','gov-import-rollback-confirm',{id});
  assert.equal(app.C.state.gov.importBatch.status,'rolled_back');
  assert.equal(app.C.state.gov.importedRecords.length,0);
  assert.equal(app.C.state.gov.importHistory.length,2);
  app.action('gov','gov-import-rollback-confirm',{id});
  assert.equal(app.C.state.gov.importHistory.length,2);
});

test('UX: rollback confirmation rechecks batch identity, role and the original one-hour window', () => {
  const app=boot('hr'), id=committedImport(app), before=copy(app.C.state.gov.importedRecords);
  app.action('gov','gov-import-rollback-confirm',{id:'stale-batch'});
  assert.deepEqual(copy(app.C.state.gov.importedRecords),before);
  app.role('employee');
  app.action('gov','gov-import-rollback-confirm',{id});
  assert.deepEqual(copy(app.C.state.gov.importedRecords),before);
  app.role('hr');
  app.C.state.gov.importBatch.committedAt=Date.now()-3600001;
  app.action('gov','gov-import-rollback-confirm',{id});
  assert.equal(app.C.state.gov.importBatch.status,'committed');
  assert.match(app.C.messages.at(-1).message,/1 giờ/);
});

test('UX: DSR filtering cannot cross employee scope and closed records have no editable form', () => {
  const app=boot(), own=app.C.state.gov.dsrs[0];
  app.C.state.gov.dsrs.push({...copy(own),id:'DSR-OTHER',ownerId:'E002',owner:'Trần Anh Thư'});
  app.form('gov','gov-list-filter',{kind:'dsr',query:'DSR-OTHER',status:'all'});
  assert.doesNotMatch(app.view('gov','privacy'),/<strong>DSR-OTHER<\/strong>/);
  app.role('dpo');app.action('gov','gov-privacy-tab',{tab:'register'});
  app.form('gov','gov-list-filter',{kind:'dsr',query:'DSR-OTHER',status:'all'});
  assert.match(app.view('gov','privacy'),/<strong>DSR-OTHER<\/strong>/);
  const deadlines=[own.responseDue,own.executionDue];
  own.status='processing';
  app.action('gov','gov-dsr-detail',{id:own.id});
  assert.match(app.C.modal.body,/value="processing" selected/);
  own.status='completed';
  app.action('gov','gov-dsr-detail',{id:own.id});
  assert.doesNotMatch(app.C.modal.body,/data-form="gov-dsr-review"/);
  assert.match(app.C.modal.body,/Hồ sơ đã đóng/);
  assert.deepEqual([own.responseDue,own.executionDue],deadlines);
});

test('UX: action visibility matches the existing talent role and state guards', () => {
  const app=boot('executive');
  assert.doesNotMatch(app.view('talent','recruitment'),/data-action="talent-candidate-new"/);
  assert.doesNotMatch(app.view('talent','rewards'),/data-action="talent-reward-edit"|data-action="talent-reward-submit"/);
  app.role('employee');
  assert.doesNotMatch(app.view('talent','rolemaps'),/data-action="talent-rolemap-publish"|type="submit"/);
  app.C.state.goalPlanStatus='pending';
  assert.doesNotMatch(app.view('talent','goals'),/data-action="talent-goal-new"|data-action="talent-goal-edit"/);
  app.C.state.idpStatus='approved';
  assert.doesNotMatch(app.view('talent','idp'),/data-action="talent-idp-new"/);
  assert.match(app.view('talent','idp'),/Cập nhật tiến độ và gắn minh chứng/);
});

test('UX: calibration opens the last saved score instead of resetting it to four', () => {
  const app=boot('hr');
  app.C.state.talentCalibration.push({employee:'Nguyễn Minh Anh',performance:2,reason:'Bằng chứng đã lưu từ lượt trước.'});
  app.action('talent','talent-calibration-open',{id:'0'});
  assert.match(app.C.modal.body,/value="2" selected/);
  assert.doesNotMatch(app.C.modal.body,/value="4" selected/);
  app.action('talent','talent-calibration-open',{id:'2'});
  assert.match(app.C.modal.body,/value="3" selected/,'Unchanged employee opens their actual seed score');
});

test('UX: invalid ratings explain the field and never silently mutate survey or feedback data', () => {
  const app=boot();
  app.form('talent','talent-feedback',{collaboration:'not a number',evidence:'Nội dung vẫn đang nhập.'});
  assert.equal(app.C.state.feedbackCount,2);
  assert.match(app.C.messages.at(-1).message,/Hành vi hợp tác/);
  app.form('talent','talent-survey',{clarity:'4',support:'0',growth:'5'});
  assert.equal(app.C.state.surveyResponses.length,0);
  assert.match(app.C.messages.at(-1).message,/Câu 2/);
  app.role('hr');
  app.form('talent','talent-calibration',{employee:'Nguyễn Minh Anh',performance:'7',reason:'Căn cứ kiểm thử đủ dài để kiểm thang điểm.'});
  assert.equal(app.C.state.talentCalibration.length,0);
  assert.match(app.C.messages.at(-1).message,/Điểm hiệu suất/);
});

test('UX: grouped forms retain required business fields and provide an explicit cancel action', () => {
  const app=boot();
  app.action('talent','talent-goal-edit',{id:'G01'});
  assert.equal((app.C.modal.body.match(/<fieldset/g)||[]).length,3);
  for(const name of ['title','parent','metric','target','weight','due'])assert.match(app.C.modal.body,new RegExp('name="'+name+'"'));
  assert.match(app.C.modal.body,/data-action="app-close">Hủy/);
  app.role('security');app.action('gov','gov-access-new');
  assert.equal((app.C.modal.body.match(/<fieldset/g)||[]).length,2);
  for(const name of ['module','role','action','scope','reason'])assert.match(app.C.modal.body,new RegExp('name="'+name+'"'));
});

test('UX: empty talent lists explain how data becomes available', () => {
  const app=boot();
  app.C.state.goals=[];app.C.state.checkins=[];app.C.state.talentCertifications=[];app.C.state.recognitions=[];
  assert.match(app.view('talent','goals'),/Thêm mục tiêu đầu tiên/);
  assert.match(app.view('talent','checkins'),/Trao đổi với quản lý/);
  assert.match(app.view('talent','learning'),/Chưa có chứng chỉ/);
  assert.match(app.view('talent','recognition'),/Gửi lời ghi nhận đầu tiên/);
});
