/* Runs every test file and proves that every named check really ran. Usage: node test/all.cjs  (this is `npm test`; CI runs it once, as `spec`)
   A test name in the source that never appears in the output (a branch that was skipped, a loop that ran zero times, a file that
   stopped early) fails the run. spec.cjs proves each rule has a test; this proves each test happened. */
const fs = require('fs'); const path = require('path'); const { spawnSync } = require('child_process');
const order = ['spec'];   // moved to tests/ (@playwright/test) or unit/: lms, sizes, states and sweep on 2 Dec 2026; then content, structure, music and limits; then cross and edge; then run; then shell; then character, with its rebuild from the board "Chapter 1"; then concept, with its rebuild from the board "Chapter 2"; then inbox, with the rebuild of Chapter 3 (board "Chapter 3: a morning at your desk", 3 Dec); then scene, with the rebuild of Chapter 4 (board "Chapter 4: meet Erica", 3 Dec); then vote, with the rebuild of Chapter 7 (board "Chapter 7", 5 Dec); then question and result, with the rebuild of the Final Assessment (board "After Chapter 8", 7 Dec: tests/assessment.spec.cjs). What is left is tied to a template (and spec, the rule check) and moves with its rebuild
const files = fs.readdirSync(__dirname).filter(f => f.endsWith('.cjs') && f !== 'all.cjs').map(f => f.slice(0, -4));
const missing = files.filter(f => !order.includes(f)); if (missing.length) { console.error('FAILED: test files not in the run order: ' + missing.join(', ')); process.exit(1); }
const run = order;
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
console.log('All ' + run.length + ' test files passed: ' + checks + ' checks in ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s.');
