// Kiểm kê v2.1 + v3 trên trình duyệt thật (Edge/Chrome headless qua CDP): 7 kích thước × 7 vai trò × mọi đường dẫn được phép.
// Chạy: npm start (cửa sổ khác), rồi  node tests/browser/inventory.cjs "<đường dẫn msedge.exe hoặc chrome>"
// Không thuộc npm test. Hồ sơ trình duyệt tạm đặt trong thư mục tạm của hệ điều hành.
const {spawn}=require('child_process');
const [,,exe]=process.argv;const out=require('fs').mkdtempSync(require('path').join(require('os').tmpdir(),'peopleos-inv-'));if(!exe){console.error('Cần đường dẫn trình duyệt.');process.exit(2);}
const p=spawn(exe,['--headless=new','--disable-gpu','--remote-debugging-port=9334','--user-data-dir='+out+'/profile','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{let ws;for(let i=0;i<40;i++){try{const l=await (await fetch('http://127.0.0.1:9334/json')).json();const pg=l.find(x=>x.type==='page');if(pg){ws=pg.webSocketDebuggerUrl;break}}catch{}await sleep(250)}
 const s=new WebSocket(ws);await new Promise(r=>s.onopen=r);let id=0;const pend={};s.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend[m.id]){pend[m.id](m.result);delete pend[m.id]}};
 const cmd=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;s.send(JSON.stringify({id:i,method,params}))});
 const ev=async expr=>(await cmd('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true})).result.value;
 await cmd('Page.enable');await cmd('Runtime.enable');
 const sizes=[[360,740],[390,844],[768,1024],[1024,768],[1280,800],[1366,768],[1440,900]];
 const summary=[];
 for(const [w,h] of sizes){
  await cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<768});
  await cmd('Page.navigate',{url:'http://127.0.0.1:5173/#/tong-quan'});await sleep(1500);
  await ev("localStorage.clear(),location.reload()");await sleep(1500);
  const r=await ev(`(async()=>{const sl=ms=>new Promise(r=>setTimeout(r,ms));const C=window.HRM;const res={visits:0,hscroll:[],navscroll:0,small:0,counts:[],demoH:new Set(),sideTop:new Set(),plainOpen:0};
   const ids=Object.keys(C.routeInfo).filter(i=>C.pathOf(i)!==i&&i!=='coverage');
   for(const role of ['employee','manager','hr','cb','dpo','security','executive']){const sw=document.getElementById('role-switch');sw.value=role;sw.dispatchEvent(new Event('change',{bubbles:true}));await sl(30);
    const ok=ids.filter(i=>C.canView(i));res.counts.push(ok.length);
    for(const i of ok){location.hash='#/'+C.pathOf(i);await sl(45);res.visits++;
     if(document.documentElement.scrollWidth>innerWidth+1)res.hscroll.push(role+':'+i);
     const ns=document.querySelector('.nav-scroll');if(${w}>=1024&&ns&&ns.scrollWidth>ns.clientWidth+1)res.navscroll++;
     const bar=document.querySelector('.topbar');res.demoH.add(Math.round(bar.getBoundingClientRect().height));if(document.querySelector('.upg-demo-bar'))res.plainOpen+=1000;
     if(${w}>=1024)res.sideTop.add(Math.round(document.querySelector('.sidebar').getBoundingClientRect().top));
     for(const b of document.querySelectorAll('#main button'))if(/^Mở( việc)?$/.test(b.textContent.trim()))res.plainOpen++;
     if(${w}===390)for(const el of document.querySelectorAll('#main *')){if(!el.offsetParent||![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;if(parseFloat(getComputedStyle(el).fontSize)<14)res.small++;}
    }}
   res.demoH=[...res.demoH];res.sideTop=[...res.sideTop];return JSON.stringify(res);})()`);
  const o=JSON.parse(r);summary.push({size:w+'x'+h,visits:o.visits,pageHScroll:o.hscroll.length,examples:o.hscroll.slice(0,4),navHScroll:o.navscroll,topbarH:o.demoH,sidebarTop:o.sideTop,counts:o.counts.join(','),plainOpen:o.plainOpen,smallText:w===390?o.small:undefined});
  console.log(JSON.stringify(summary[summary.length-1]));
 }
 s.close();p.kill();process.exit(0)})();
