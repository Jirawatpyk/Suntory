#!/usr/bin/env python3
"""Makes the soft (out-of-focus) copies for Chapter 8's focus pull (c8-notice, SU-02), and its 'there' and 'here' layers.

Usage: python tools/soft.py src/media/img

Run it after `python tools/scene-layers.py tools/layers/p801.json`, which writes p801-far, -mid, -near, -glow and -front there. It writes:
- p801-there: what is over there (Erica's side, the mid layer) with its key thing (the yellow folders, the near layer) in it;
- p801-here: your own desk (the front layer);
- p801-far-soft, p801-there-soft, p801-here-soft: each blurred once (radius 7, 9 and 12 px), alpha and all, so the course only
  cross-fades a sharp layer and its soft copy and never animates a blur (docs/pictures-ch8.md).
p801-mid and p801-front are working files: the course does not use them, so they are not kept in the repo.
Needs numpy and Pillow."""
import sys, os
import numpy as np
from PIL import Image, ImageFilter

D = sys.argv[1]


def load(n):
    return Image.open(os.path.join(D, n + '.webp')).convert('RGBA')


def soft(im, r):
    """Blurs colour and alpha together: the colour is premultiplied first, so a transparent edge does not bleed black into the blur."""
    a = im.getchannel('A')
    pm = Image.composite(im.convert('RGB'), Image.new('RGB', im.size, 0), a)
    P = np.asarray(pm.filter(ImageFilter.GaussianBlur(r))).astype('float32')
    A = np.asarray(a.filter(ImageFilter.GaussianBlur(r))).astype('float32')[..., None] / 255
    out = Image.fromarray(np.where(A > .003, P / np.maximum(A, .003), 0).clip(0, 255).astype('uint8'), 'RGB').convert('RGBA')
    out.putalpha(a.filter(ImageFilter.GaussianBlur(r)))
    return out


def save(im, n):
    im.save(os.path.join(D, n + '.webp'), quality=84, method=5)


far = load('p801-far')
there = load('p801-mid')
there.alpha_composite(load('p801-near'))
here = load('p801-front')
save(there, 'p801-there')
save(here, 'p801-here')
save(soft(far, 7).convert('RGB'), 'p801-far-soft')
save(soft(there, 9), 'p801-there-soft')
save(soft(here, 12), 'p801-here-soft')
print('ok')
