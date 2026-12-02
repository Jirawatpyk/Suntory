// The templates talk to the shell only through ctx (spec/technical.md, ST-01): none reaches into the header, the footer, the saved
// progress or the engine itself. Read from the source files, so a new template is checked the day it is added.
import { test, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'js', 'templates');
const FILES = readdirSync(DIR).filter(f => f.endsWith('.js'));
/* what a template must not touch, and what it uses instead */
const BANNED = [
  [/#ftr\b|getElementById\(\s*['"]ftr['"]\s*\)/, 'the footer (ctx.next, ctx.focusNext, ctx.primary)'],
  [/#hdr\b|getElementById\(\s*['"]hdr['"]\s*\)/, 'the header (ctx.header, ctx.stickyHeader)'],
  [/SF\.engine\b/, 'the engine (ctx.forward, ctx.isCurrent, ctx.reopen, ctx.retake)'],
  [/SF\.state\b/, 'the saved progress (ctx.answer, ctx.result, ctx.record, ctx.lockAfter, ctx.save; answers through SF.assessment)'],
  [/\bsetHeader\(|\bsetNext\(/, 'the chrome directly (ctx.header, ctx.next)'],
  [/SF\.scorm\.(?!passMark\b)/, 'the LMS (ctx.record; reading SF.scorm.passMark is the one use allowed)'],
];

/* comments may name what is banned; code may not. A line comment starts the line or follows a space ("// …"), so a "//" inside a
   string such as 'media//x.png' does not hide the code after it. */
const code = src => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/\s.*$/gm, '$1');

export function offences(src) {
  return BANNED.filter(([re]) => re.test(code(src))).map(([, what]) => what);
}

test('[ST-01] every template reaches the shell only through ctx', () => {
  expect(FILES.length).toBeGreaterThanOrEqual(9);   // a loop over no files would pass by doing nothing
  const found = FILES.map(f => [f, offences(readFileSync(path.join(DIR, f), 'utf8'))]).filter(([, o]) => o.length);
  expect(found).toEqual([]);
});

test('[ST-01] the check finds each way of reaching past ctx', () => {
  expect(offences("document.querySelector('#ftr [data-act=\"next\"]').focus();")).toHaveLength(1);
  expect(offences("getComputedStyle(document.getElementById('hdr')).position")).toHaveLength(1);
  expect(offences('SF.engine.go(3);')).toHaveLength(1);
  expect(offences('SF.state.data.m = 0;')).toHaveLength(1);
  expect(offences("SF.chrome.setHeader('page', {});")).toHaveLength(1);
  expect(offences('SF.scorm.setResult(90, true);')).toHaveLength(1);
  expect(offences('var mark = SF.scorm.passMark;')).toEqual([]);
  expect(offences("var u = 'media//x.png'; SF.engine.go(0);")).toHaveLength(1);
  expect(offences('/* SF.engine and #hdr in a comment */ ctx.forward(); // SF.state too')).toEqual([]);
});
