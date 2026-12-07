/* Runs every test file and proves that every named check really ran. Usage: node test/all.cjs  (this is `npm test`)
   A test name in the source that never appears in the output (a branch that was skipped, a loop that ran zero times, a file that
   stopped early) fails the run. spec.cjs proves each rule has a test; this proves each test happened.
   node test/all.cjs --group N runs only group N of GROUPS (CI runs the groups side by side); every file is in exactly one group. */
const fs = require('fs'); const path = require('path'); const { spawnSync } = require('child_process');
const order = ['spec'];   // moved to tests/ (@playwright/test) or unit/: lms, sizes, states and sweep on 2 Dec 2026; then content, structure, music and limits; then cross and edge; then run; then shell; then character, with its rebuild from the board "Chapter 1"; then concept, with its rebuild from the board "Chapter 2"; then inbox, with the rebuild of Chapter 3 (board "Chapter 3: a morning at your desk", 3 Dec); then scene, with the rebuild of Chapter 4 (board "Chapter 4: meet Erica", 3 Dec); then vote, with the rebuild of Chapter 7 (board "Chapter 7", 5 Dec); then question and result, with the rebuild of the Final Assessment (board "After Chapter 8", 7 Dec: tests/assessment.spec.cjs). What is left is tied to a template (and spec, the rule check) and moves with its rebuild
/* Groups of about the same length (seconds in Chromium, measured locally on 2 Dec 2026): spec; result; question; and an empty fourth (vote moved on 5 Dec 2026); four groups still,
   as CI runs four (inbox, the longest, and then scene have moved). In Firefox and WebKit each group also runs a quarter of the @playwright/test suite
   (.github/workflows/ci.yml). Rebalance when a file grows. */
const GROUPS = [
  ['spec'],
  [],   // result moved (7 Dec 2026)
  [],   // question moved (7 Dec 2026)
  []   // empty since vote moved (5 Dec 2026): CI keeps its four groups, which also split the @playwright/test suite in Firefox and WebKit
];
const files = fs.readdirSync(__dirname).filter(f => f.endsWith('.cjs') && f !== 'all.cjs' && f !== 'browser.cjs').map(f => f.slice(0, -4));
const missing = files.filter(f => !order.includes(f)); if (missing.length) { console.error('FAILED: test files not in the run order: ' + missing.join(', ')); process.exit(1); }
const grouped = GROUPS.flat(), twice = grouped.filter((f, i) => grouped.indexOf(f) !== i), ungrouped = order.filter(f => !grouped.includes(f)), stray = grouped.filter(f => !order.includes(f));
if (twice.length || ungrouped.length || stray.length) { console.error('FAILED: GROUPS must hold every file of the run order once. Twice: ' + twice.join(', ') + '; in no group: ' + ungrouped.join(', ') + '; unknown: ' + stray.join(', ')); process.exit(1); }
const g = process.argv.indexOf('--group'), only = g < 0 ? null : GROUPS[Number(process.argv[g + 1]) - 1];
if (g > -1 && !only) { console.error('FAILED: --group takes 1 to ' + GROUPS.length); process.exit(1); }
const run = only ? order.filter(f => only.includes(f)) : order;
let checks = 0; const t0 = Date.now();
for (const name of run) {
  const t = Date.now(); const r = spawnSync(process.execPath, [path.join(__dirname, name + '.cjs')], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const out = (r.stdout || '') + (r.stderr || '');
  if (r.status !== 0) { console.log(out); console.error('FAILED: ' + name + '.cjs'); process.exit(1); }
  const ran = out.split('\n').filter(l => l.startsWith('  ok  ')).map(l => l.slice(6));
  const src = fs.readFileSync(path.join(__dirname, name + '.cjs'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const never = [...src.matchAll(/(?<![.\w])ok\(\s*(['`])((?:\\.|(?!\1).)*)\1/g)].map(m => m[2].replace(/\\(.)/g, '$1').split('${')[0]).filter(n => !ran.some(l => l.startsWith(n)));
  if (never.length) { console.error('FAILED: ' + name + '.cjs passed, but these checks never ran:\n  ' + never.join('\n  ')); process.exit(1); }
  if (!ran.length) { console.error('FAILED: ' + name + '.cjs reported no check'); process.exit(1); }
  checks += ran.length; console.log('  ok  ' + name + '.cjs  ' + ran.length + ' checks, ' + ((Date.now() - t) / 1000).toFixed(0) + ' s');
}
console.log('All ' + run.length + ' test files' + (only ? ' of group ' + process.argv[g + 1] : '') + ' passed: ' + checks + ' checks in ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s.');
