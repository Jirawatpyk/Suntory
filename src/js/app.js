/* Boot: connect to the LMS, restore progress, show the start gate. */
(function () {
  'use strict';
  function boot() {
    if (SF.engine.langTag.test(COURSE.lang)) document.documentElement.lang = COURSE.lang;   // the page's language comes from the data (ST-02); index.html's en-GB stays for the moment before, and when the tag is malformed (the data check reports it)
    SF.chrome.init();
    var retry = null;
    var s = SF.scorm.init({ onSaveError: function (failed) {
      if (!failed) { SF.chrome.clearNotice('save'); if (retry) { clearTimeout(retry); retry = null; } return; }
      SF.chrome.notice('save');
      if (!retry) retry = setTimeout(function () { retry = null; SF.state.save(); }, 10000);   // keeps trying every 10 s until the LMS accepts it
    } });
    if (SF.scorm.orphan || SF.scorm.refused) SF.chrome.notice('lms');
    // review or browse mode: the start gate shows the review notice where it belongs (engine.js gate(), LMS-23)
    var restored = SF.state.load(s.suspend);
    SF.engine.boot(restored);
    window.__course = { state: SF.state, scorm: SF.scorm, engine: SF.engine, audio: SF.audio };   // for the test scripts
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
