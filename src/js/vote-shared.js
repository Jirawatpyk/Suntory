/* Chapter 7's statements (T11), shared by the vote (templates/vote.js) and the chapter summary (templates/summary.js): the chapter's vote
   screens, the learner's vote on one, a picture's box and the StatementCard. A module of its own, so neither template reaches into the
   other's file. */
window.SF = window.SF || {};
SF.vote = (function () {
  'use strict';
  function votesOf(sc) { return COURSE.screens.filter(function (s) { return s.template === 'vote' && s.chapter === sc.chapter; }); }
  function voteOf(ctx, s) { var a = ctx.answerOf(s.id); return a === 'a' || a === 'n' ? a : null; }
  function pic(src, cls, crop) { return src ? '<span class="' + cls + '" aria-hidden="true">' + SF.img(src, crop) + '</span>' : ''; }
  /* StatementCard: an icon, a label, then the words (and on the vote, the record). Not a named region: its heading is the screen's h1, and a
     region named by it was read twice on arrival ("CHAPTER 7 IN SHORT, region, CHAPTER 7 IN SHORT, heading": NVDA, 9 Dec 2026; SH-42). */
  function card(o) {
    return '<section class="sf-statement"><div class="sf-statement__top">' + (o.icon ? '<span class="sf-statement__icon" aria-hidden="true">' + SF.icon(o.icon) + '</span>' : '') +
      o.label + (o.steps || '') + '</div>' + o.body + '</section>';
  }
  return { votesOf: votesOf, voteOf: voteOf, pic: pic, card: card };
})();
