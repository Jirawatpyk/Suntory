#!/usr/bin/env python3
"""Chapter 3's desk in three depths (c3-inbox, c3-key; spec DK-01), from DxT's P1 picture and its Grok segments (docs/pictures-ch3.md).

Usage: python -I tools/c3desk-layers.py "<Backgrounds/P1 · the desk in three depths.jpg>" <its segments, unzipped> src/media/img

Not tools/scene-layers.py: Grok gave no clean laptop or notebook piece for P1, so the near depth is what the far and middle pieces leave
inside the desk top's area (the laptop, the mug, the plant, the notebook and pen), found from seed points in the picture, as
tools/soft.py is written for its one picture. Writes c3desk.webp (the picture) and c3desk-far/-mid/-near.webp, checks that the layers
stacked are the picture again, and prints the laptop screen's box (data/ch3.js DESK.screen). Needs numpy and Pillow."""

import os, sys
import numpy as np
from PIL import Image, ImageFilter

src, seg_dir, out = sys.argv[1:4]
master = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
H, W = master.shape[:2]

def locate(path):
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

def mask_of(names):
    m = np.zeros((H, W), np.float32)
    for n in names:
        x, y, alpha, err = locate(os.path.join(seg_dir, n))
        print('  %-48s at %4d,%4d  err %.4f' % (n, x, y, err))
        h, w = alpha.shape
        m[y:y + h, x:x + w] = np.maximum(m[y:y + h, x:x + w], alpha)
    return m

def fill(img, known):
    k = (known > 0.5).astype(np.float32)
    levels = [(img * k[..., None], k)]
    while min(levels[-1][1].shape) > 1:
        a, w = levels[-1]; H2, W2 = (a.shape[0] + 1) // 2 * 2, (a.shape[1] + 1) // 2 * 2
        a = np.pad(a, ((0, H2 - a.shape[0]), (0, W2 - a.shape[1]), (0, 0))); w = np.pad(w, ((0, H2 - w.shape[0]), (0, W2 - w.shape[1])))
        a = a.reshape(H2 // 2, 2, W2 // 2, 2, 3).sum((1, 3)); w = w.reshape(H2 // 2, 2, W2 // 2, 2).sum((1, 3))
        levels.append((a, w))
    o = levels[-1][0] / np.maximum(levels[-1][1], 1e-6)[..., None]
    for a, w in reversed(levels[:-1]):
        up = np.repeat(np.repeat(o, 2, 0), 2, 1)[:a.shape[0], :a.shape[1]]
        t = np.clip(w, 0, 1)[..., None]
        o = np.where(w[..., None] > 0, (a / np.maximum(w, 1e-6)[..., None]) * t + up * (1 - t), up)
    return np.where(k[..., None] > 0, img, o)

def filt(m, f, r):
    return np.asarray(Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).filter(f(r))).astype(np.float32) / 255

print('far:')
far = mask_of(['light-blue-wall.png', 'wooden-floor.png', 'white-baseboard.png'])
print('mid:')
mid = mask_of(['blue-partition.png', 'white-desk.png', 'wooden-drawer-unit/wooden-drawer-unit-1.png', 'wooden-drawer-unit/wooden-drawer-unit-2.png',
               'wooden-drawer-unit/wooden-drawer-unit-3.png', 'drawer-handles/drawer-handles-1.png', 'drawer-handles/drawer-handles-2.png'])
print('near (for the check only):')
known_near = mask_of(['yellow-mug.png', 'potted-plant.png', 'pen.png'])

# near: what neither far nor mid covers, inside the desk-top area, without the specks along the seams between pieces
rest = 1 - np.maximum(far, mid)
hard = (rest > 0.5).astype(np.float32)
hard = filt(filt(hard, ImageFilter.MinFilter, 5), ImageFilter.MaxFilter, 5)        # opening: drop thin seams
box = np.zeros((H, W), np.float32); box[230:660, 1150:W] = 1                         # the laptop, the mug, the plant, the notebook
core = hard * box
core = filt(core, ImageFilter.MaxFilter, 3)                                          # back to the true edge
near = np.clip(np.minimum(rest, 1) * (core > 0.5) , 0, 1)
near = np.maximum(near, known_near)
# holes inside the near things (Grok left specks of the laptop's screen in the partition piece) belong to them; drop stray specks
from PIL import ImageDraw
outside = Image.fromarray(np.pad(((near > 0.5) * 255).astype(np.uint8), 1)).copy(); ImageDraw.floodfill(outside, (0, 0), 128)
o = np.asarray(outside)[1:-1, 1:-1]; near = np.maximum(near, (o == 0).astype(np.float32))
lab = Image.fromarray(((near > 0.5) * 255).astype(np.uint8)).copy()
for (x, y) in [(1465, 400), (1400, 540), (1720, 490), (1830, 500), (1700, 600), (1790, 570)]:   # laptop, mug, plant, notebook, pen
    v = lab.getpixel((x, y)); print('  seed', x, y, v)
    if v == 255: ImageDraw.floodfill(lab, (x, y), 200)
near = near * (np.asarray(lab) == 200)
# the partition seen between and around the mug, the plant and the handle (Grok's partition piece left loose holes there) is not near:
# navy pixels outside the exact pieces go back to the partition
navy = (master[..., 0] < 95) & (master[..., 1] < 115) & (master[..., 2] > 80) & (master[..., 2] - master[..., 0] > 40)
loose = navy & (known_near < 0.5) & (near > 0)
near = np.where(loose, 0, near).astype(np.float32)
print('near covers %.1f%% of the picture; known pieces inside it: %.3f' % (near.mean() * 100, (np.minimum(near, known_near).sum() / known_near.sum())))
mid = mid * (1 - near)

# pixels no piece covers (the dark outline along the partition's and the desk's edges) go with the nearer piece they border
gap = (np.maximum(np.maximum(far, mid), near) < 0.5).astype(np.float32)
gap_mid = np.maximum(gap * filt((mid > 0.5).astype(np.float32), ImageFilter.MaxFilter, 15), loose.astype(np.float32))
mid = np.maximum(mid, gap_mid)
far_img = fill(master, (far > 0.5) & (near < 0.5) & (mid < 0.5))       # what the nearer layers hide: from the wall and floor only
keep = (gap > 0.5) & (gap_mid < 0.5) & (near < 0.5)                         # seams no piece covers keep their own colour
far_img[keep] = master[keep]
# the nearer layers carry the picture's own pixels, with their soft edges made firm (a half-covered edge pixel is already the picture's blend)
mid = np.clip(mid * 2, 0, 1); near = np.clip(near * 2, 0, 1)
# the partition and desk go on behind the near things (filled from around them), so no hole shows when the depths move apart
behind = (near > 0.02) & (mid < 0.5)
mid_img = np.where(behind[..., None], fill(master, mid > 0.5), master)
mid = np.maximum(mid, behind.astype(np.float32))
os.makedirs(out, exist_ok=True)
def save(arr, alpha, name):
    data = np.dstack([arr, alpha * 255]) if alpha is not None else arr
    Image.fromarray(np.clip(data, 0, 255).astype(np.uint8), 'RGBA' if alpha is not None else 'RGB').save(os.path.join(out, name), quality=88, method=6)
save(master, None, 'c3desk.webp')
save(far_img, None, 'c3desk-far.webp')
save(mid_img, mid, 'c3desk-mid.webp')
save(master, near, 'c3desk-near.webp')

# check: the layers stacked are the picture again
st = far_img
for img, a in ((mid_img, mid), (master, near)):
    st = img * a[..., None] + st * (1 - a[..., None])
d = np.abs(st - master).max(2)
print('stacked vs picture: max %.0f, 99.9th %.1f, pixels over 24: %d' % (d.max(), np.percentile(d, 99.9), (d > 24).sum()))
# the laptop screen: the light-blue area inside the near layer
scr = (near > 0.9) & (master[..., 2] > 225) & (master[..., 0] < 200) & (master[..., 0] > 150)
ys, xs = np.nonzero(scr)
print('screen box ~', xs.min(), ys.min(), xs.max() - xs.min(), ys.max() - ys.min())
