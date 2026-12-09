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
  [/SF\.chrome\b/, 'the chrome (ctx.announce, ctx.subtitle, ctx.show, ctx.clear, ctx.room, ctx.subRoom, ctx.barFocus, ctx.syncPause, ctx.control)'],
  [/SF\.audio\b/, 'the narration (ctx.say, ctx.listen, ctx.audio.stop, ctx.audio.heard, ctx.audio.playing)'],
  [/\bsf-held\b|SF\.motion\.held\b/, 'whether Pause holds the screen (ctx.held())'],
  [/max-width:\s*767px/, 'the phone width (ctx.phone())'],
  [/\bdocument\.(querySelector|querySelectorAll|getElementById|getElementsByClassName)\(/, "the page (the screen's own nodes: ctx.main; the header's and footer's controls: ctx.control)"],
];
/* The uses left on purpose (ST-01 names them), each where moving it would change what the learner sees:
   - case.js measures the subtitle bar docked over the page, to bring an item that arrives under it into view on a phone; no ctx member
     gives that edge alone (ctx.room() ends above the footer, which would move the page where it does not move today).
   - character.js keeps its own phone query: it listens for the window crossing the phone width ('change'), which ctx.phone() cannot. */
const ALLOWED = {
  'case.js': [/document\.querySelector\('\.sf-subtitle\.is-docked'\)/],
  'character.js': [/matchMedia\('\(max-width: 767px\)'\)/],
};

/* comments may name what is banned; code may not. A line comment starts the line or follows a space ("// …"), so a "//" inside a
   string such as 'media//x.png' does not hide the code after it. */
const code = src => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/\s.*$/gm, '$1');

export function offences(src, file) {
  const left = (ALLOWED[file] || []).reduce((c, re) => c.replace(new RegExp(re.source, 'g'), ''), code(src));
  return BANNED.filter(([re]) => re.test(left)).map(([, what]) => what);
}

test('[ST-01] every template reaches the shell only through ctx', () => {
  expect(FILES.length).toBeGreaterThanOrEqual(9);   // a loop over no files would pass by doing nothing
  const found = FILES.map(f => [f, offences(readFileSync(path.join(DIR, f), 'utf8'), f)]).filter(([, o]) => o.length);
  expect(found).toEqual([]);
});

test('[ST-01] each use left on purpose is still there, once in its file', () => {
  let n = 0;
  for (const [f, list] of Object.entries(ALLOWED)) for (const re of list) {
    expect(code(readFileSync(path.join(DIR, f), 'utf8')).match(new RegExp(re.source, 'g')), f + ' ' + re).toHaveLength(1); n++;   // gone or doubled: update ALLOWED and ST-01
  }
  expect(n).toBe(2);
});

test('[ST-01] the check finds each way of reaching past ctx', () => {
  expect(offences("document.querySelector('#ftr [data-act=\"next\"]').focus();")).toHaveLength(2);   // the footer, and the page
  expect(offences("getComputedStyle(document.getElementById('hdr')).position")).toHaveLength(2);   // the header, and the page
  expect(offences('SF.engine.go(3);')).toHaveLength(1);
  expect(offences('SF.state.data.m = 0;')).toHaveLength(1);
  expect(offences("SF.chrome.setHeader('page', {});")).toHaveLength(2);   // setHeader, and the chrome
  expect(offences('SF.scorm.setResult(90, true);')).toHaveLength(1);
  expect(offences('var mark = SF.scorm.passMark;')).toEqual([]);
  expect(offences("var u = 'media//x.png'; SF.engine.go(0);")).toHaveLength(1);
  expect(offences('/* SF.engine and #hdr in a comment */ ctx.forward(); // SF.state too')).toEqual([]);
  expect(offences("SF.chrome.announce('Done.');")).toHaveLength(1);
  expect(offences('if (SF.audio.playing) SF.audio.stop();')).toHaveLength(1);
  expect(offences("document.documentElement.classList.contains('sf-held')")).toHaveLength(1);
  expect(offences('if (SF.motion.held) return;')).toHaveLength(1);
  expect(offences("var PHONE = window.matchMedia('(max-width: 767px)');")).toHaveLength(1);
  expect(offences("var b = document.querySelector('[data-act=\"next\"]');")).toHaveLength(1);
  expect(offences("ctx.announce('Done.'); if (ctx.audio.playing && !ctx.held() && ctx.phone()) ctx.show(ctx.main.querySelector('.x'));")).toEqual([]);
  /* a use allowed in one file is not allowed in another */
  expect(offences("var bar = document.querySelector('.sf-subtitle.is-docked');", 'case.js')).toEqual([]);
  expect(offences("var bar = document.querySelector('.sf-subtitle.is-docked');", 'scene.js')).toHaveLength(1);
});
