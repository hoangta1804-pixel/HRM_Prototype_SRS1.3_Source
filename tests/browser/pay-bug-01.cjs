// v1.2 · PAY-BUG-01 trên trình duyệt thật (Edge/Chrome headless qua CDP): 5 bề rộng × 100/200% × chuột/bàn phím = 20 lượt.
// Mỗi lượt: còn một thông báo lỗi chưa tắt → mở "Sửa" dữ liệu kỳ của E001 → sửa phút hưởng → bấm Lưu (chuột: bấm vào tâm nút;
// bàn phím: Tab tới nút rồi Enter). Đạt khi nút nằm trong vùng nhìn, điểm bấm trúng nút (không bị che), lưu thành công,
// hộp thoại đóng và không hiện "Bạn có thông tin chưa lưu". 200% mô phỏng bằng viewport ½ + DPR 2 (không phải thiết bị thật).
// Chạy: npm start (cửa sổ khác), rồi  node tests/browser/pay-bug-01.cjs "<đường dẫn msedge.exe hoặc chrome>"
const { spawn } = require('child_process');
const [, , exe] = process.argv;
if (!exe) { console.error('Cần đường dẫn trình duyệt.'); process.exit(2); }
const tmp = require('fs').mkdtempSync(require('path').join(require('os').tmpdir(), 'peopleos-pb01-'));
const proc = spawn(exe, ['--headless=new', '--disable-gpu', '--remote-debugging-port=9335', '--user-data-dir=' + tmp + '/profile', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let ws; for (let i = 0; i < 40; i++) { try { const l = await (await fetch('http://127.0.0.1:9335/json')).json(); const pg = l.find(x => x.type === 'page'); if (pg) { ws = pg.webSocketDebuggerUrl; break; } } catch { } await sleep(250); }
  const s = new WebSocket(ws); await new Promise(r => s.onopen = r); let id = 0; const pend = {};
  s.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) { pend[m.id](m.result); delete pend[m.id]; } };
  const cmd = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; s.send(JSON.stringify({ id: i, method, params })); });
  const ev = async expr => (await cmd('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result.value;
  const key = async (k, code, vk) => { await cmd('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk, ...(k === 'Enter' ? { text: '\r' } : {}) }); await cmd('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk }); };
  await cmd('Page.enable'); await cmd('Runtime.enable');
  const widths = [[360, 740], [768, 1024], [1024, 768], [1366, 768], [1440, 900]], results = [];
  for (const [w, h] of widths) for (const zoom of [1, 2]) for (const mode of ['mouse', 'keyboard']) {
    await cmd('Emulation.setDeviceMetricsOverride', { width: Math.round(w / zoom), height: Math.round(h / zoom), deviceScaleFactor: zoom, mobile: w < 768 });
    await cmd('Page.navigate', { url: 'http://127.0.0.1:5173/#/tinh-luong' }); await sleep(900);
    await ev('localStorage.clear(),location.reload()'); await sleep(900); for (let i = 0; i < 40 && !(await ev("!!(window.HRM&&document.getElementById('role-switch'))")); i++) await sleep(150);
    // Chuẩn bị: C&B tạo kỳ nháp, cố tình gây một thông báo lỗi (không tự tắt), rồi mở Sửa E001.
    const prep = await ev(`(async()=>{const sl=ms=>new Promise(r=>setTimeout(r,ms));const sw=document.getElementById('role-switch');sw.value='cb';sw.dispatchEvent(new Event('change',{bubbles:true}));await sl(80);
      location.hash='#/tinh-luong';await sl(120);document.querySelector('[data-action="pay-new"]').click();await sl(120);document.querySelector('#modal-root form [type=submit]').click();await sl(250);
      const run=HRM.state.payrollInternal.runs[0];if(!run)return 'no-run';
      HRM.toast('Chỉ gửi bản vừa tính, chưa gửi duyệt.','danger');await sl(60);
      const before=document.querySelectorAll('#toast-root .toast').length;
      document.querySelector('[data-action="pay-profile-edit"][data-run-id]').click();await sl(250);
      const after=document.querySelectorAll('#toast-root .toast').length;
      const input=document.querySelector('#modal-root [name="paidMinutes"]');input.focus();input.select();return JSON.stringify({before,after,run:run.id});})()`);
    let p; try { p = JSON.parse(prep); } catch { results.push({ w, zoom, mode, ok: false, why: prep }); continue; }
    await cmd('Input.insertText', { text: '10000' });
    let probe;
    if (mode === 'keyboard') {
      await ev(`document.querySelector('#modal-root [name="otNight"]').focus()`);
      for (let i = 0; i < 12; i++) { await key('Tab', 'Tab', 9); await sleep(40); if (await ev(`document.activeElement?.type==='submit'`)) break; }
    }
    probe = JSON.parse(await ev(`(()=>{const b=document.querySelector('#modal-root form [type=submit]');${mode === 'mouse' ? '' : "if(document.activeElement!==b)return JSON.stringify({focus:false});"}
      const r=b.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,top=document.elementFromPoint(cx,cy);
      return JSON.stringify({focus:true,inView:r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth,hit:!!top&&(top===b||b.contains(top)),cx,cy,label:b.textContent.trim()});})()`));
    if (mode === 'mouse' && probe.inView) { for (const type of ['mousePressed', 'mouseReleased']) await cmd('Input.dispatchMouseEvent', { type, x: probe.cx, y: probe.cy, button: 'left', clickCount: 1 }); }
    else if (mode === 'keyboard' && probe.focus) await key('Enter', 'Enter', 13);
    await sleep(350);
    const done = JSON.parse(await ev(`JSON.stringify({open:!!document.querySelector('#modal-root .modal'),unsaved:!!document.querySelector('.ux-unsaved'),saved:HRM.state.payrollInternal.runs[0].input.employees.find(e=>e.employeeId==='E001').paidMinutes===10000})`));
    const ok = probe.focus && probe.inView && probe.hit && done.saved && !done.open && !done.unsaved && p.after === 0;
    results.push({ w, zoom: zoom * 100 + '%', mode, ok, toastsBefore: p.before, toastsAfterOpen: p.after, ...probe, ...done });
    console.log(JSON.stringify(results.at(-1)));
  }
  const pass = results.filter(r => r.ok).length;
  console.log(`PAY-BUG-01: ${pass}/${results.length} lượt đạt`);
  s.close(); proc.kill(); process.exit(pass === results.length ? 0 : 1);
})();
