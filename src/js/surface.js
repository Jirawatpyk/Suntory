/* A picture in depths, and words on its surfaces (Chapter 5; spec MO-16, MO-17, SC-11; board "Chapter 5", approved 4 Dec 2026).
   Used by the scene (T03) and the reflection; the clue hunt (T09) will use it too.

   The picture, the screen's data:
     bg        the picture (its flat version: the chapter card and anything that does not take layers use it)
     size      [w, h] of the picture in its own pixels; needed with layers, surfaces or zoom
     layers    optional: { far, mid, near } the same picture in three depths, each the picture's size (tools/scene-layers.py builds them);
               stacked at rest they are the picture. clouds: { img, front, span } the far layer's clouds alone, drifting without end
               behind front (the far layer with a hole where the sky is); span: the width of the window they drift across, in % of the
               picture (one copy that far to the left makes the loop seamless). Leave layers out and the picture is flat and still.
     surfaces  optional: words that belong to things in the picture, kept as HTML (never in the image) so they translate and are read out:
               { kind, quad, w, h, layer, said, …its words }. A flat design w × h px, projected onto quad, its four corners in the
               picture's pixels (top left, top right, bottom right, bottom left), on the depth it belongs to ('mid' or 'near'; a flat
               picture takes them all). said: the same words as one sentence for the screen's hidden description (SC-03).
               kind 'record' { title, name, rows: [{ label, value, mark: 'old' | 'new' | 'none' }] }: a record on a screen; an old value is struck out
               kind 'calendar' { month, days: [7], first, count, cols: [8 x], rows: [6 y], note: { text, col, row } }: printed into the
                 picture's own grid (cols and rows: its lines in the design's pixels); first: the weekday column of the 1st; count: days
                 in the month (the cells outside it stay blank)
               kind 'note' and 'folder' { text }: written in pen on a sticky note, in marker on a folder
               kind 'mail' { title, rows: [{ from, time, subject }] }: an inbox on a screen, a bar then one row per email (SF.surface.MAIL: the
                 bar's and a row's height in the design's pixels, for a button placed by a row with point())
     zoom      optional: { x, y, s, phone: { x, y, s } } the picture held nearer, about x% y%, s times (on a phone, phone)
   Where words cannot look part of the picture, they do not go on it (decided 4 Dec 2026).
   The picture always paints in the light register: it is a photograph in both themes, and the words on it are part of it.

   SF.surface.check(sc, stop)  stops a screen whose picture data is missing or out of range
   SF.surface.plate(sc)        the picture's HTML
   SF.surface.said(sc)         the hidden description's sentences for the surfaces
   SF.surface.point(s, x, y)   where a point of a surface's design lands, in the picture's pixels
   SF.surface.fit(root)        keeps every picture-pixel layer under root on its picture, now and whenever its box changes */
var SF = window.SF || (window.SF = {});
SF.surface = (function () {
  'use strict';
  var h = function (t) { return SF.h(t); };
  var DEPTHS = ['far', 'mid', 'near'];

  /* the 3 × 3 homography (its 8 free numbers) taking the design's corners to the picture's */
  function solve(src, dst) {
    var A = [], b = [], i, r, c, k;
    for (i = 0; i < 4; i++) { var x = src[i][0], y = src[i][1], u = dst[i][0], v = dst[i][1];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v); }
    for (c = 0; c < 8; c++) {
      var m = c; for (r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r;
      var t = A[c]; A[c] = A[m]; A[m] = t; t = b[c]; b[c] = b[m]; b[m] = t;
      for (r = c + 1; r < 8; r++) { var f = A[r][c] / A[c][c]; for (k = c; k < 8; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; }
    }
    var out = []; for (c = 7; c >= 0; c--) { var sum = b[c]; for (k = c + 1; k < 8; k++) sum -= A[c][k] * out[k]; out[c] = sum / A[c][c]; }
    return out;   // u = (a x + b y + c) / (g x + h y + 1), v = (d x + e y + f) / (g x + h y + 1)
  }
  function hom(s) { return solve([[0, 0], [s.w, 0], [s.w, s.h], [0, s.h]], s.quad); }
  function point(s, x, y) { var m = hom(s), d = m[6] * x + m[7] * y + 1; return [(m[0] * x + m[1] * y + m[2]) / d, (m[3] * x + m[4] * y + m[5]) / d]; }
  function matrix(s) { var m = hom(s); return 'matrix3d(' + [m[0], m[3], 0, m[6], m[1], m[4], 0, m[7], 0, 0, 1, 0, m[2], m[5], 0, 1].join(',') + ')'; }

  function calendar(s) {
    var out = '<b class="t-cal__month">' + h(s.month) + '</b>', r, c;
    s.days.forEach(function (d, i) { out += '<span class="t-cal__day" style="left:' + (s.cols[i] + 6) + 'px;top:10px">' + h(d) + '</span>'; });
    for (r = 0; r < 5; r++) for (c = 0; c < 7; c++) {
      var n = r * 7 + c - s.first + 1;   // the day in this cell; a cell outside the month stays blank, so a note can be written there
      if (n >= 1 && n <= s.count) out += '<span class="t-cal__n' + (c > 4 ? ' is-weekend' : '') + '" style="left:' + (s.cols[c] + 7) + 'px;top:' + (s.rows[r] + 6) + 'px">' + n + '</span>';
    }
    if (s.note) out += '<span class="t-cal__pen" style="left:' + (s.cols[s.note.col] + 6) + 'px;top:' + (s.rows[s.note.row] + 30) + 'px">' + h(s.note.text) + '</span>';
    return out;
  }
  function record(s) {
    return '<div class="t-screen__bar">' + h(s.title) + '</div><div class="t-screen__body"><b class="t-screen__name">' + h(s.name) + '</b><dl>' +
      s.rows.map(function (row) { var v = h(row.value);
        return '<dt>' + h(row.label) + '</dt><dd' + (row.mark ? ' class="is-' + row.mark + '"' : '') + '>' + (row.mark === 'old' ? '<s>' + v + '</s>' : v) + '</dd>'; }).join('') + '</dl></div>';
  }
  var MAIL = { bar: 46, row: 84 };   // course.css .t-screen__bar and .t-minimail li use the same heights
  function mail(s) {
    return '<div class="t-screen__bar">' + h(s.title) + '</div><ul class="t-minimail">' + s.rows.map(function (r) {
      return '<li><span class="t-minimail__from">' + h(r.from) + '<i>' + h(r.time) + '</i></span><span class="t-minimail__sub">' + h(r.subject) + '</span></li>'; }).join('') + '</ul>';
  }
  function words(s) { return '<span>' + h(s.text) + '</span>'; }
  var KINDS = { record: { cls: 't-screen', html: record }, mail: { cls: 't-screen t-screen--mail', html: mail }, calendar: { cls: 't-cal', html: calendar }, note: { cls: 't-note', html: words }, folder: { cls: 't-folder', html: words } };
  function html(s) { var k = KINDS[s.kind];
    return '<div class="t-surf ' + k.cls + '" style="width:' + s.w + 'px;height:' + s.h + 'px;transform:' + matrix(s) + '">' + k.html(s) + '</div>'; }

  function check(sc, stop) {
    var n = function (v) { return typeof v === 'number' && isFinite(v); };
    var size = sc.size, ok = Array.isArray(size) && size.length === 2 && size.every(function (v) { return n(v) && v > 0; });
    if ((sc.layers || sc.surfaces || sc.zoom) && !ok) { stop('a picture with layers, surfaces or zoom needs its size [w, h] in its own pixels'); return; }
    if (sc.layers !== undefined) { var L = sc.layers || {};
      DEPTHS.forEach(function (d) { if (typeof L[d] !== 'string') stop('layers.' + d + ' must be a picture'); });
      if (L.clouds !== undefined && (!L.clouds || typeof L.clouds.img !== 'string' || typeof L.clouds.front !== 'string' || !n(L.clouds.span) || L.clouds.span <= 0 || L.clouds.span > 100))
        stop('layers.clouds must be { img, front, span } (span: a number above 0, up to 100)');
      if (sc.detail !== undefined) stop('a moving patch (detail) and layers do not go together: the patch would sit on the far layer'); }
    if (sc.zoom !== undefined) [sc.zoom, sc.zoom && sc.zoom.phone].forEach(function (z, k) { if (k && z === undefined) return;
      if (!z || !n(z.x) || !n(z.y) || !n(z.s) || z.x < 0 || z.x > 100 || z.y < 0 || z.y > 100 || z.s < 1 || z.s > 4) stop('zoom' + (k ? '.phone' : '') + ' must be { x, y, s }: x and y from 0 to 100, s from 1 to 4'); });
    if (sc.surfaces === undefined) return;
    if (!Array.isArray(sc.surfaces)) { stop('surfaces must be a list'); return; }
    sc.surfaces.forEach(function (s, i) { var w = 'surfaces[' + i + ']';
      if (!s || !KINDS[s.kind]) { stop(w + '.kind must be one of ' + Object.keys(KINDS).join(', ')); return; }
      if (!n(s.w) || !n(s.h) || s.w <= 0 || s.h <= 0) stop(w + ' needs w and h, numbers above 0');
      if (!Array.isArray(s.quad) || s.quad.length !== 4 || !s.quad.every(function (p) { return Array.isArray(p) && p.length === 2 && n(p[0]) && n(p[1]) && p[0] >= 0 && p[1] >= 0 && p[0] <= size[0] && p[1] <= size[1]; }))
        stop(w + '.quad must be four corners [x, y] inside the picture (' + size.join(' × ') + ')');
      if (sc.layers && s.layer !== 'mid' && s.layer !== 'near') stop(w + '.layer must be mid or near');
      if (typeof s.said !== 'string' || !s.said) stop(w + ' needs said: its words as a sentence for the hidden description');
      if (s.kind === 'record') { if (typeof s.title !== 'string' || typeof s.name !== 'string' || !Array.isArray(s.rows)) stop(w + ': a record needs title, name and rows');
        else s.rows.forEach(function (r, k) { if (!r || typeof r.label !== 'string' || typeof r.value !== 'string' || (r.mark !== undefined && ['old', 'new', 'none'].indexOf(r.mark) < 0)) stop(w + '.rows[' + k + '] must be { label, value, mark: old | new | none }'); }); }
      if (s.kind === 'calendar') {
        var lines = function (a, len) { return Array.isArray(a) && a.length === len && a.every(n); };
        if (typeof s.month !== 'string' || !Array.isArray(s.days) || s.days.length !== 7 || !lines(s.cols, 8) || !lines(s.rows, 6)) stop(w + ': a calendar needs month, 7 days, 8 cols and 6 rows');
        if (!n(s.first) || s.first < 0 || s.first > 6 || !n(s.count) || s.count < 28 || s.count > 31) stop(w + ': first 0 to 6, count 28 to 31');
        if (s.note !== undefined && (!s.note || typeof s.note.text !== 'string' || !n(s.note.col) || s.note.col < 0 || s.note.col > 6 || !n(s.note.row) || s.note.row < 0 || s.note.row > 4)) stop(w + '.note must be { text, col 0 to 6, row 0 to 4 }'); }
      if ((s.kind === 'note' || s.kind === 'folder') && typeof s.text !== 'string') stop(w + ' needs its text');
      if (s.kind === 'mail') { if (typeof s.title !== 'string' || !Array.isArray(s.rows) || !s.rows.length) stop(w + ': a mail screen needs title and rows');
        else s.rows.forEach(function (r, k) { if (!r || ['from', 'time', 'subject'].some(function (f) { return typeof r[f] !== 'string'; })) stop(w + '.rows[' + k + '] must be { from, time, subject }'); });
        if (n(s.h) && Array.isArray(s.rows) && MAIL.bar + MAIL.row * s.rows.length > s.h) stop(w + ': ' + s.rows.length + ' rows do not fit its height'); }
    });
  }

  /* The picture: its layers (or the flat picture) inside a zoom, inside the plate that pushes in. Each depth carries its own words, on a
     layer in the picture's own pixels (.t-pix) that fit() lays over it. */
  function plate(sc) {
    var L = sc.layers, by = { mid: '', near: '' };
    (sc.surfaces || []).forEach(function (s) { by[L ? s.layer : 'near'] += html(s); });
    var img = function (src, cls) { return SF.img(src, sc.crop, 'sf-scene__bg' + (cls ? ' ' + cls : '')); };
    var pix = function (inner, cls, style) { return inner ? '<div class="t-pix ' + cls + '"' + (style ? ' style="' + style + '"' : '') + '>' + inner + '</div>' : ''; };
    var inner = !L ? img(sc.bg) + pix(by.near + by.mid, 't-pix--words') : DEPTHS.map(function (d) {
      var sky = d === 'far' && L.clouds ? pix('<div class="t-clouds"><img src="' + h(SF.asset(L.clouds.img)) + '" alt=""><img class="t-clouds__wrap" src="' + h(SF.asset(L.clouds.img)) + '" alt=""></div>', 't-pix--sky', '--span:' + L.clouds.span + '%') + img(L.clouds.front) : '';
      return '<div class="t-layer t-layer--' + d + '">' + img(L[d]) + sky + pix(by[d] || '', 't-pix--words') + '</div>'; }).join('');
    var z = sc.zoom, zp = z && z.phone;
    var zs = z ? ' style="--zx:' + z.x + '%;--zy:' + z.y + '%;--zs:' + z.s + (zp ? ';--zx-p:' + zp.x + '%;--zy-p:' + zp.y + '%;--zs-p:' + zp.s : '') + '"' : '';
    return '<div class="t-plate' + (L ? ' t-plate--layers' : '') + '" data-theme="light"><div class="t-zoom' + (z ? ' t-zoom--on' : '') + '" data-w="' + sc.size[0] + '" data-h="' + sc.size[1] + '"' + zs + '>' + inner + '</div></div>';
  }
  function said(sc) { return (sc.surfaces || []).map(function (s) { return s.said; }); }
  /* A moment's small picture (the reflection's frames, the debrief's cards): its picture at pos, and its person or a screen. Decorative. */
  function frame(f) {
    return '<span class="t-strip__pic" style="background-image:url(' + h(SF.asset(f.bg)) + ');background-position:' + h(f.pos) + '">' +
      (f.who ? '<img src="' + h(SF.asset(f.who)) + '" alt="">' : '<i class="t-strip__screen"></i>') + '</span>';
  }

  /* A picture-pixel layer (.t-pix) is scaled and moved as object-fit: cover puts the picture in its box (at the picture's own object-position,
     which a cut may change: an upright tablet centres it), so a point of the picture and the same point of the layer are one. */
  function share(v, d) { return /%$/.test(v) ? parseFloat(v) / 100 : v === 'left' || v === 'top' ? 0 : v === 'right' || v === 'bottom' ? 1 : d; }
  function fit(root) {
    [].forEach.call(root.querySelectorAll('.t-zoom'), function (z) {
      var pixes = z.querySelectorAll('.t-pix'), pic = z.querySelector('.sf-scene__bg'); if (!pixes.length || !pic) return;
      var pw = +z.getAttribute('data-w'), ph = +z.getAttribute('data-h');
      function place() {
        var W = z.clientWidth, H = z.clientHeight, k = Math.max(W / pw, H / ph), at = (getComputedStyle(pic).objectPosition || '50% 50%').split(' ');
        var tx = (W - pw * k) * share(at[0], 0.5), ty = (H - ph * k) * share(at[1] || at[0], 0.5);
        [].forEach.call(pixes, function (p) { p.style.width = pw + 'px'; p.style.height = ph + 'px'; p.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + k + ')'; });
      }
      place();
      if (window.ResizeObserver) { var ro = new ResizeObserver(function () { if (!z.isConnected) { ro.disconnect(); return; } place(); }); ro.observe(z); }
    });
  }
  return { check: check, plate: plate, said: said, frame: frame, point: point, fit: fit, MAIL: MAIL };
})();
