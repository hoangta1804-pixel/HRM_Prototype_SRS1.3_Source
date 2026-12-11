const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const dist=path.join(__dirname,'..','dist');
const app=require('../scripts/inline-sources.cjs').script('app.js');
const v3=require('../scripts/inline-sources.cjs').script('redesign.js');
const css=require('../scripts/inline-sources.cjs').styles().find(s=>s.name==='redesign.css').code;
const html=fs.readFileSync(path.join(dist,'index.html'),'utf8');
function block(a,b){return app.slice(app.indexOf(a),app.indexOf(b,app.indexOf(a)));}
test('V3 source keeps existing route list and all payroll routes',()=>{
 const routes=block('const routeList=[','const routes=');
 for(const r of ['attendance','leave','tasks','projects','timesheet','approvals','employees','profile','payroll-internal','salary-profiles','payroll-policy','payroll','payslip','privacy','security','audit','coverage'])assert.ok(routes.includes(`'${r}'`),r);
});
test('IA includes 7 task-centric groups with all routes accessible via group navigation',()=>{
 const nav=block('const navGroups=[','const subnavs=');
 const groups=[...nav.matchAll(/\['(work|people|pay|talent|culture|insights|admin)','/g)].map(x=>x[1]);
 assert.deepEqual(groups,['work','people','pay','talent','culture','insights','admin']);
 for(const r of ['attendance','leave','tasks','payroll-internal','payslip','audit','privacy','competencies','idp','succession','analytics','coverage'])assert.ok(nav.includes(`'${r}'`),r);
});
test('V3 dashboard is role specific and does not mutate business state',()=>{
 for(const r of ['employee','manager','hr','executive','dpo','security'])assert.ok(v3.includes(`${r}:`));
 assert.ok(v3.includes('C.actionableRequests()'));
 assert.ok(!v3.includes('C.save('));
 assert.ok(app.includes("id==='dashboard'&&window.HRMRedesign"));
});
test('Mobile navigation and progressive disclosure are present',()=>{
 assert.ok(app.includes('function mobileLinks()'));
 assert.ok(css.includes('.v3-mobile-nav'));
 assert.ok(css.includes('.v3-more-metrics'));
 assert.ok(v3.includes('v3-advanced-filters'));
});
test('Loaded scripts/styles and legacy payroll engine remain',()=>{
 assert.ok(html.includes('redesign.css'));
 assert.ok(html.includes('redesign.js'));
 assert.ok(html.includes('payroll-engine.js'));
 assert.ok(require('../scripts/inline-sources.cjs').script('payroll-engine.js').length>30000);
});
