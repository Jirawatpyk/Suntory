/* The specifications and the tests must agree. Usage: node test/spec.cjs  (no browser needed)
   Every rule marked `test` in spec/*.md is cited by at least one test name; every ID a test cites exists and is marked `test`;
   IDs are unique. Rules marked gap, manual, eye and todo are printed, so what is NOT covered stays in view.
   Covers every suite: ok(...) names in test/*.cjs, the rule tags of the @playwright/test suite in tests/, and the unit tests in unit/. */
const fs = require('fs'); const path = require('path'); const assert = require('assert');
const root = path.resolve(__dirname, '..'); const ok = (n) => console.log('  ok  ' + n);
try {
  const rules = {}; const dup = [];
  for (const f of ['behaviour.md', 'technical.md']) for (const line of fs.readFileSync(path.join(root, 'spec', f), 'utf8').split(/\r?\n/)) {   // a Windows checkout has CRLF line ends
    const m = line.match(/^- \*\*([A-Z]+-?\d+|T\d+)\*\* `(test|eye|manual|gap|todo)` (.+)$/);
    if (!m) { assert.ok(!/\*\*(?:[A-Z]{2,3}-\d+|T\d\d)\*\*/.test(line), 'a rule line in spec/' + f + ' is not in the form "- **ID** `mark` text": ' + line.slice(0, 80)); continue; }
    if (rules[m[1]]) dup.push(m[1]); rules[m[1]] = { mark: m[2], text: m[3], file: f, cited: [] };
  }
  assert.deepEqual(dup, [], 'rule IDs used twice: ' + dup.join(', '));
  const unknown = []; let names = 0, untagged = [];
  for (const f of fs.readdirSync(__dirname).filter(x => x.endsWith('.cjs') && x !== 'spec.cjs')) {
    const src = fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');   // a name in a comment proves nothing
    const calls = (src.match(/(?<![.\w])ok\(/g) || []).length, literal = [...src.matchAll(/(?<![.\w])ok\(\s*['`]/g)].length;
    assert.equal(calls, literal, f + ': ' + (calls - literal) + ' ok(...) call(s) whose name does not start with a text in quotes, so its rule IDs cannot be read');
    for (const m of src.matchAll(/(?<![.\w])ok\(\s*(['`])((?:\\.|(?!\1).)*)\1/g)) {
      names++; const tag = m[2].match(/^\[([A-Z0-9\- ]+)\]/);
      if (!tag) { untagged.push(f + ': ' + m[2].slice(0, 60)); continue; }
      for (const id of tag[1].trim().split(/\s+/)) { if (!rules[id]) unknown.push(id + ' (in ' + f + ')'); else rules[id].cited.push(f); }
    }
  }
  // The @playwright/test suite (tests/): rule IDs are tags (`{ tag: '@SH-01' }` or `@SH-01` in the title), read from its own list.
  let pwNames = 0;
  const pwDir = path.join(root, 'tests');
  if (fs.existsSync(pwDir) && fs.readdirSync(pwDir).some(x => /\.(spec|test)\.c?js$/.test(x))) {
    const { spawnSync } = require('child_process');
    const r = spawnSync(process.execPath, [path.join(root, 'node_modules', '@playwright', 'test', 'cli.js'), 'test', '--list', '--reporter=json', '--project=chromium'], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    assert.equal(r.status, 0, 'playwright test --list failed:\n' + (r.stderr || r.stdout).slice(0, 2000));
    const specs = []; const walk = (s) => { (s.specs || []).forEach(sp => specs.push(sp)); (s.suites || []).forEach(walk); };
    JSON.parse(r.stdout).suites.forEach(walk);
    for (const sp of specs) {
      pwNames++; const ids = (sp.tags || []).filter(t => /^(?:[A-Z]+-?\d+|T\d+)$/.test(t));
      if (!ids.length) { untagged.push('tests/' + sp.file + ': ' + sp.title.slice(0, 60)); continue; }
      for (const id of ids) { if (!rules[id]) unknown.push(id + ' (in tests/' + sp.file + ')'); else rules[id].cited.push('tests/' + sp.file); }
    }
  }
  // The unit tests (Vitest, unit/): rule IDs open the test's own name, after its describe blocks: 'SCORM %s > [LMS-02] …'.
  let unitNames = 0;
  const unitDir = path.join(root, 'unit');
  if (fs.existsSync(unitDir) && fs.readdirSync(unitDir).some(x => /\.test\.mjs$/.test(x))) {
    const { spawnSync } = require('child_process');
    const r = spawnSync(process.execPath, [path.join(root, 'node_modules', 'vitest', 'vitest.mjs'), 'list', '--json'], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    assert.equal(r.status, 0, 'vitest list failed:\n' + (r.stderr || r.stdout).slice(0, 2000));
    for (const t of JSON.parse(r.stdout)) {
      unitNames++; const own = t.name.split(' > ').pop(), file = 'unit/' + path.basename(t.file), tag = own.match(/^\[([A-Z0-9\- ]+)\]/);
      if (!tag) { untagged.push(file + ': ' + own.slice(0, 60)); continue; }
      for (const id of tag[1].trim().split(/\s+/)) { if (!rules[id]) unknown.push(id + ' (in ' + file + ')'); else rules[id].cited.push(file); }
    }
  }
  assert.deepEqual(untagged, [], 'test names with no rule ID:\n  ' + untagged.join('\n  '));
  assert.deepEqual(unknown, [], 'tests cite rules that are not in the spec: ' + unknown.join(', '));
  const by = (mark) => Object.keys(rules).filter(id => rules[id].mark === mark);
  const uncovered = by('test').filter(id => !rules[id].cited.length);
  assert.deepEqual(uncovered, [], 'rules marked `test` that no test cites:\n  ' + uncovered.map(id => id + ' ' + rules[id].text.slice(0, 90)).join('\n  '));
  const wrong = Object.keys(rules).filter(id => rules[id].mark !== 'test' && rules[id].cited.length);
  assert.deepEqual(wrong, [], 'rules a test cites but that are not marked `test` (update the mark): ' + wrong.join(', '));
  ok(by('test').length + ' rules marked test, each cited by a test; ' + names + ' test names, each citing a rule');
  if (pwNames) ok('the @playwright/test suite: ' + pwNames + ' tests, each tagged with a rule ID that is in the spec');
  if (unitNames) ok('the unit tests (Vitest): ' + unitNames + ' tests, each naming a rule ID that is in the spec');
  for (const mark of ['gap', 'manual', 'eye', 'todo']) { const ids = by(mark); console.log('      ' + mark + ' (' + ids.length + '): ' + (ids.length ? '' : 'none')); for (const id of ids) console.log('        ' + id + '  ' + rules[id].text.slice(0, 110)); }
  console.log('All spec tests passed.');
} catch (e) { console.error('FAILED:', e.message); process.exit(1); }
