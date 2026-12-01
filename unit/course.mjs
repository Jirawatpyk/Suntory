// Loads course scripts into a jsdom window, the way the course page loads them (classic scripts that set window.SF and window.COURSE).
// Each call makes a fresh window, so tests never share state.
import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'src');

/* The course data files, in the order index.html loads them, so a new chapter file is picked up without changing the tests. */
const PAGE = [...readFileSync(path.join(SRC, 'index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
export const DATA = PAGE.filter(f => f.startsWith('data/'));
/* Every script of the page in its order except app.js (which boots the course): the engine, the templates and the data, nothing started. */
export const COURSE_SCRIPTS = PAGE.filter(f => f !== 'js/app.js');

/* load({ scripts, data, before }) → the jsdom window.
   scripts: course files under src/ (for example ['js/state.js']), run after the data.
   data: true loads the real course data (COURSE with every screen); false leaves window.COURSE to `before`.
   course: true loads COURSE_SCRIPTS instead (the whole course, not booted); scripts and data are then ignored.
   before(window): runs first, to set COURSE_CFG, a fake LMS API, or a small COURSE. */
export function load({ scripts = [], data = false, course = false, before } = {}) {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost/', runScripts: 'outside-only' });
  const w = dom.window;
  if (before) before(w);
  for (const f of course ? COURSE_SCRIPTS : [...(data ? DATA : []), ...scripts]) w.eval(readFileSync(path.join(SRC, f), 'utf8') + '\n//# sourceURL=' + f);
  return w;
}

/* A fake LMS API that records every call, for SCORM 1.2 ('API') or 2004 ('API_1484_11'). store: values the LMS already holds. */
export function fakeLMS(version, store = {}) {
  const calls = [], s = { ...store };
  const get = k => { calls.push('get ' + k); return s[k] == null ? '' : String(s[k]); };
  const set = (k, v) => { calls.push('set ' + k + '=' + v); s[k] = String(v); return 'true'; };
  const ok = name => () => { calls.push(name); return 'true'; };
  const api = version === '1.2'
    ? { LMSInitialize: ok('init'), LMSFinish: ok('terminate'), LMSGetValue: get, LMSSetValue: set, LMSCommit: ok('commit'), LMSGetLastError: () => '0', LMSGetErrorString: () => '', LMSGetDiagnostic: () => '' }
    : { Initialize: ok('init'), Terminate: ok('terminate'), GetValue: get, SetValue: set, Commit: ok('commit'), GetLastError: () => '0', GetErrorString: () => '', GetDiagnostic: () => '' };
  return { api, calls, store: s, name: version === '1.2' ? 'API' : 'API_1484_11' };
}
