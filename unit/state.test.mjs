// Learner progress (src/js/state.js): what is saved, how it comes back, and how small it stays.
import { describe, test, expect } from 'vitest';
import { load } from './course.mjs';

const withCourse = () => load({ data: true, scripts: ['js/state.js'] });
const ids = w => w.COURSE.screens.map(s => s.id);

describe('saving', () => {
  test('[LMS-03] the saved form names screens by id, never by position', () => {
    const w = withCourse(), l = ids(w);
    w.SF.state.data.m = 5; w.SF.state.data.c = 3;
    const saved = JSON.parse(w.SF.state.serialize());
    expect(saved.m).toBe(l[5]);
    expect(saved.c).toBe(l[3]);
  });

  test('[LMS-03] course home is saved as "" and the end of the course as "$"', () => {
    const w = withCourse();
    w.SF.state.data.c = -1; w.SF.state.data.m = ids(w).length;
    const saved = JSON.parse(w.SF.state.serialize());
    expect(saved.c).toBe('');
    expect(saved.m).toBe('$');
  });

  test('[LMS-03] the worst case stays under the 4,096 characters of SCORM 1.2 suspend_data', () => {
    const w = withCourse(), d = w.SF.state.data, l = ids(w);
    d.m = l.length; d.c = l.length - 1; d.s = [100, 99, 1]; d.p = 7; d.f = 1;
    l.forEach(id => { d.a[id] = 'ABCD'; });   // an answer on every screen, longer than any the course keeps
    const size = w.SF.state.serialize().length;
    expect(size).toBeLessThan(4096);
    expect(size).toBeGreaterThan(l.length * 4);   // the answers are really in it
  });
});

describe('the location sent to the LMS', () => {
  const saving = () => {
    const w = load({ data: true, scripts: ['js/state.js'] }), sent = [];
    w.SF.scorm = { save: (suspend, location, progress) => { sent.push(location); return true; } };
    return { w, sent };
  };

  test('[LMS-05] is the id of the screen the learner is on, as in suspend_data', () => {
    const { w, sent } = saving(), l = ids(w);
    w.SF.state.data.m = 5; w.SF.state.data.c = 3; w.SF.state.save();
    expect(sent).toEqual([l[3]]);
    expect(JSON.parse(w.SF.state.serialize()).c).toBe(l[3]);
  });

  test('[LMS-05] is empty on course home, never a position', () => {
    const { w, sent } = saving();
    w.SF.state.data.c = -1; w.SF.state.save();
    expect(sent).toEqual(['']);
  });
});

describe('coming back', () => {
  test('[SH-07] progress comes back on the screen the learner left', () => {
    const w = withCourse(), l = ids(w);
    const raw = JSON.stringify({ v: 1, m: l[8], c: l[6], a: { [l[2]]: '1' }, k: 0, s: [0, 0, 0], p: 1, f: 0 });
    expect(w.SF.state.load(raw)).toBe(true);
    expect(w.SF.state.data.m).toBe(8);
    expect(w.SF.state.data.c).toBe(6);
    expect(w.SF.state.data.a[l[2]]).toBe('1');
  });

  test('[SH-08] a saved screen that no longer exists falls back to the first screen after its chapter opening', () => {
    const w = withCourse(), l = ids(w), first = l.findIndex(id => /^c4-/.test(id));
    expect(l[first]).toBe('c4-intro');
    w.SF.state.load(JSON.stringify({ v: 1, m: 'c4-gone', c: 'c4-gone', a: {}, k: 0, s: [0, 0, 0], p: 1, f: 0 }));
    expect(w.SF.state.data.m).toBe(first + 1);
    expect(w.SF.state.data.c).toBe(first + 1);
  });

  test('[SU-01 SH-08] progress saved on c8-stub (Chapter 8\'s placeholder before 6 Dec 2026) resumes on c8-notice', () => {
    const w = withCourse(), l = ids(w);
    expect(l).not.toContain('c8-stub');
    w.SF.state.load(JSON.stringify({ v: 1, m: 'c8-stub', c: 'c8-stub', a: {}, k: 0, s: [0, 0, 0], p: 1, f: 0 }));
    expect(l[w.SF.state.data.m]).toBe('c8-notice');
    expect(l[w.SF.state.data.c]).toBe('c8-notice');
  });

  test('[AI-02 SH-08] progress saved on a stale assessment id resumes on question 1, not on the opening (a-intro, 7 Dec 2026)', () => {
    const w = withCourse(), l = ids(w), first = l.findIndex(id => /^a-/.test(id));
    expect(l.slice(first, first + 2)).toEqual(['a-intro', 'a-q1']);
    w.SF.state.load(JSON.stringify({ v: 1, m: 'a-gone', c: 'a-gone', a: {}, k: 0, s: [0, 0, 0], p: 1, f: 0 }));
    expect(l[w.SF.state.data.m]).toBe('a-q1');
    expect(l[w.SF.state.data.c]).toBe('a-q1');
  });

  test('[SH-22] broken text starts fresh and raises no error', () => {
    const w = withCourse();
    expect(w.SF.state.load('{not json')).toBe(false);
    expect(w.SF.state.data.m).toBe(0);
    expect(w.SF.state.data.c).toBe(-1);
  });

  test('[SH-22] a field of the wrong kind starts fresh, what can be read is kept', () => {
    const w = withCourse(), l = ids(w);
    w.SF.state.load(JSON.stringify({ v: 1, m: l[4], c: '', a: { [l[2]]: '0', nowhere: '1', [l[3]]: { x: 1 } }, k: 'lots', s: [1, 'x', 2], p: 1, f: 0 }));
    const d = w.SF.state.data;
    expect(d.m).toBe(4);
    expect('k' in d).toBe(false);   // a save from before 9 Dec 2026 carries k, which nothing used: dropped, and not written back
    expect(JSON.parse(w.SF.state.serialize())).not.toHaveProperty('k');
    expect([...d.s]).toEqual([0, 0, 0]);
    expect(Object.keys(d.a)).toEqual([l[2]]);   // an unknown screen and a value of the wrong kind are dropped
  });

  test('[AU-02] a saved Mute always comes back with subtitles on', () => {
    const w = withCourse();
    w.SF.state.load(JSON.stringify({ v: 1, m: 'c1-who', c: '', a: {}, k: 0, s: [0, 0, 0], p: 2, f: 0 }));
    expect(w.SF.state.muted).toBe(true);
    expect(w.SF.state.subtitles).toBe(true);
  });

  test('[AU-25] Feedback sounds Off is kept with the other preferences, apart from Background music; a save from before it existed loads as On', () => {
    const w = withCourse();
    expect(w.SF.state.soundsOff).toBe(false);
    w.SF.state.soundsOff = true;
    expect([w.SF.state.musicOff, w.SF.state.subtitles]).toEqual([false, true]);   // its own bit: the others stay as they were
    const v = withCourse(); v.SF.state.load(w.SF.state.serialize());
    expect([v.SF.state.soundsOff, v.SF.state.musicOff]).toEqual([true, false]);
    v.SF.state.soundsOff = false; expect(v.SF.state.data.p).toBe(1);
    const old = withCourse(); old.SF.state.load(JSON.stringify({ v: 1, m: 'c1-who', c: '', a: {}, k: 0, s: [0, 0, 0], p: 5, f: 0 }));
    expect([old.SF.state.soundsOff, old.SF.state.musicOff]).toEqual([false, true]);
  });
});

describe('the welcome (AU-26)', () => {
  test('[AU-26] a fresh start has not heard it; the saved form keeps it heard; a save from before it existed loads as not heard', () => {
    const w = withCourse();
    expect(w.SF.state.data.w).toBe(0);
    w.SF.state.data.w = 1;
    const saved = w.SF.state.serialize();
    const v = withCourse(); v.SF.state.load(saved); expect(v.SF.state.data.w).toBe(1);
    const old = JSON.parse(saved); delete old.w;
    const u = withCourse(); u.SF.state.load(JSON.stringify(old)); expect(u.SF.state.data.w).toBe(0);
  });
});
