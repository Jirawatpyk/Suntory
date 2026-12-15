/* Lists the lines whose screen shows something at a phrase, so their cue time can be measured after recording and written into
   COURSE.timing (src/data/course.js). Usage: node tools/cues.cjs   (needs Playwright)
   For each: the line's id, the phrase, where the even clock puts it (share of the line), and the recorded second if one is set. */
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); await p.goto('file://' + path.resolve(__dirname, '../src/index.html?fast=1'));
  const rows = await p.evaluate(() => { const out = [], T = COURSE.timing || {}; const add = (sc, l, phrase, what) => { const at = SF.words.startOf(phrase, l.text); if (at > 0) out.push({ screen: sc.id, line: l.id, what, phrase, share: at.toFixed(2), seconds: ((T[l.id] || []).find(x => x[1] === phrase) || [''])[0] }); };
    COURSE.screens.forEach(sc => { (Array.isArray(sc.vo) ? sc.vo : []).forEach(l => { (!l.traits ? [] : Array.isArray(l.traits) ? l.traits : [l.traits]).forEach(g => (g && Array.isArray(g.items) ? g.items : []).forEach(t => typeof t === 'string' ? add(sc, l, t, 'trait') : add(sc, l, t && t.at, 'trait: ' + (t && t.text)))); if (l.lesson) add(sc, l, l.lesson.text, 'lesson'); });
      if (sc.template === 'triangle') { (sc.part === 'form' && Array.isArray(sc.sides) ? sc.sides : []).forEach(s => s && s.vo && typeof s.words === 'string' && s.words.split(' · ').forEach(w => add(sc, s.vo, w, s.inside ? 'quote' : 'key word')));
        if (sc.all) add(sc, sc.all.vo, sc.all.from, 'side taken away'); if (sc.payoff && sc.why) add(sc, sc.why, sc.payoff.from, 'key thing taken'); }
      if (sc.template === 'character') { const L = sc.vo || [];   // Chapter 1 (T04): the others stay at "Any of them", the reveal lands on the name
        if (L[0]) add(sc, L[0], 'Any of them', 'any of them');
        if (sc.people && sc.people[sc.reveal] && L[sc.revealAt]) add(sc, L[sc.revealAt], sc.people[sc.reveal].name, 'reveal'); }
      if (sc.template === 'meet') { const L = sc.vo || [];   // Chapter 4 (T17): the badge, the slip's rows, the watch points
        if (sc.badge && L[sc.badge.line]) add(sc, L[sc.badge.line], sc.badge.at, 'badge');
        (sc.slip && Array.isArray(sc.slip.rows) ? sc.slip.rows : []).forEach(r => r && L[r.line] && add(sc, L[r.line], r.at, 'slip: ' + r.text));
        if (sc.watch && L[sc.watch.line]) (sc.watch.items || []).forEach(t => t && add(sc, L[sc.watch.line], typeof t === 'string' ? t : t.at, 'watch point')); }
      if (sc.template === 'chain' && sc.vo && sc.vo[0]) { const l = sc.vo[0], R = sc.review || {};   // Chapter 3's bridge: the drawing and the column, each at its phrase
        add(sc, l, sc.path, 'path'); add(sc, l, sc.lesson, 'lesson'); (sc.duties || []).forEach(d => d && add(sc, l, d.text, 'duty'));
        if (sc.independent) add(sc, l, sc.independent.text, 'independent'); add(sc, l, R.label, 'review');
        (R.items || []).forEach(d => d && add(sc, l, d.text, 'review check')); if (sc.inbox) add(sc, l, sc.inbox.at, 'inbox'); }
      if (sc.template === 'desk') {   // Chapter 3's inbox: the dolly, and the steps of a feedback line that says all three (desk.js stepFollow)
        if (sc.dolly && sc.intro && sc.intro[0]) add(sc, sc.intro[0], sc.dolly, 'dolly');
        (sc.requests || []).forEach(r => { if (!r || !r.vo) return; const S = [r.pause || 'Pause', r.check || 'Check', r.ask || 'Ask'];   // as desk.js steps()
          if (S.every(p => SF.words.has(p, r.vo.text))) S.forEach((p, k) => add(sc, r.vo, p, ['step: Pause', 'step: Check', 'step: Ask'][k])); }); }
      if (sc.template === 'routine' && sc.vo) {   // Chapter 3's key point: the pointer stops, then Erica rises
        if (sc.vo[0]) add(sc, sc.vo[0], sc.stop, 'pointer stops'); if (sc.vo[1] && sc.next) add(sc, sc.vo[1], sc.next.at, 'next'); }
      const L = Array.isArray(sc.vo) ? sc.vo : [];
      if (sc.template === 'reflect' && L[0]) add(sc, L[0], sc.lesson, 'lesson');   // Chapter 5's reflection: the two halves come together
      if (sc.template === 'case') {   // Chapter 6's case studies (case.js at()): the points and the figure on the case line, the lesson from its phrase
        const c = L[sc.caseAt]; if (c) { (sc.points || []).forEach(p => p && add(sc, c, p.at, 'point: ' + p.text)); if (sc.figure) add(sc, c, sc.figure.at, 'figure'); }
        if (sc.lessonFrom && L[sc.lessonAt]) add(sc, L[sc.lessonAt], sc.lessonFrom, 'lesson'); }
      if (sc.template === 'summary') { if (L.length === 1) (sc.parts || []).forEach(p => p && add(sc, L[0], p.text, 'part'));   // Chapter 7's summary: each part lights at its words
        else out.push({ screen: sc.id, line: '?', what: 'NOT LISTED', phrase: 'summary.js times its parts over its lines joined: one line per summary here', share: '-', seconds: '' }); }
      if (sc.template === 'pov') (((sc.focus || {}).cues || []).map(c => [c, 'focus: ' + c.zone]).concat((sc.notes || []).map(n => [n, 'note: ' + n.text]), sc.key ? [[sc.key, 'key thing']] : [], sc.seal ? [[sc.seal, 'seal']] : []))
        .forEach(([c, what]) => c && L[c.line] && c.at && add(sc, L[c.line], c.at, what));   // Chapter 8's points of view (pov.js lineAt)
      if (sc.template === 'concern' && L[0]) { ((sc.reasons || {}).items || []).forEach(r => r && add(sc, L[0], r.at, 'reason: ' + r.text));   // c8-concern (concern.js at())
        add(sc, L[0], sc.turn, 'turn'); add(sc, L[0], sc.lowAt, 'low'); if (sc.seal) add(sc, L[0], sc.seal.at, 'seal'); }
      if (sc.template === 'routes') { if (L[0]) (sc.routes || []).forEach(r => r && add(sc, L[0], r.at, 'route: ' + r.name));   // c8-routes: the routes on the first line, the fact and everyone on the second
        if (L[1]) { if (sc.fact) add(sc, L[1], sc.fact.at, 'fact'); if (sc.everyone) add(sc, L[1], sc.everyone.at, 'everyone'); } }
      if (sc.template === 'casefile') { if (L[0]) { (sc.findings || []).forEach(x => x && add(sc, L[0], x.at, 'finding')); if (sc.rewind) add(sc, L[0], sc.rewind.at, 'rewind'); }   // c8-findings, c8-prevent
        if (sc.feedback) (sc.gates || []).forEach(g => g && add(sc, sc.feedback, g.at, 'gate: ' + g.tag)); }
      if (sc.template === 'split' && L[0]) { (sc.duties || []).forEach(d => d && d.at && add(sc, L[0], d.at, 'duty')); add(sc, L[0], sc.at, 'split'); }   // c8-controls
      if (sc.template === 'takeaways') {   // the takeaways: each card from its sentence (takeaways.js), the pointer stops on the last line
        const sentences = t => (t.match(/[^.!?]+[.!?]+(\s|$)/g) || []).map(s => s.trim());
        (sc.cards || []).forEach(c => { const l = L[c[0]]; if (l && c[1] >= 0) add(sc, l, sentences(l.text)[c[1]], 'card'); });
        if (sc.approve && L.length) add(sc, L[L.length - 1], sc.approve.stop, 'pointer stops'); } });
    /* where the subtitle changes inside a line, on a desktop and on a phone (audio.js split): timed like a picture, by a short phrase its line has once */
    const n = t => { const x = SF.words.norm(t); return x ? x.split(' ').length : 0; }, seen = {}, walk = (o, sc) => { if (!o || typeof o !== 'object') return;
      if (/^C\d-\d\d$/.test(o.id) && typeof o.text === 'string' && !o.silent && !seen[o.id]) { seen[o.id] = 1; const all = n(o.text), at = {};
        [['desktop', 140], ['phone', 90]].forEach(([where, max]) => SF.audio.cues(o.text, max).slice(1).reduce((k, c, i, rest) => { (at[k] = at[k] || { where: [], text: c.text }).where.push(where); return k + n(c.text); }, n(SF.audio.cues(o.text, max)[0].text)));
        Object.keys(at).forEach(k => { const w = at[k].text.split(' '), t = (T[o.id] || []).find(x => Math.round(SF.words.startOf(x[1], o.text) * all) === +k); let j = Math.min(3, w.length); while (j < w.length && Math.round(SF.words.startOf(w.slice(0, j).join(' '), o.text) * all) !== +k) j++;
          out.push({ screen: sc.id, line: o.id, what: 'subtitle, ' + at[k].where.join(' and '), phrase: t ? t[1] : w.slice(0, j).join(' ').replace(/[^\w’”"']+$/, ''), word: +k, share: (k / all).toFixed(2), seconds: t ? t[0] : '' }); }); }
      Object.keys(o).forEach(k => walk(o[k], sc)); };
    COURSE.screens.forEach(sc => walk(sc, sc));
    return out; });
  if (process.argv.includes('--json')) console.log(JSON.stringify(rows)); else { console.log('screen        line     what              share  seconds  phrase'); rows.forEach(r => console.log(r.screen.padEnd(13), r.line.padEnd(8), r.what.padEnd(17), r.share.padEnd(6), String(r.seconds || '-').padEnd(8), r.phrase)); console.log(rows.length + ' row(s); two that share a phrase share one entry. Lines not listed need no time.'); }
  await b.close(); })().catch(e => { console.error('FAILED', e.message); process.exit(1); });
