/* Boot: connect to the LMS, restore progress, show the start gate. */
(function () {
  'use strict';
  function boot() {
    SF.chrome.init();
    var s = SF.scorm.init({ onSaveError: function (failed) { if (failed) SF.chrome.notice('save'); else SF.chrome.clearNotice('save'); } });
    var restored = SF.state.load(s.suspend);
    SF.engine.boot(restored);
    window.__course = { state: SF.state, scorm: SF.scorm, engine: SF.engine };   // for the test scripts
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
