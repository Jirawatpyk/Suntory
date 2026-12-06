#!/usr/bin/env python3
"""Builds the depth layers of a scene picture from DxT's Grok segments of it (Chapter 5, spec MO-16).

Usage: python tools/scene-layers.py tools/layers/<picture>.json

The config names the master picture and its segments folder (both outside the repo, see docs/sources.md), which segments are the
middle and the near depth, and where to write. The script:
1. finds where each segment sits in the master (Grok exports each piece cropped to itself, without its place), by correlation;
2. writes three layers of the master's size: far (everything else, with what the nearer layers hid filled in from its surroundings,
   so a few pixels can show when the layers move), mid and near (the master's own pixels where their segments are, transparent elsewhere);
3. optionally splits the far layer's sky from its clouds (the clouds drift behind the window frames, MO-17): a far layer without
   clouds, the clouds alone, and the far layer's front with a hole where the sky is;
4. checks that the layers stacked are the master again (the frame at rest), and reports how far any pixel is off;
5. optionally ("glow": a colour, "#rrggbb") writes the near layer's glow: its shape in that colour, grown and blurred, laid over the
   near layer: it shows as light around the thing, its soft edge lit too, its inside never covered (Chapter 7's votes, VT-12). An image, not a CSS mask: a mask is fetched under CORS and
   a course opened from file:// (the tests, a local preview) could not load it;
6. optionally ("front": segments) writes a front layer: what stands in front of the near thing (a desk before a person, Chapter 1's
   working days), cut out of the near and middle layers and stacked over them and over the glow, so the near thing can move behind it.
Needs numpy and Pillow."""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter

cfg_path = sys.argv[1]
cfg = json.load(open(cfg_path, encoding='utf-8'))
root = os.path.dirname(os.path.abspath(cfg_path))
def at(p): return p if os.path.isabs(p) else os.path.normpath(os.path.join(root, p))
master = np.asarray(Image.open(at(cfg['master'])).convert('RGB')).astype(np.float32)
H, W = master.shape[:2]
seg_dir = at(cfg['segments'])
out = at(cfg['out'])

def locate(path):
    """Where a segment (RGBA, cropped to itself) sits in the master: the place with the least squared difference over its opaque pixels."""
    a = np.asarray(Image.open(path).convert('RGBA')).astype(np.float32) / 255
    M = (a[:, :, 3] > 0.5).astype(np.float32); T = a[:, :, :3]; img = master / 255
    step = 4; I = img[::step, ::step]; Ms = M[::step, ::step]; Ts = T[::step, ::step]
    h, w = Ms.shape; HH, WW = I.shape[:2]
    def corr(A, K):
        F = np.fft.rfft2(A, s=(HH + h, WW + w)); G = np.fft.rfft2(K[::-1, ::-1], s=(HH + h, WW + w))
        return np.fft.irfft2(F * G, s=(HH + h, WW + w))[h - 1:HH, w - 1:WW]
    ssd = corr((I ** 2).sum(2), Ms)
    for c in range(3): ssd -= 2 * corr(I[:, :, c], Ms * Ts[:, :, c])
    y, x = np.unravel_index(np.argmin(ssd), ssd.shape); y *= step; x *= step
    best = None
    for dy in range(-step, step + 1):
        for dx in range(-step, step + 1):
            yy, xx = y + dy, x + dx
            if yy < 0 or xx < 0 or yy + M.shape[0] > H or xx + M.shape[1] > W: continue
            e = (((img[yy:yy + M.shape[0], xx:xx + M.shape[1]] - T) ** 2).sum(2) * M).sum() / M.sum()
            if best is None or e < best[0]: best = (e, xx, yy)
    return best[1], best[2], a[:, :, 3], best[0]

def refine(m, r):
    """A segment's ragged cut (Grok's alpha is 0 or 1, and on a soft edge it wanders) made into a smooth outline: the mask blurred by r px
    and cut again at its middle, with an edge of about 2 px for anti-aliasing. The thing keeps its solid inside and the layers still stack
    to the master at rest; a layer moving over the one behind shows a clean edge, not the segment's jagged one (Chapter 8, UI review of
    6 Dec 2026). "refine": r in a config turns it on; without it the layers are as before."""
    b = np.asarray(Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8), 'L').filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255
    return np.clip((b - 0.62) * 8 * r / 6 + 0.5, 0, 1).astype(np.float32)   # cut a touch inside the middle: the blurred band just outside the thing (its edge mixed with what is behind it) stays with what is behind

def mask_of(names):
    m = np.zeros((H, W), np.float32)
    for n in names:
        x, y, alpha, err = locate(os.path.join(seg_dir, n))
        if err > 0.01: print('  warning: %s matches loosely (%.4f)' % (n, err))
        h, w = alpha.shape
        m[y:y + h, x:x + w] = np.maximum(m[y:y + h, x:x + w], alpha)
    if cfg.get('refine') and names: m = refine(m, int(cfg['refine']))
    return m

def grow(m, r): return np.asarray(Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(r))).astype(np.float32) / 255

def smooth_up(img, shape):
    """A pyramid level carried up to the next size, bilinear: repeated pixels left stepped blocks in a filled hole, seen round a near
    thing while it moves (Chapter 7's votes, UI review of 5 Dec 2026)."""
    h, w = shape
    return np.dstack([np.asarray(Image.fromarray(img[..., c].astype(np.float32), 'F').resize((w, h), Image.BILINEAR)) for c in range(img.shape[2])])

def fill(img, known):
    """Unknown pixels filled from their surroundings (push-pull: averaged down a pyramid of known pixels, then carried back up), so a hole's
    edge takes the colour just outside it: stacked at rest, a nearer layer's soft edge lies over the wall that was really behind it."""
    k = (known > 0.5).astype(np.float32)
    levels = [(img * k[..., None], k)]
    while min(levels[-1][1].shape) > 1:
        a, w = levels[-1]; H2, W2 = (a.shape[0] + 1) // 2 * 2, (a.shape[1] + 1) // 2 * 2
        a = np.pad(a, ((0, H2 - a.shape[0]), (0, W2 - a.shape[1]), (0, 0))); w = np.pad(w, ((0, H2 - w.shape[0]), (0, W2 - w.shape[1])))
        a = a.reshape(H2 // 2, 2, W2 // 2, 2, 3).sum((1, 3)); w = w.reshape(H2 // 2, 2, W2 // 2, 2).sum((1, 3))
        levels.append((a, w))
    out = levels[-1][0] / np.maximum(levels[-1][1], 1e-6)[..., None]
    for a, w in reversed(levels[:-1]):
        up = smooth_up(out, a.shape[:2])
        t = np.clip(w, 0, 1)[..., None]
        out = np.where(w[..., None] > 0, (a / np.maximum(w, 1e-6)[..., None]) * t + up * (1 - t), up)
    return np.where(k[..., None] > 0, img, out)

def save(arr, alpha, name, q):
    data = np.dstack([arr, alpha * 255]) if alpha is not None else arr
    Image.fromarray(np.clip(data, 0, 255).astype(np.uint8), 'RGBA' if alpha is not None else 'RGB').save(os.path.join(out, name), quality=q, method=6)

print(cfg['master'])
near = mask_of(cfg['near'])
for x0, y0, x1, y1 in cfg.get('near_boxes', []): near[y0:y1, x0:x1] = 1   # pieces with no segment of their own, in front of a near one
for b in cfg.get('near_yellow', []):   # a yellow note with no segment: its yellow pixels
    x0, y0, x1, y1 = b; r = master[y0:y1, x0:x1]
    near[y0:y1, x0:x1] = np.maximum(near[y0:y1, x0:x1], ((r[:, :, 0] > 200) & (r[:, :, 2] < 170)).astype(np.float32))
front = mask_of(cfg.get('front', []))
near = near * (front < 0.98)   # the thing is behind what stands in front of it: cut where the front is solid, as the middle depth is cut under the near
mid = mask_of(cfg['mid']) * (near < 0.98) * (front < 0.98)   # cut only where the near layer is solid: under its soft edge the middle depth stays, as at rest
# Grok's segments do not quite touch: a few pixels of each soft edge belong to none of them. Each such gap goes to the nearer layer beside it
# (near first, then mid), so stacked at rest the layers are the master there too, and the far layer never shows through.
near = np.maximum(near, ((grow(near, 9) > 0.5) & (np.maximum(np.maximum(near, mid), front) < 0.5)).astype(np.float32))
mid = np.maximum(mid, ((grow(mid, 9) > 0.5) & (np.maximum(np.maximum(near, mid), front) < 0.5)).astype(np.float32))
if 'front' in cfg: front = np.maximum(front, ((grow(front, 9) > 0.5) & (np.maximum(np.maximum(near, mid), front) < 0.5)).astype(np.float32))
nearer = np.maximum(np.maximum(near, mid), front)
known = (grow(nearer, 5) < 0.02).astype(np.float32)   # no trace of a nearer layer's edge stays behind it
far = fill(master, known)
p = cfg['prefix']
save(master, mid, p + '-mid.webp', 88)
save(master, near, p + '-near.webp', 90)
if 'glow' in cfg:
    rgb = np.array([int(cfg['glow'][i:i + 2], 16) for i in (1, 3, 5)], np.float32)
    g = np.asarray(Image.fromarray((np.clip(near, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(18))).astype(np.float32) / 255
    g = np.asarray(Image.fromarray((np.clip(g * 2.5, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(14))).astype(np.float32) / 255
    inner = 1 - grow(1 - np.clip(near, 0, 1), 7)   # the thing's solid inside, short of its soft edge
    g = g * (1 - inner)   # laid over the thing (vote.js), so its soft edge is lit too: under it, the edge's own pixels showed pale or dark round the light; never over its inside (UI review)
    save(np.broadcast_to(rgb, master.shape).copy(), g, p + '-glow.webp', 90)
if 'front' in cfg: save(master, front, p + '-front.webp', 90)
if 'clouds' in cfg:
    c = cfg['clouds']
    clouds = mask_of(c['clouds']); sky = mask_of(c['sky']); skyall = np.maximum(sky, clouds)
    clear = fill(master, (sky > 0.99) * (grow(clouds, 7) < 0.01))
    cm = (np.clip(grow(clouds, 5), 0, 1) * (skyall > 0))[..., None]
    far = far * (1 - cm) + clear * cm
    save(far, None, p + '-far.webp', 86)
    save(master, clouds, p + '-clouds.webp', 90)
    save(far, 1 - skyall, p + '-far-front.webp', 88)
    stack = [Image.open(os.path.join(out, p + n)).convert('RGBA') for n in ['-far.webp', '-clouds.webp', '-far-front.webp', '-mid.webp', '-near.webp']]
else:
    save(far, None, p + '-far.webp', 86)
    stack = [Image.open(os.path.join(out, p + n)).convert('RGBA') for n in ['-far.webp', '-mid.webp', '-near.webp']]
if 'front' in cfg: stack.append(Image.open(os.path.join(out, p + '-front.webp')).convert('RGBA'))
comp = stack[0]
for s in stack[1:]: comp.alpha_composite(s)
d = np.abs(np.asarray(comp.convert('RGB')).astype(int) - master.astype(int))
print('stacked at rest against the master: mean %.2f, 99%% of pixels within %d levels' % (d.mean(), np.percentile(d, 99)))
