'use strict';

// dist/index.html is a single self-contained file. Its inline <script>/<style>
// blocks carry data-source="<name>" so checks and tests can address them.
const fs = require('node:fs');
const path = require('node:path');
const indexFile = path.join(__dirname, '..', 'dist', 'index.html');

function blocks(tag) {
  const html = fs.readFileSync(indexFile, 'utf8');
  const re = new RegExp(String.raw`<${tag}\b[^>]*\bdata-source=["']([^"']+)["'][^>]*>([\s\S]*?)</${tag}>`, 'gi');
  return [...html.matchAll(re)].map(m => ({ name: m[1], code: m[2] }));
}
const scripts = () => blocks('script');
const styles = () => blocks('style');
function script(name) {
  const found = scripts().find(s => s.name === name);
  if (!found) throw new Error(`Inline script not found: ${name}`);
  return found.code;
}
module.exports = { indexFile, scripts, styles, script };
