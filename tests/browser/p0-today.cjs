// v1.2.1 · P0 trên trình duyệt thật: trang Hôm nay và ô "Ca hôm nay" không hiện công của E001 cho E003, E008, E006.
// Lượt: 3 vai trò × (mở thẳng, qua Tổng quan) + E001 vẫn thấy công của mình + tải lại trang với E008 = 8 lượt.
// Thêm: đổi tài khoản liên tục E001→E008→E003→E006→E001, đọc nội dung ngay sau khi đổi, rồi Quay lại/Tiến.
// Chạy: npm start (cửa sổ khác), rồi  node tests/browser/p0-today.cjs "<đường dẫn msedge.exe hoặc chrome>"
const { spawn } = require('child_process');
const [, , exe] = process.argv;
if (!exe) { console.error('Cần đường dẫn trình duyệt.'); process.exit(2); }
const tmp = require('fs').mkdtempSync(require('path').join(require('os').tmpdir(), 'peopleos-p0-'));
const proc = spawn(exe, ['--headless=new', '--disable-gpu', '--remote-debugging-port=9336', '--user-data-dir=' + tmp + '/profile', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let ws; for (let i = 0; i < 40; i++) { try { const l = await (await fetch('http://127.0.0.1:9336/json')).json(); const pg = l.find(x => x.type === 'page'); if (pg) { ws = pg.webSocketDebuggerUrl; break; } } catch { } await sleep(250); }
  const s = new WebSocket(ws); await new Promise(r => s.onopen = r); let id = 0; const pend = {};
  s.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) { pend[m.id](m.result); delete pend[m.id]; } };
  const cmd = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; s.send(JSON.stringify({ id: i, method, params })); });
  const ev = async expr => (await cmd('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result.value;
  await cmd('Page.enable'); await cmd('Runtime.enable');
  await cmd('Emulation.setDeviceMetricsOverride', { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false });
  await cmd('Page.navigate', { url: 'http://127.0.0.1:5173/#/tong-quan' }); await sleep(900);
  await ev('localStorage.clear(),location.reload()'); await sleep(900); for (let i = 0; i < 40 && !(await ev("!!(window.HRM&&document.getElementById('role-switch'))")); i++) await sleep(150);
  const LEAK = '/08:27|Nguyễn Minh Anh|\\(E001\\)/';
  const visit = (role, hash, sel = '#main') => ev(`(async()=>{const sl=ms=>new Promise(r=>setTimeout(r,ms));const sw=document.getElementById('role-switch');sw.value='${role}';sw.dispatchEvent(new Event('change',{bubbles:true}));await sl(60);location.hash='${hash}';await sl(150);const t=(document.querySelector('${sel}')||{}).innerText||'';return JSON.stringify({leak:${LEAK}.test(t),banner:/Đang xem/.test(t),text:t.slice(0,160).replace(/\\s+/g,' ')});})()`);
  const rows = [];
  for (const role of ['hr', 'cb', 'executive']) {
    const a = JSON.parse(await visit(role, '#/lich-lam-viec?bang=hom-nay'));
    rows.push({ role, how: 'mở thẳng', ok: !a.leak && !a.banner, ...a });
    const b = JSON.parse(await visit(role, '#/tong-quan?tab=toi', '.v3-stat-shift'));
    rows.push({ role, how: 'Tổng quan · Ca hôm nay', ok: !b.leak, ...b });
  }
  const e = JSON.parse(await visit('employee', '#/lich-lam-viec?bang=hom-nay'));
  rows.push({ role: 'employee', how: 'E001 thấy công của mình', ok: /08:27/.test(e.text) || e.leak, ...e });
  await visit('cb', '#/lich-lam-viec?bang=hom-nay'); await ev('location.reload()'); await sleep(600); for (let i = 0; i < 40 && !(await ev("!!(window.HRM&&document.querySelector('#main'))")); i++) await sleep(150);
  const r = JSON.parse(await ev(`JSON.stringify({leak:${LEAK}.test(document.querySelector('#main').innerText),role:HRM.user().id})`));
  rows.push({ role: 'cb', how: 'tải lại', ok: !r.leak && r.role === 'E008', ...r });
  for (const x of rows) console.log(JSON.stringify(x));
  // Đổi tài khoản liên tục + Quay lại/Tiến.
  const seq = [['employee', /08:27/], ['cb', /chưa có lịch làm việc/], ['hr', /09:12/], ['executive', /chưa liên kết hồ sơ nhân sự/], ['employee', /08:27/]];
  let swOk = 0, swTotal = 0;
  for (const [role, re] of seq) { const v = JSON.parse(await visit(role, '#/lich-lam-viec?bang=hom-nay')); swTotal++; if (await ev(`${re}.test(document.querySelector('#main').innerText)`)) swOk++; }
  await ev(`(async()=>{const sw=document.getElementById('role-switch');sw.value='hr';sw.dispatchEvent(new Event('change',{bubbles:true}));location.hash='#/tong-quan';await new Promise(r=>setTimeout(r,120));location.hash='#/lich-lam-viec?bang=hom-nay';await new Promise(r=>setTimeout(r,120));})()`);
  for (const step of ['history.back()', 'history.forward()']) { await ev(step); await sleep(250); swTotal++; const t = await ev(`(document.querySelector(location.hash.includes('hom-nay')?'#main':'.v3-stat-shift')||{}).innerText||''`); if (t && !/08:27|Nguyễn Minh Anh/.test(t)) swOk++; }
  const pass = rows.filter(x => x.ok).length;
  console.log(`P0 Hôm nay: ${pass}/${rows.length} lượt đạt · đổi tài khoản/Quay lại/Tiến: ${swOk}/${swTotal}`);
  s.close(); proc.kill(); process.exit(pass === rows.length && swOk === swTotal ? 0 : 1);
})();
