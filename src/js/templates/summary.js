/* T11 Chapter summary (Style guide 2.13.0: StatementCard). Chapter 7, after the five votes (templates/vote.js). Board "Chapter 7" on the
   Design canvas, approved 5 Dec 2026.
   The closing line as its phrases, in its own order, each lit while it is spoken; beside each phrase, the statements that belong to it with
   the learner's own mark (a tick where the vote matched, an open ring where it did not). Nothing is counted: the votes are not scored. The
   phrases arrive as they are spoken; on a later visit everything is there at once.

   Data: { id, template: 'summary', eyebrow, statementLabel, vo: [line],
           parts: [{ text, links: [n, …] }] }  // the closing line as its phrases, in order (their words together are the line); links: the
                                               // statements (1-based, in the chapter's order) shown beside the phrase with the learner's mark */
(function () {
  'use strict';
  var h = SF.h, V = SF.vote, votesOf = V.votesOf, voteOf = V.voteOf, pic = V.pic, card = V.card;   // shared with the vote (src/js/vote-shared.js)
  SF.templates.summary = {
    texts: function (sc, add) { if (typeof sc.statementLabel === 'string') add('statement chip', sc.statementLabel.replace('{n}', '5')); },   // for the course data check's limits (engine.js LIMITS, LY-21)
    layout: 'story', ownAudio: true, mainClass: 't-main--vote sf-main--worded',
    check: function (sc, stop, warn) {
      if (!Array.isArray(sc.vo) || !sc.vo.length) { stop('the summary needs its lines (vo)'); return; }
      if (!Array.isArray(sc.parts) || !sc.parts.length) { stop('the summary needs its parts'); return; }
      var line = sc.vo.map(function (l) { return l && l.text; }).join(' ');
      if (SF.words.norm(sc.parts.map(function (p) { return p && p.text; }).join(' ')) !== SF.words.norm(line)) warn('the parts together must be the line, word for word');
      sc.parts.forEach(function (p, k) { if (!p || !Array.isArray(p.links)) stop('part ' + (k + 1) + ' must be { text, links }'); });
      if (typeof sc.statementLabel !== 'string' || sc.statementLabel.indexOf('{n}') < 0) stop('statementLabel must hold {n}');
    },
    render: function (sc, ctx) {
      var set = votesOf(sc), line = sc.vo.map(function (l) { return l.text; }).join(' ');
      function chip(n) {
        var s = set[n - 1]; if (!s) return '';
        var v = voteOf(ctx, s), mark = !v ? '' : v === s.expected ? SF.mark('correct', ', your vote matched') : '<span class="t-vote__off" aria-hidden="true"></span><span class="sf-visually-hidden">, your vote did not match</span>';
        return '<li class="t-vote__chip">' + pic(s.pic, 't-vote__chip-pic', s.crop) + '<span class="t-vote__chip-icon" aria-hidden="true">' + SF.icon(s.icon || 'info') + '</span>' +
          '<span class="t-vote__chip-name">' + h(sc.statementLabel.replace('{n}', n)) + '<span class="sf-visually-hidden">: ' + h(v ? s.statement.replace(/\.\s*$/, '') : s.statement) + '</span></span>' + mark + '</li>';   // the statement itself for screen readers: the picture that names it is decoration
      }
      ctx.main.innerHTML = '<div class="t-vote t-vote--summary"><div class="t-vote__col">' +
        card({ icon: 'list-checks', label: '<h1 id="sm-t" class="sf-eyebrow">' + h(sc.eyebrow || 'Summary') + '</h1>',
          body: '<ol class="t-vote__parts">' + sc.parts.map(function (p, k) {
            return '<li class="t-vote__part' + (k === 0 ? ' t-vote__part--lead' : '') + '"><p class="t-vote__phrase"><span>' + h(p.text) + '</span></p>' +
              (p.links.length ? '<ul class="t-vote__chips">' + p.links.map(chip).join('') + '</ul>' : '') + '</li>';
          }).join('') + '</ol>' }) + '</div></div>';
      var parts = [].slice.call(ctx.main.querySelectorAll('.t-vote__part')), starts = sc.parts.map(function (p) { return SF.words.from(p.text, line); });
      /* f: how far through the line (0..1); now: everything at once, nothing lit */
      function at(f, now) {
        parts.forEach(function (el, k) {
          var from = starts[k], to = k + 1 < starts.length ? starts[k + 1] : 1.01, on = now || f >= from;
          if (on && !el.classList.contains('is-on')) {
            el.classList.add('is-on');
            if (!now && ctx.phone()) el.scrollIntoView({ block: 'nearest', behavior: SF.motion.on() ? 'smooth' : 'auto' });   // on a phone the phrase being spoken is brought into view
          }
          el.classList.toggle('is-said', !now && f >= from && f < to);
        });
      }
      if (ctx.seen) at(1, true);
      ctx.say(sc.vo, function () { at(1, true); ctx.done(ctx.seen); }, { onLine: function () { at(0); }, onProgress: function (_line, _i, f) { at(f); } });
    }
  };
})();
