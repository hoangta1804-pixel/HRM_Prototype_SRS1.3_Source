'use strict';

// Dependency-free checks for the actual source that is shipped in dist/.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
let checks = 0;
function check(condition, message) { checks++; assert.ok(condition, message); }
function read(file) { return fs.readFileSync(path.join(root, file), 'utf8'); }
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}
function unique(values, label) { check(new Set(values).size === values.length, `${label}: duplicate identifier`); }
function asset(ref, from) {
  if (!ref || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(ref)) return;
  const relative = decodeURIComponent(ref.split(/[?#]/)[0]);
  const full = path.resolve(relative.startsWith('/') ? dist : path.dirname(from), relative.replace(/^\//, ''));
  check(full.startsWith(dist + path.sep), `Asset escapes dist: ${ref}`);
  check(fs.existsSync(full) && fs.statSync(full).isFile(), `Missing asset: ${ref}`);
}

for (const file of ['dist/index.html', 'dist/styles.css', 'dist/favicon.svg', 'dist/app.js', 'dist/core.js', 'dist/ops.js', 'dist/talent.js', 'dist/governance.js', 'dist/traceability.js', 'docs/traceability.json', 'docs/srs-prototype-review.md', 'tests/workflows.test.cjs']) {
  check(fs.existsSync(path.join(root, file)), `Missing required file: ${file}`);
}
const jsFiles = ['dist', 'scripts', 'tests'].flatMap(dir => walk(path.join(root, dir))).filter(file => /\.(?:js|cjs|mjs)$/.test(file));
for (const file of jsFiles) {
  const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  check(result.status === 0, `JavaScript syntax: ${path.relative(root, file)}\n${result.stderr || result.error || ''}`);
}
const html = read('dist/index.html');
check(/<html\b[^>]*\blang="vi"/.test(html), 'HTML language must be Vietnamese');
check(/name="viewport"/.test(html), 'Responsive viewport is missing');
for (const match of html.matchAll(/<(?:script|link|img)\b[^>]*\b(?:src|href)=["']([^"']+)["']/gi)) asset(match[1], path.join(dist, 'index.html'));
for (const file of walk(dist).filter(file => file.endsWith('.css'))) {
  for (const match of fs.readFileSync(file, 'utf8').matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) asset(match[1].trim(), file);
}
const scriptRefs = [...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)].map(match => match[1]);
check(scriptRefs.at(-1) === 'app.js', 'app.js must load after its module definitions');
unique(scriptRefs, 'HTML script references');

const trace = JSON.parse(read('docs/traceability.json'));
const context = vm.createContext({ window: {}, structuredClone, Date, Intl });
for (const file of ['traceability.js', 'ops.js', 'talent.js', 'governance.js', 'core.js']) {
  vm.runInContext(read('dist/' + file), context, { filename: file, timeout: 1000 });
}
check(JSON.stringify(context.window.HRM_TRACE) === JSON.stringify(trace), 'Browser traceability and docs/traceability.json differ');
const modules = ['HRMOps', 'HRMTalent', 'HRMGov', 'HRMCore'].map(name => context.window[name]);
check(modules.every(Boolean), 'One of the four module exports is missing');
const routes = modules.flatMap(module => Object.keys(module.views || {}));
unique(routes, 'Implemented route views');
for (const kind of ['actions', 'forms']) unique(modules.flatMap(module => Object.keys(module[kind] || {})), `Module ${kind}`);

check(trace.screens.length === 56 && trace.summary.screens === 56, 'Expected exactly 56 source UI mappings');
check(trace.modules.length === 25 && trace.summary.modules === 25, 'Expected exactly 25 source modules');
unique(trace.screens.map(screen => screen.id), 'UI mapping');
unique(trace.modules.map(module => module.id), 'Module mapping');
unique(trace.constraints.map(rule => rule.id), 'Business constraints');
unique(trace.qa_scenarios.map(scenario => scenario.id), 'QA scenarios');
const moduleIds = new Set(trace.modules.map(module => module.id));
const uiIds = new Set(trace.screens.map(screen => screen.id));
const routeIds = new Set(routes);
for (let i = 1; i <= 56; i++) check(uiIds.has('UI-' + String(i).padStart(2, '0')), `Missing UI-${i}`);
for (let i = 1; i <= 25; i++) check(moduleIds.has('M' + String(i).padStart(2, '0')), `Missing module M${i}`);
for (const screen of trace.screens) {
  check(moduleIds.has(screen.module_id), `${screen.id}: unknown primary module`);
  check(screen.related_modules.every(id => moduleIds.has(id)), `${screen.id}: unknown related module`);
  check(routeIds.has(screen.route), `${screen.id}: no implemented route view ${screen.route}`);
  check((screen.alternate_routes || []).every(route => routeIds.has(route)), `${screen.id}: unknown alternate route`);
  unique(screen.fr_ids, `${screen.id} FR references`);
  check(screen.fr_ids.every(id => /^FR-HRM-\d{3}$/.test(id) && +id.slice(-3) >= 1 && +id.slice(-3) <= 148), `${screen.id}: FR outside source range`);
  check(screen.uc_ids.every(id => /^UC-\d{2}$/.test(id) && +id.slice(-2) >= 1 && +id.slice(-2) <= 24), `${screen.id}: UC outside source range`);
  check(screen.citations.length > 0, `${screen.id}: source citation is missing`);
}
for (const module of trace.modules) check(module.screens.every(id => uiIds.has(id)), `${module.id}: references unknown UI`);
check(new Set(trace.screens.map(screen => screen.route)).size === trace.summary.routes, 'Mapped route count differs from summary');
check(new Set(trace.screens.flatMap(screen => screen.fr_ids)).size === trace.summary.mapped_fr_references, 'Mapped FR count differs from summary');
check(trace.qa_scenarios.length === trace.summary.qa_scenarios, 'QA scenario count differs from summary');
const vercel = JSON.parse(read('vercel.json'));
check(vercel.framework === null && vercel.outputDirectory === 'dist', 'Vercel must serve the static dist directory');
check(vercel.buildCommand === '' && vercel.installCommand === '', 'This dependency-free app requires no Vercel build/install step');
const pkg = JSON.parse(read('package.json'));
check(pkg.private === true, 'This prototype package must remain private');
check(!pkg.dependencies && !pkg.devDependencies, 'The prototype has no package dependencies');
console.log(`PASS: ${checks} checks; ${jsFiles.length} JavaScript files; 56 UI / 25 modules; ${routeIds.size} route views.`);
console.log('These structural checks do not establish full FR implementation, browser accessibility, production security, or UAT approval.');
