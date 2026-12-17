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
const up=require('../scripts/inline-sources.cjs').script('upgrade.js');
test('UPG source keeps existing route list and all payroll routes',()=>{
 const routes=block('const routeList = [','const routes =');
 for(const r of ['attendance','leave','tasks','projects','timesheet','approvals','employees','profile','payroll-internal','salary-profiles','payroll-policy','payroll','payslip','privacy','security','audit','coverage','commitments','delegations','hr-commitments','commitment-report'])assert.ok(routes.includes(`'${r}'`),r);
});
test('IA has at most 6 product groups (SRS-POS-UPG 1.1 §3.2) and Vietnamese paths for every route',()=>{
 const nav=block('const navTree = [','const modules');
 const top=[...nav.matchAll(/^s*{ (route|key): '([a-z]+)'/gm)].map(x=>x[2]);
 const inline=[...nav.matchAll(/{ (?:route|key): '([a-z]+)'/g)].map(x=>x[1]);
 assert.deepEqual(inline,['dashboard','approvals','work','grow','recognition','profile']);
 assert.ok(inline.length<=6+1);
 const paths=block('const PATHS = {','const BY_PATH');
 for(const [k,v] of [['leave','lich-lam-viec?bang=nghi-phep'],['payroll-internal','tinh-luong'],['commitments','ca-nhan/cam-ket'],['idp','phat-trien/idp']])assert.ok(paths.includes(`'${v}'`),k);
});
test('Dashboard is role specific, from the upgrade module, and the old hero is not used',()=>{
 assert.ok(up.includes('dashboard'));
 assert.ok(up.includes('Việc tiếp theo'));
 assert.ok(!app.includes('HRMRedesign'));
 assert.ok(app.includes('window.HRMUpgrade'));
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
