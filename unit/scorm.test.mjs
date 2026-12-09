// The LMS adapter (src/js/scorm.js) against a fake LMS that records every call, for SCORM 1.2 and SCORM 2004.
import { describe, test, expect } from 'vitest';
import { load, fakeLMS } from './course.mjs';

function course(version, store, cfg = {}) {
  const lms = fakeLMS(version, store);
  const w = load({ scripts: ['js/scorm.js'], before: w => { w.COURSE_CFG = { version, passMark: 0.8, ...cfg }; w[lms.name] = lms.api; } });
  return { w, lms, scorm: w.SF.scorm };
}
const STATUS = { '1.2': 'cmi.core.lesson_status', '2004': 'cmi.completion_status' };
const sets = lms => lms.calls.filter(c => c.startsWith('set '));

describe.each(['1.2', '2004'])('SCORM %s', (version) => {
  test.each(['', 'not attempted', ...(version === '2004' ? ['unknown'] : [])])(`[LMS-02] status %j at launch becomes incomplete`, (status) => {
    const { lms, scorm } = course(version, { [STATUS[version]]: status });
    scorm.init();
    expect(lms.store[STATUS[version]]).toBe('incomplete');
  });

  test('[LMS-02] a status the LMS already holds is left alone', () => {
    const { lms, scorm } = course(version, { [STATUS[version]]: version === '1.2' ? 'passed' : 'completed' });
    scorm.init();
    expect(sets(lms).some(c => c.startsWith('set ' + STATUS[version]))).toBe(false);
  });

  test('[LMS-13] every exit suspends, sends the session time in this version\'s form, and terminates once', () => {
    const { lms, scorm } = course(version, {});
    scorm.init(); scorm.finish(true); scorm.finish(true);
    const exit = version === '1.2' ? 'cmi.core.exit' : 'cmi.exit', time = version === '1.2' ? 'cmi.core.session_time' : 'cmi.session_time';
    expect(lms.store[exit]).toBe('suspend');
    expect(lms.store[time]).toMatch(version === '1.2' ? /^\d{4}:\d{2}:\d{2}\.\d{2}$/ : /^PT\d+H\d+M[\d.]+S$/);
    expect(lms.calls.filter(c => c === 'terminate')).toHaveLength(1);
  });

  test('[LMS-10] a recorded pass is never lowered by a later fail', () => {
    const { lms, scorm } = course(version, {});
    scorm.init();
    expect(scorm.setResult(90, true)).toBe(true);
    const before = sets(lms).length;
    expect(scorm.setResult(40, false)).toBe('kept');   // kept by design, not a failed save
    expect(sets(lms).length).toBe(before);
    expect(lms.store[version === '1.2' ? 'cmi.core.score.raw' : 'cmi.score.raw']).toBe('90');
  });

  test('[LMS-23] browse mode sends no tracking data', () => {
    const { lms, scorm } = course(version, { [version === '1.2' ? 'cmi.core.lesson_mode' : 'cmi.mode']: 'browse' });
    scorm.init(); scorm.save('{}', 'c1-who', 0.5); scorm.setResult(90, true); scorm.finish(false);
    expect(scorm.viewOnly).toBe(true);
    expect(sets(lms)).toEqual([]);
    expect(lms.calls).not.toContain('commit');
  });

  test('[LMS-21] a session the LMS refused raises no save warning when a save fails, so nothing retries', () => {
    const lms = fakeLMS(version, {}), no = () => 'false';
    const fns = version === '1.2' ? ['LMSInitialize', 'LMSSetValue', 'LMSCommit', 'LMSFinish'] : ['Initialize', 'SetValue', 'Commit', 'Terminate'];
    fns.forEach(f => { const real = lms.api[f]; lms.api[f] = (...a) => { real(...a); return no(); }; });
    lms.api[version === '1.2' ? 'LMSGetLastError' : 'GetLastError'] = () => '301';
    const errors = [];
    const w = load({ scripts: ['js/scorm.js'], before: w => { w.COURSE_CFG = { version, passMark: 0.8 }; w[lms.name] = lms.api; } });
    const scorm = w.SF.scorm;
    scorm.init({ onSaveError: failed => errors.push(failed) });
    expect(scorm.refused).toBe(true);
    expect(scorm.save('{}', 'c1-who', 0.5)).toBe(false);   // it still tries, and says it failed
    expect(errors).toEqual([]);   // but raises no warning, so app.js schedules no retry
  });

  test('[LMS-21] a session the LMS refused still sends: an LMS that refuses Initialize may take the data all the same', () => {
    const lms = fakeLMS(version, {});
    lms.api[version === '1.2' ? 'LMSInitialize' : 'Initialize'] = () => 'false';
    const w = load({ scripts: ['js/scorm.js'], before: w => { w.COURSE_CFG = { version, passMark: 0.8 }; w[lms.name] = lms.api; } });
    const scorm = w.SF.scorm; scorm.init();
    expect(scorm.refused).toBe(true);
    expect(scorm.setResult(90, true)).toBe(true);
    expect(lms.store[version === '1.2' ? 'cmi.core.lesson_status' : 'cmi.success_status']).toBe('passed');
  });

  test('[LMS-10] a held completion is not lowered by a lower pass either; a higher one raises the score', () => {
    const { lms, scorm } = course(version, {});
    scorm.init(); scorm.setResult(90, true);
    const before = sets(lms).length, raw = version === '1.2' ? 'cmi.core.score.raw' : 'cmi.score.raw';
    expect(scorm.setResult(80, true)).toBe('kept'); expect(sets(lms).length).toBe(before); expect(lms.store[raw]).toBe('90');
    expect(scorm.setResult(100, true)).toBe(true); expect(lms.store[raw]).toBe('100');
  });
});

test('[LMS-04] SCORM 2004 sends progress_measure with each save, as two decimals between 0 and 1', () => {
  const { lms, scorm } = course('2004', {});
  scorm.init();
  scorm.save('{}', 'c2-intro', 0.4567); expect(lms.store['cmi.progress_measure']).toBe('0.46');
  scorm.save('{}', 'c2-intro', 7); expect(lms.store['cmi.progress_measure']).toBe('1.00');
});
