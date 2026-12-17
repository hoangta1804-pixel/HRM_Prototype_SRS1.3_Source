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

// 5. Tên sản phẩm.
html = html.replace(/<title>[^<]*<\/title>/, '<title>PeopleOS — Không gian làm việc</title>')
  .replace(/<meta name="theme-color" content="[^"]*">/, '<meta name="theme-color" content="#0F6B66">')
  .replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="Prototype tương tác PeopleOS HRM theo SRS 1.3 và bản nâng cấp SRS-POS-UPG 1.1. Dữ liệu giả.">')
  .replace('<span class="brand-mark">h</span><h1>HRM Workspace</h1>', '<span class="brand-mark">P</span><h1>PeopleOS</h1>');

fs.writeFileSync(indexFile, html);
console.log('Đã áp dụng SRS-POS-UPG 1.1 vào', path.relative(root, indexFile), '·', (html.length / 1024).toFixed(0), 'KB');
