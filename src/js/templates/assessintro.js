/* AssessmentIntro (Style guide 2.19.0): the Final Assessment's opening screen, a-intro (board "After Chapter 8", E1 and E14 = A, 6 Dec 2026).
   It tells the learner what changes before question 1 (GUIDE 03 event 2, expectations; GUIDE 09, lower anxiety). No narration and nothing to
   do on the screen, so it adds no interactive moment (the course stays at 7 of 8).
   - Left, the brief: the big "10" and "questions" (the section's own title), ten dots with as many filled as the pass mark needs, the pass
     sentence, and the two rules, each with its icon.
   - Right, the cases: each question's own picture (far and near layers, whole) with its area, dealt in one by one, so the learner sees the
     whole test before it starts. The pictures are decorative; the area names are read out as a list.
   - The footer's main button starts it (nextLabel).
   Data: { id, template: 'assessintro', title, pass, rules: [{ icon, text }], nextLabel } */
(function () {
  'use strict';
  var h = SF.h;
  function check(sc, stop, warn) {
    if (!sc.pass || !Array.isArray(sc.rules) || !sc.rules.length) stop('needs pass and rules');
    var n = SF.assessment.questions().length, need = Math.round(SF.scorm.passMark * n);
    if (sc.pass.indexOf(need + ' of ' + n) < 0 || sc.pass.indexOf(Math.round(SF.scorm.passMark * 100) + '%') < 0) warn('the pass sentence does not say ' + Math.round(SF.scorm.passMark * 100) + '% (' + need + ' of ' + n + '), the pass mark the dots show');
    sc.rules.forEach(function (r, k) { if (!r || !r.icon || !r.text) stop('rule ' + (k + 1) + ' needs an icon and a text'); });
  }
  SF.templates.assessintro = {
    texts: function (sc, add, arr) { add('pass sentence', sc.pass); arr(sc.rules).forEach(function (r) { if (r) add('opening rule', r.text); }); },   // for the course data check's limits (engine.js LIMITS, LY-21)
    layout: 'page', mainClass: 't-main--ai', check: check,
    settle: 3000,   // ms until the brief, the pass dots and the cases have arrived: Next is lit then (MO-22)
    render: function (sc, ctx) {
      var Q = SF.assessment.questions(), sec = (COURSE.sections || []).filter(function (s) { return s.key === 'assessment'; })[0] || {};
      var m = /(\d+)\s+(\D+)$/.exec(sec.title || '') || [null, String(Q.length), 'questions'];
      m[1] = String(Q.length);   // the number is the questions there are; the word is the section title's
      ctx.header('page', { eyebrow: h(COURSE.title), title: sc.title });   // the eyebrow is set as HTML
      var pass = Math.round(SF.scorm.passMark * Q.length);
      var dots = Q.map(function (_q, i) { return '<i class="t-ai__dot' + (i < pass ? ' is-on' : '') + '" style="--k:' + i + '"></i>'; }).join('');
      var cases = Q.map(function (q, i) {
        var p = q.pic || {};
        return '<li class="t-ai__case" style="--k:' + i + '"><span class="t-ai__pic" aria-hidden="true">' + (p.far ? [p.far, p.near].map(function (src) { return '<img src="' + h(SF.asset(src)) + '" alt="" style="object-position:' + h(p.origin || '50% 50%') + '">'; }).join('') : '') + '</span>' +
          '<span class="t-ai__area">' + SF.icon((COURSE.areaIcons || {})[q.area] || 'info', 'sf-icon') + '<span>' + h(q.area) + '</span></span></li>';
      }).join('');
      ctx.main.innerHTML = '<div class="t-ai' + (ctx.seen ? ' t-ai--seen' : '') + '">' +
        '<section class="t-ai__brief">' +
        '<h1 id="ai-t" class="t-ai__h"><span class="t-ai__n">' + h(m[1]) + '</span><span class="t-ai__w">' + h(m[2]) + '</span></h1>' +
        '<div class="t-ai__pass"><span class="t-ai__dots" aria-hidden="true">' + dots + '</span><p>' + h(sc.pass) + '</p></div>' +
        '<ul class="t-ai__rules" role="list">' + sc.rules.map(function (r, k) { return '<li style="--k:' + k + '"><span class="t-ai__ic" aria-hidden="true">' + SF.icon(r.icon, 'sf-icon') + '</span>' + h(r.text) + '</li>'; }).join('') + '</ul></section>' +
        '<ol class="t-ai__cases" role="list" aria-label="' + h(m[1] + ' ' + m[2]) + '">' + cases + '</ol></div>';
      ctx.next(true, '');   // open from the start; the engine completes it (mode auto) and lights Next once it is still (settle, MO-22)
    }
  };
})();
