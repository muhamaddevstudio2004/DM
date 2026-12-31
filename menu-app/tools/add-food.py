#!/usr/bin/env python3
"""وێنەی خواردنێکی نوێ ئامادە دەکات: باکگراوندی سادە لادەبات، سێبەری بۆ دروست دەکات و چوار قەبارەی webp دەنووسێت.

  pip install opencv-python numpy scipy
  python3 tools/add-food.py cola.jpg cola
  python3 tools/add-food.py margarita.jpg margarita --round      (پیتزا و خواردنی بازنەیی)
  python3 tools/add-food.py cola.jpg cola --tol 20               (ژمارەی گەورەتر = باکگراوندی زیاتر لادەبرێت)

ئەنجام: img/food (گەورە)، img/food/sm (بچووک)، img/food/soft (لێڵ) و img/food/thumb (لیست)
وێنەکە دەبێت باکگراوندێکی یەکڕەنگی ڕوونی هەبێت، یان PNG ـێکی بێ باکگراوند بێت."""
import argparse, pathlib
import cv2, numpy as np
from scipy import ndimage as nd

FOOD = pathlib.Path(__file__).resolve().parent.parent / 'img' / 'food'
PAD = 1.36          # چوارگۆشەی وێنەکە بەرامبەر خواردنەکە، بۆ شوێنی سێبەر (هەمان ژمارە لە js/stage.js)


def scaled(im, k):
    """بچووککردنەوە بەبێ لێواری ڕەش"""
    f = im.astype(np.float32); f[..., :3] *= f[..., 3:] / 255
    f = cv2.resize(f, None, fx=k, fy=k, interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC)
    f[..., :3] = f[..., :3] * 255 / np.clip(f[..., 3:], 1e-3, None)
    return np.clip(f, 0, 255)


def shadow(a, mode, box):
    """سێبەرێکی نەرم لە شێوەی خودی خواردنەکەوە"""
    C, u = a.shape[0], box / 300.
    blur = lambda m, s: cv2.GaussianBlur(m, (0, 0), s * u)
    move = lambda dy, z: cv2.warpAffine(a, np.float32([[z, 0, (1 - z) * C / 2], [0, z, (1 - z) * C / 2 + dy * u]]), (C, C))
    if mode == 'round': return 1 - (1 - .55 * blur(move(6, 1.01), 6)) * (1 - .42 * blur(move(15, 1.0), 14))
    if mode == 'float': return 1 - (1 - .5 * blur(move(9, .97), 6)) * (1 - .36 * blur(move(22, .96), 16))
    ys = np.where(a.max(1) > .5)[0]; base = ys[-1]
    row = np.where(a[int(base - .1 * box):base - 2].max(0) > .5)[0]; cx, hw = (row[0] + row[-1]) / 2, (row[-1] - row[0]) / 2
    def oval(dy, w, h):
        e = np.zeros_like(a); cv2.ellipse(e, (int(cx), int(base + dy * u)), (int(hw * w), int(h * u)), 0, 0, 360, 1, -1); return e
    return 1 - (1 - .62 * blur(oval(-7, .98, 9), 5)) * (1 - .42 * blur(oval(-1, 1.08, 13), 14))


def soften(im):
    """وێنەی لێڵ بۆ ئەو خواردنانەی لە ڕاست و چەپی شاشەن (im: وێنەی گەورە بە سێبەرەوە)"""
    f = im.astype(np.float32); f[..., :3] *= f[..., 3:] / 255
    f = cv2.GaussianBlur(cv2.resize(f, (220, 220), interpolation=cv2.INTER_AREA), (0, 0), 1.7)
    f[..., :3] = f[..., :3] * 255 / np.clip(f[..., 3:], 1e-3, None)
    return f


def write(cut, name, mode='stand'):
    """cut: وێنەی بێ باکگراوند (BGRA)"""
    for d in ('', 'sm', 'soft', 'thumb'): (FOOD / d).mkdir(parents=True, exist_ok=True)
    def out(path, im, q): cv2.imencode('.webp', np.clip(im, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q])[1].tofile(str(path)); print('✓', path.relative_to(FOOD.parent.parent), im.shape[1], 'x', im.shape[0])
    big = max(cut.shape[:2])
    out(FOOD / 'thumb' / f'{name}.webp', scaled(cut, min(1, 300 / big)), 72)
    for folder, box, q in (('', min(700, big), 80), ('sm', 220, 74)):
        im = scaled(cut, box / big); h, w = im.shape[:2]; C = round(box * PAD); y, x = (C - h) // 2, (C - w) // 2
        c = np.zeros((C, C, 4), np.float32); c[y:y + h, x:x + w] = im; a = c[..., 3] / 255
        s = shadow(a, mode, box); A = a + s * (1 - a); ink = np.array([4, 6, 26], np.float32)
        rgb = (c[..., :3] * a[..., None] + ink * (s * (1 - a))[..., None]) / np.clip(A, 1e-4, None)[..., None]
        done = np.dstack([rgb, np.where(A < .006, 0, A) * 255])
        out(FOOD / folder / f'{name}.webp', done, q)
        if not folder: out(FOOD / 'soft' / f'{name}.webp', soften(done), 60)


def cutout(src, tol):
    im = cv2.imdecode(np.fromfile(src, np.uint8), cv2.IMREAD_UNCHANGED)
    if im is None: raise SystemExit('وێنەکە نەکرایەوە: ' + src)
    if im.ndim == 2: im = cv2.cvtColor(im, cv2.COLOR_GRAY2BGR)
    if im.shape[2] == 4 and im[..., 3].min() < 250:
        a, bgr = im[..., 3] / 255., im[..., :3]
    else:
        bgr = im[..., :3]
        edge = np.concatenate([bgr[:8].reshape(-1, 3), bgr[-8:].reshape(-1, 3), bgr[:, :8].reshape(-1, 3), bgr[:, -8:].reshape(-1, 3)])
        bg = nd.binary_opening(np.abs(bgr.astype(int) - np.median(edge, 0)).max(2) < tol)
        lab, _ = nd.label(bg); rim = (set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1])) - {0}
        fg = ~np.isin(lab, list(rim)); lab, k = nd.label(fg)
        if not k: raise SystemExit('خواردنەکە نەدۆزرایەوە، --tol بچووکتر تاقی بکەرەوە')
        fg = nd.binary_fill_holes(lab == np.argmax(nd.sum(fg, lab, range(1, k + 1))) + 1)
        fg = nd.binary_erosion(nd.binary_opening(fg, iterations=2))
        a = np.clip((nd.gaussian_filter(fg.astype(float), 1.1) - .25) / .6, 0, 1)
        solid = nd.binary_erosion(a > .97, iterations=2)          # ڕەنگی لێوارەکان پاک دەکاتەوە
        if solid.any():
            near = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True)
            bgr = np.where(solid[..., None], bgr, bgr[near[0], near[1]])
    ys, xs = np.where(a > .05)
    return np.dstack([bgr, a * 255]).astype(np.uint8)[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('src'); p.add_argument('name'); p.add_argument('--round', action='store_true'); p.add_argument('--float', action='store_true', help='سێبەری خواردنی لار، وەک ساندویچ'); p.add_argument('--tol', type=int, default=12)
    o = p.parse_args(); write(cutout(o.src, o.tol), o.name, 'round' if o.round else 'float' if o.float else 'stand')
