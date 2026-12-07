#!/usr/bin/env python3
"""The pieces for the Final Assessment's three motions of their own (board "After Chapter 8", E12, 6 Dec 2026), cut from the near layers
tools/scene-layers.py made (tools/layers/qp02.json, qp09.json, qp10.json). Each piece is the picture's full size, transparent elsewhere,
so it sits on the plate exactly where it is in the picture.
  q2   qp02-bar.webp      the marked (yellow) line on the screen, as a paler, brighter copy with a soft edge: it lights once
  q9   qp09-l.webp        the first of the two receipts: a see-through copy of it slides onto the second and fades (the same receipt again)
  q10  qp10-cell-N.webp   each yellow day of the calendar, brighter, with a halo, in reading order: they light in turn
Only what the scenario already says moves, never the answer (QU-08). Usage: python tools/qp-pieces.py [src/media/img]. Needs numpy and Pillow."""
import os, sys
import numpy as np
from PIL import Image, ImageFilter

D = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'media', 'img')


def rgba(n): return np.asarray(Image.open(os.path.join(D, n)).convert('RGBA')).astype(np.float32)


def save(rgb, a, n):
    Image.fromarray(np.dstack([np.clip(rgb, 0, 255), np.clip(a, 0, 255)]).astype(np.uint8), 'RGBA').save(os.path.join(D, n), quality=90, method=6)
    print(n, 'opaque px', int((a > 128).sum()))


def comps(mask, min_px=400):
    """the connected parts of a boolean mask (4-neighbour flood fill), largest first"""
    lab = np.zeros(mask.shape, np.int32); out = []; H, W = mask.shape; k = 0
    ys, xs = np.nonzero(mask)
    for y0, x0 in zip(ys, xs):
        if lab[y0, x0]: continue
        k += 1; st = [(y0, x0)]; lab[y0, x0] = k; px = []
        while st:
            y, x = st.pop(); px.append((y, x))
            for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= yy < H and 0 <= xx < W and mask[yy, xx] and not lab[yy, xx]: lab[yy, xx] = k; st.append((yy, xx))
        if len(px) >= min_px: out.append(np.array(px))
    return sorted(out, key=len, reverse=True)


def grown(m, r): return np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(r))) > 127


def halo(mm, blur): return np.asarray(Image.fromarray((mm * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(blur))).astype(np.float32)


# q9: the near layer is the two receipts; the first is everything left of the emptiest column between them
n = rgba('qp09-near.webp'); a = n[..., 3]; cols = (a > 40).sum(0); xs = np.nonzero(cols)[0]
lo, hi = xs[0] + (xs[-1] - xs[0]) // 4, xs[0] + 3 * (xs[-1] - xs[0]) // 4
mid = lo + int(np.argmin(cols[lo:hi]))
L = a.copy(); L[:, mid:] = 0
save(n[..., :3], L, 'qp09-l.webp')

# q10: each yellow day of the calendar, a brighter copy of it, one image per day, row by row
n = rgba('qp10-near.webp'); a = n[..., 3]; rgb = n[..., :3]
yel = (a > 200) & (rgb[..., 0] > 200) & (rgb[..., 1] > 160) & (rgb[..., 2] < 150)
cells = sorted(comps(yel, 300), key=lambda p: (int(p[:, 0].mean() // 60), p[:, 1].mean()))
lit = np.array([255, 226, 96], np.float32)
for i, p in enumerate(cells):
    mm = np.zeros(a.shape, bool); mm[p[:, 0], p[:, 1]] = True; mm = grown(mm.astype(np.float32), 5)
    save(np.broadcast_to(lit, rgb.shape).copy(), np.maximum(mm * 255.0, halo(mm, 10) * 0.8), 'qp10-cell-%d.webp' % i)
print('q10 days', len(cells))

# q2: the marked line on the screen, lit: a paler, brighter copy with a soft edge
n = rgba('qp02-near.webp'); a = n[..., 3]; rgb = n[..., :3]
bar = (a > 200) & (rgb[..., 0] > 215) & (rgb[..., 1] > 195) & (rgb[..., 2] < 185)
p = comps(bar, 800)[0]; mm = np.zeros(a.shape, bool); mm[p[:, 0], p[:, 1]] = True; mm = grown(mm.astype(np.float32), 5)
save(np.broadcast_to(np.array([255, 240, 150], np.float32), rgb.shape).copy(), np.maximum(mm * 230.0, halo(mm, 12) * 0.7), 'qp02-bar.webp')
