'use strict';
// Áp dụng nâng cấp SRS-POS-UPG 1.1 vào dist/index.html. Chạy lại nhiều lần cho cùng kết quả.
//   node scripts/build-upgrade.cjs
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const indexFile = path.join(root, 'dist', 'index.html');
const src = f => fs.readFileSync(path.join(root, 'src', 'upgrade', f), 'utf8');
let html = fs.readFileSync(indexFile, 'utf8');

function blockRe(tag, name) { return new RegExp(String.raw`(<${tag} data-source="${name.replace('.', '\\.')}">)([\s\S]*?)(</${tag}>)`); }
function getBlock(tag, name) { const m = html.match(blockRe(tag, name)); if (!m) throw new Error('Không thấy khối ' + name); return m[2]; }
function setBlock(tag, name, code) { html = html.replace(blockRe(tag, name), (_, a, __, c) => a + '\n' + code.trim() + '\n  ' + c); }
function upsertBefore(tag, name, code, beforeMarker) {
  if (blockRe(tag, name).test(html)) return setBlock(tag, name, code);
  const i = html.indexOf(beforeMarker); if (i < 0) throw new Error('Không thấy vị trí chèn ' + beforeMarker);
  html = html.slice(0, i) + `<${tag} data-source="${name}">\n${code.trim()}\n  </${tag}>\n  ` + html.slice(i);
}
// Vá có điều kiện: bỏ qua nếu đã áp dụng, báo lỗi nếu không tìm thấy đoạn gốc.
function patch(name, pairs) {
  let code = getBlock('script', name);
  for (const [from, to] of pairs) {
    if (code.includes(to)) continue;
    if (!code.includes(from)) throw new Error(`[${name}] không tìm thấy đoạn cần vá: ${from.slice(0, 80)}`);
    code = code.split(from).join(to);
  }
  setBlock('script', name, code);
}

// 1. Khung ứng dụng mới + biểu tượng gốc.
const icons = src('icons.txt').trim();
setBlock('script', 'app.js', src('app.js').replace('/*ICONS*/', icons + "\n  ICONS.warning = ICONS.alert;"));
// 2. Mô-đun nâng cấp (đặt trước app.js) và token giao diện (sau cùng trong <head>).
upsertBefore('script', 'upgrade.js', src('upgrade.js'), '<script data-source="app.js">');
upsertBefore('style', 'upgrade.css', src('upgrade.css'), '</head>');
// Giao diện v3 (docs/ux-v3-audit.md): nạp sau upgrade.css. Bỏ dòng này là về hình thức v2.1 (chức năng v3 vẫn còn).
upsertBefore('style', 'v3.css', src('v3.css'), '</head>');

// 3. core.js: ý kiến khi duyệt không bắt buộc, chỉ bắt buộc khi từ chối (FR-UPG-041); tra cứu theo mã cũ.
patch('core.js', [
  ['<label class="field"><span>Lý do hoặc ý kiến</span><textarea name="reason" required placeholder="Ghi rõ căn cứ quyết định…"></textarea></label>',
   '<label class="field"><span>Ý kiến (không bắt buộc khi duyệt; bắt buộc khi từ chối)</span><textarea name="reason" maxlength="1000" placeholder="Ghi căn cứ quyết định…"></textarea></label>'],
  ["if(!reason||!['approved','rejected'].includes(decision))return fail(C,'Cần quyết định hợp lệ và lý do.');",
   "if(!['approved','rejected'].includes(decision))return fail(C,'Chọn quyết định hợp lệ.');if(decision==='rejected'&&!reason)return fail(C,'ERR_REASON_REQUIRED · Vui lòng nhập lý do.');"],
  ["const r=C.state.requests.find(x=>x.id===fd.get('id'))", "const r=C.state.requests.find(x=>x.id===fd.get('id')||x.legacyId===fd.get('id'))"]
]);

// 4. ops.js: điền sẵn ngày đã chọn trên lịch (FR-UPG-090), ghi chú phép năm không bắt buộc (DEC-UPG-05), tên ngoài danh bạ (F-20).
patch('ops.js', [
  ["'ops-leave-new':(C)=>{if(!C.requireRole('employee'))return;C.openModal(",
   "'ops-leave-new':(C,el)=>{if(!C.requireRole('employee'))return;const pre=el&&el.dataset&&el.dataset.date>=C.today?el.dataset.date:'2026-12-14';C.openModal("],
  ["${input('Từ ngày','start','date','2026-12-14','required min=\"2026-12-03\"')}${input('Đến ngày','end','date','2026-12-14','required min=\"2026-12-03\"')}",
   "${input('Từ ngày','start','date',pre,'required min=\"2026-12-03\"')}${input('Đến ngày','end','date',pre,'required min=\"2026-12-03\"')}"],
  ["${textarea('Ghi chú cho người duyệt','reason','required maxlength=\"500\"')}",
   "${textarea('Ghi chú cho người duyệt (không bắt buộc với phép năm)','reason','maxlength=\"500\"')}"],
  ["if(!start||!end||!reason||start>end||start<C.today)", "if(!start||!end||(type!=='annual'&&!reason)||start>end||start<C.today)"],
  ["'ops-shift-request':(C)=>{", "'ops-shift-request':(C,el)=>{"],
  ["${input('Ngày làm việc','date','date','2026-12-07',", "${input('Ngày làm việc','date','date',(el&&el.dataset&&el.dataset.date)||'2026-12-07',"],
  ["'ops-correction':(C)=>{", "'ops-correction':(C,el)=>{"],
  ["${input('Ngày cần điều chỉnh','date','date','2026-12-02','required')}", "${input('Ngày cần điều chỉnh','date','date',(el&&el.dataset&&el.dataset.date)||'2026-12-02','required')}"],
  ['Phạm Quỳnh Như', 'Bùi Quốc Bảo'],
  // Kỳ công do C&B lập (HR Admin không còn quyền lương, BR-UPG-30).
  ["batches:[],creatorId:'E003'}", "batches:[],creatorId:'E008'}"]
]);

// 4b. Bản vá giao diện v2.1 (docs/ux-v2.1-audit.md): chỉ trình bày, không đổi quy tắc nghiệp vụ.
patch('core.js', [
  // Hồ sơ: một thao tác chính; trạng thái và ngày gia nhập chỉ hiện một lần; avatar nhỏ, bỏ dải bìa.
  ["routeButton(C,'Gửi yêu cầu hỗ trợ','helpdesk'))+`<div class=\"grid-2\"><section class=\"card\"><div class=\"profile-cover\"></div><div class=\"profile-summary\"><span class=\"avatar large\">",
   "routeButton(C,'Gửi yêu cầu hỗ trợ','helpdesk','primary'))+`<div class=\"grid-2\"><section class=\"card\"><div class=\"profile-summary upg-profile-summary\"><span class=\"avatar\">"],
  ["<div class=\"flex mt-16\">${p.status?C.badge(p.status==='Active'?'Đang làm việc':p.status,p.status==='Active'?'success':'neutral'):''}${C.badge(p.id,'neutral')}</div>",
   "<div class=\"flex mt-16\">${C.badge(p.id,'neutral')}</div>"],
  ["${!canEdit?'<p class=\"small muted ux-scope-note\">Dữ liệu cá nhân chi tiết của vai trò này chưa có trong bộ mẫu. Mở Trung tâm hỗ trợ nếu cần ghi nhận thông tin cần bổ sung.</p>':''}",
   "${!canEdit?'<p class=\"small muted ux-scope-note\">Tài khoản mẫu này chưa có hồ sơ cá nhân trong bộ dữ liệu (chỉ Nguyễn Minh Anh có hồ sơ mẫu). Vì vậy bạn chỉ gửi được yêu cầu hỗ trợ; Yêu cầu cập nhật chỉ mở khi hồ sơ mẫu thuộc đúng người dùng.</p>':''}"],
  ["canEdit?C.button('Đề nghị cập nhật','core-profile-edit',{},'secondary'):routeButton(C,'Mở hỗ trợ','helpdesk')))}",
   "(canEdit,'')))}"],
  ["${card('Thông tin và bước tiếp theo',`${p.joined?`<div class=\"timeline\"><div class=\"timeline-item\"><h3>Ngày gia nhập đã ghi nhận</h3><p>${C.date(p.joined)} · ${C.h(p.unit)}</p></div></div>`:''}<div class=\"stack\">${routeButton(C,'Xem năng lực theo vị trí','rolemaps')}${routeButton(C,'Quyền dữ liệu của tôi','privacy')}${C.user().role==='employee'?routeButton(C,'Nghỉ việc và bàn giao','offboarding','ghost'):''}</div>",
   "${card('Liên kết liên quan',`<ul class=\"upg-link-list\"><li><a href=\"#/phat-trien/yeu-cau-vi-tri\">Năng lực theo vị trí</a></li><li><a href=\"#/ca-nhan/quyen-rieng-tu\">Quyền dữ liệu của tôi</a></li><li><a href=\"#/ca-nhan/nghi-viec\">Nghỉ việc và bàn giao</a></li></ul>"],
  // Hộp "Bạn muốn tạo yêu cầu nào?": nhãn theo việc, chỉ đích được phép.
  ["${[['Nghỉ phép & thời gian','leave'],['Cập nhật hồ sơ','profile'],['Hỗ trợ nghiệp vụ','helpdesk'],['Quyền dữ liệu cá nhân','privacy']].map(([t,r])=>`<div class=\"scenario-card\"><h3>${t}</h3>${C.button('Mở','app-go',{route:r},'secondary')}</div>`).join('')}",
   "${[['Nghỉ phép & thời gian','leave','Xem nghỉ phép'],['Cập nhật hồ sơ','profile','Xem hồ sơ'],['Hỗ trợ nghiệp vụ','helpdesk','Xem hỗ trợ'],['Quyền dữ liệu cá nhân','privacy','Xem quyền riêng tư']].filter(([,r])=>!C.canView||C.canView(r)).map(([t,r,l])=>`<div class=\"scenario-card\"><h3>${t}</h3>${C.button(l,'app-go',{route:r},'secondary')}</div>`).join('')}"]
]);
patch('ops.js', [
  ["'Bổ sung công việc'", "'Sửa công việc theo yêu cầu'"],
  ["${b(C,'Mở','ops-task-detail',{id:t.id},'ghost')}", "${b(C,'Xem công việc','ops-task-detail',{id:t.id},'ghost')}"]
]);
// Đơn nghỉ: lý do không gửi được hiện ngay cạnh trường ngày (cùng quy tắc, chỉ thêm vị trí hiển thị).
patch('ops.js', [
  ["'ops-leave':(C,fd)=>{if(user(C).role!=='employee')", "'ops-leave':(C,fd,f)=>{const at=(n,m)=>{C.fieldError&&C.fieldError(f,n,m);return fail(C,m);};if(user(C).role!=='employee')"],
  ["const start=val(fd,'start'),end=val(fd,'end'),type=val(fd,'type'),reason=val(fd,'reason'),days=workingDays(start,end);if(!start",
   "const start=val(fd,'start'),end=val(fd,'end'),type=val(fd,'type'),reason=val(fd,'reason'),days=workingDays(start,end);if(start&&start<C.today)return at('start','Ngày bắt đầu phải từ hôm nay trở đi.');if(start&&end&&start>end)return at('end','Ngày kết thúc phải bằng hoặc sau ngày bắt đầu.');if(!start"],
  ["if(!days)return fail(C,'Khoảng này không có ngày làm việc trong lịch mẫu.');", "if(!days)return at('start','Khoảng này không có ngày làm việc trong lịch mẫu.');"],
  ["return fail(C,'Khoảng nghỉ chồng lấn yêu cầu đang chờ hoặc đã được duyệt.');", "return at('start','Khoảng nghỉ chồng lấn yêu cầu đang chờ hoặc đã được duyệt.');"],
  ["return fail(C,'Số ngày yêu cầu vượt số phép khả dụng sau giữ chỗ.');", "return at('end','Số ngày yêu cầu vượt số phép khả dụng sau giữ chỗ.');"]
]);
patch('talent.js', [
  // Kế nhiệm: bảng thay thế cho ma trận 9 ô (đọc được bằng trình đọc màn hình).
  ["<div class=\"nine-box\">${cells.map(([l,n],i)=>`<div class=\"nine-cell tone-${i}\"><span class=\"small\">${l}</span>${n.map(x=>`<strong>${x}</strong>`).join('')}</div>`).join('')}</div>",
   "<div class=\"nine-box\" aria-hidden=\"true\">${cells.map(([l,n],i)=>`<div class=\"nine-cell tone-${i}\"><span class=\"small\">${l}</span>${n.map(x=>`<strong>${x}</strong>`).join('')}</div>`).join('')}</div><details class=\"ux-disclosure upg-disclosure upg-ninebox-table\"><summary>Xem ma trận dạng bảng</summary><div class=\"ux-disclosure-body table-wrap\"><table class=\"table upg-table\"><caption class=\"sr-only\">Ma trận Hiệu suất × Tiềm năng · dữ liệu mẫu</caption><thead><tr><th>Ô</th><th>Tiềm năng</th><th>Hiệu suất</th><th>Nhân sự</th></tr></thead><tbody>${cells.map(([l,n],i)=>`<tr><td>${l}</td><td>${['Cao','Trung bình','Thấp'][Math.floor(i/3)]}</td><td>${['Thấp','Trung bình','Cao'][i%3]}</td><td>${n.length?n.join(', '):'Chưa có'}</td></tr>`).join('')}</tbody></table></div></details>"],
  // Cơ hội nghề nghiệp: không lặp ba nút chính trên cùng trang.
  ["btn(C,'Ứng tuyển nội bộ','talent-career-apply',{id})", "btn(C,'Ứng tuyển nội bộ','talent-career-apply',{id},'secondary')"]
]);
patch('governance.js', [
  // Phân quyền: nút chính đã ở đầu trang, trạng thái trống dùng nút phụ.
  ["b(C,'Tạo đề xuất đầu tiên','gov-access-new')", "b(C,'Tạo đề xuất đầu tiên','gov-access-new',{},'secondary')"]
]);
patch('payroll-internal.js', [
  ["'Nhân sự chưa tạo kỳ lương. Bạn có thể xem hồ sơ và chính sách trong lúc chờ kỳ được gửi duyệt.'",
   "(C.canView&&!C.canView('salary-profiles')?'C&B chưa tạo kỳ lương. Khi kỳ được gửi duyệt, việc duyệt sẽ xuất hiện trong Hộp yêu cầu của bạn.':'Nhân sự chưa tạo kỳ lương. Bạn có thể xem hồ sơ và chính sách trong lúc chờ kỳ được gửi duyệt.')"]
]);
// Nhãn trường: chỉ "Bắt buộc" cho trường bắt buộc; "Không bắt buộc" chỉ cho ô văn bản mà nhãn chưa tự nói rõ, không cho ô lọc.
patch('ux.js', [
  ["const status=document.createElement('small');status.className='ux-field-status';status.textContent=input.required?'Bắt buộc':'Không bắt buộc';copy.append(status);",
   "const isFilter=/filter|search|period/.test(form.dataset.form||'')||form.classList?.contains('upg-filters')||form.classList?.contains('ux-filter-bar'),isText=input.tagName==='TEXTAREA'||['text','email','tel','url','number',''].includes(input.type),said=/bắt buộc/i.test(copy.textContent||'');const txt=input.required?(said?'':'Bắt buộc'):(!isFilter&&isText&&!said?'Không bắt buộc':'');if(txt){const status=document.createElement('small');status.className='ux-field-status';status.textContent=txt;copy.append(status);}"]
]);

// 4c. Giao diện v3: Công việc mặc định "Việc của tôi" (phụ trách hoặc nghiệm thu), lọc "Quá hạn", thẻ hiện người phụ trách.
patch('ops.js', [
  ["const ui=C.state.opsUI,all=C.state.tasks,list=all.filter(t=>(ui.taskFilter==='all'||t.status===ui.taskFilter)&&",
   "const ui=C.state.opsUI,mineOf=t=>t.ownerId===user(C).id||t.reviewerId===user(C).id,anyOther=C.state.tasks.some(t=>!mineOf(t)),scope=ui.taskScope==='all'&&anyOther?'all':'mine',today=(C.state.upg&&C.state.upg.clock)||C.today,isOver=t=>t.due<today&&!['accepted','cancelled'].includes(t.status),all=C.state.tasks.filter(t=>scope==='all'||mineOf(t)),list=all.filter(t=>(ui.taskFilter==='all'||(ui.taskFilter==='overdue'?isOver(t):t.status===ui.taskFilter))&&"],
  ["labels[status]}</option>`).join('')}</select><button class=\"btn btn-secondary\" type=\"submit\">Lọc</button>",
   "labels[status]}</option>`).join('')}<option value=\"overdue\"${ui.taskFilter==='overdue'?' selected':''}>Quá hạn</option></select>${anyOther?`<select class=\"select\" name=\"scope\" aria-label=\"Phạm vi công việc\"><option value=\"mine\"${scope==='mine'?' selected':''}>Việc của tôi</option><option value=\"all\"${scope==='all'?' selected':''}>Tất cả việc tôi được xem</option></select>`:''}<button class=\"btn btn-secondary\" type=\"submit\">Lọc</button>"],
  ["C.state.opsUI.taskFilter=val(fd,'status');", "C.state.opsUI.taskFilter=val(fd,'status');if(fd.get('scope'))C.state.opsUI.taskScope=val(fd,'scope');"],
  ['<span class="avatar small-avatar">MA</span>', "${t.ownerId!==C.user().id?`<span class=\"small muted ops-owner\">Phụ trách: ${h(C,t.owner)}</span>`:'<span class=\"avatar small-avatar\">MA</span>'}"]
]);

// 6. v1.2 Đợt 1 (đề xuất, chờ CCB): mở internals của M26 cho lớp bổ sung; sửa câu hoàn chi và chữ lặp “Tổng thu nhập thu nhập” (PAY-UX-05,
//    chỉ ở lớp hiển thị, engine giữ nguyên); kỳ chưa có nguồn hiện “Chưa có nguồn công” thay cho phút trống.
patch('payroll-internal.js', [
  ["window.HRMPayrollInternal={defaults:{payrollInternal:null},views,actions,forms,init,csvCell,keyOf};",
   "window.HRMPayrollInternal={defaults:{payrollInternal:null},views,actions,forms,init,csvCell,keyOf,internals:{init,runBy,activeRun,signature,validSnapshot,keyOf,history,finish,fail,allowed,money,statuses,periodName,amountLabels,profileForm,selectedPolicy,policyKey,externalConflict,priorPaymentConflict}};"],
  [".replace(/Gross|gross/g,'Tổng thu nhập')",
   ".replace(/Dòng tiền hoàn chi phí, không tính vào gross thu nhập/g,'Cộng vào số tiền chuyển cho nhân viên; không nằm trong Tổng thu nhập và không thuộc thu nhập chịu thuế ở bộ mẫu').replace(/(?:Gross|gross)(?: thu nhập)?/g,'Tổng thu nhập')"],
  ["<td>${employee.paidMinutes} / ${employee.scheduledMinutes} phút</td><td>${C.badge(r.input.sourceApproved",
   "<td>${employee.paidMinutes==null?'<span class=\"muted\">Chưa có nguồn công</span>':employee.paidMinutes+' / '+employee.scheduledMinutes+' phút'}</td><td>${C.badge(r.input.sourceApproved"]
]);
upsertBefore('script', 'payroll-period-data.js', src('payroll-period-data.js'), '<script data-source="upgrade.js">');
upsertBefore('script', 'payroll-v12.js', src('payroll-v12.js'), '<script data-source="upgrade.js">');
upsertBefore('style', 'payroll-v12.css', src('payroll-v12.css'), '</head>');
// 7. v1.2.1 P0: công theo chủ sở hữu và mục đích đọc; trang Hôm nay chỉ hiện công của chính tài khoản.
//    Hoàn tác: gỡ dòng dưới và đưa 'attendance' trở lại SCOPE_ROUTES trong app.js.
upsertBefore('script', 'attendance-scope.js', src('attendance-scope.js'), '<script data-source="upgrade.js">');

// 8. Giao diện v4 (docs/ux-v4-audit.md): bộ màu, phông Manrope lưu trong dist/fonts, thẻ, lịch, biểu mẫu. v4.css nạp sau cùng; v4.js chỉ trình bày.
//    Hoàn tác về hình thức v3: gỡ hai dòng upsertBefore dưới đây rồi dựng lại từ bản dist trước đó.
upsertBefore('script', 'v4.js', src('v4.js'), '<script data-source="app.js">');
upsertBefore('style', 'v4.css', src('v4.css'), '</head>');
patch('ux.js', [
  ["if(v.rangeUnderflow)return 'Giá trị phải từ '+input.min+' trở lên.';", "if(v.rangeUnderflow)return input.type==='date'?'Chọn ngày từ '+input.min.split('-').reverse().join('/')+' trở đi.':'Giá trị phải từ '+input.min+' trở lên.';"],
  ["window.HRMUX={enhance,validateForm,fieldMessage};", "window.HRMUX={enhance,validateForm,fieldMessage,showValidity};"]
]);
patch('ops.js', [
  // Tên đơn đổi ca hiện ngày dd/mm/yyyy; giá trị lưu trong r.shift.date vẫn là yyyy-MM-dd.
  ["request(C,'shift','Đổi ca ngày '+date,rid,", "request(C,'shift','Đổi ca ngày '+date.split('-').reverse().join('/'),rid,"],
  ["request(C,'attendance','Bổ sung công · '+date,rid,", "request(C,'attendance','Bổ sung công · '+date.split('-').reverse().join('/'),rid,"],
  ["if(mins(end)<=mins(start))return fail(C,'Mẫu đổi ca trong ngày yêu cầu giờ kết thúc sau giờ bắt đầu.');const rid=id('SHIFT');",
   "if(mins(end)<=mins(start))return fail(C,'Mẫu đổi ca trong ngày yêu cầu giờ kết thúc sau giờ bắt đầu.');if(C.state.requests.some(r=>r.type==='shift'&&r.requesterId===user(C).id&&r.status==='pending'&&r.shift&&r.shift.date===date))return fail(C,'Ngày này đã có đơn đổi ca đang chờ duyệt.');const rid=id('SHIFT');"]
]);

// 5. Tên sản phẩm.
html = html.replace(/<title>[^<]*<\/title>/, '<title>PeopleOS — Không gian làm việc</title>')
  .replace(/<meta name="theme-color" content="[^"]*">/, '<meta name="theme-color" content="#FFFFFF">')
  .replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="Prototype tương tác PeopleOS HRM theo SRS 1.3 và bản nâng cấp SRS-POS-UPG 1.1. Dữ liệu giả.">')
  .replace('<span class="brand-mark">h</span><h1>HRM Workspace</h1>', '<span class="brand-mark">P</span><h1>PeopleOS</h1>');

fs.writeFileSync(indexFile, html);
console.log('Đã áp dụng SRS-POS-UPG 1.1 vào', path.relative(root, indexFile), '·', (html.length / 1024).toFixed(0), 'KB');
