#!/usr/bin/env python3
"""وێنەی خواردنێکی نوێ ئامادە دەکات: باکگراوندی سادە لادەبات و دوو قەبارەی webp دروست دەکات.

  pip install opencv-python numpy scipy
  python3 tools/add-food.py cola.jpg cola

ئەنجام: img/food/cola.webp و img/food/thumb/cola.webp
وێنەکە دەبێت باکگراوندێکی یەکڕەنگی ڕوونی هەبێت، یان PNG ـێکی بێ باکگراوند بێت."""
import sys, pathlib
import cv2, numpy as np
from scipy import ndimage as nd

if len(sys.argv) < 3: sys.exit(__doc__)
src, name = sys.argv[1], sys.argv[2]
tol = int(sys.argv[3]) if len(sys.argv) > 3 else 12          # ژمارەی گەورەتر = باکگراوندی زیاتر لادەبرێت
im = cv2.imdecode(np.fromfile(src, np.uint8), cv2.IMREAD_UNCHANGED)
if im is None: sys.exit('وێنەکە نەکرایەوە: ' + src)
if im.ndim == 2: im = cv2.cvtColor(im, cv2.COLOR_GRAY2BGR)

if im.shape[2] == 4 and im[..., 3].min() < 250:
    a, bgr = im[..., 3] / 255., im[..., :3]
else:
    bgr = im[..., :3]
    edge = np.concatenate([bgr[:8].reshape(-1, 3), bgr[-8:].reshape(-1, 3), bgr[:, :8].reshape(-1, 3), bgr[:, -8:].reshape(-1, 3)])
    bg = nd.binary_opening(np.abs(bgr.astype(int) - np.median(edge, 0)).max(2) < tol)
    lab, _ = nd.label(bg)
    rim = (set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1])) - {0}
    fg = ~np.isin(lab, list(rim))
    lab, k = nd.label(fg)
    if not k: sys.exit('خواردنەکە نەدۆزرایەوە، ژمارەیەکی بچووکتر تاقی بکەرەوە')
    fg = nd.binary_fill_holes(lab == np.argmax(nd.sum(fg, lab, range(1, k + 1))) + 1)
    fg = nd.binary_erosion(nd.binary_opening(fg, iterations=2))
    a = np.clip((nd.gaussian_filter(fg.astype(float), 1.1) - .25) / .6, 0, 1)
    solid = nd.binary_erosion(a > .97, iterations=2)          # ڕەنگی لێوارەکان پاک دەکاتەوە
    if solid.any():
        near = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True)
        bgr = np.where(solid[..., None], bgr, bgr[near[0], near[1]])

ys, xs = np.where(a > .05)
out = np.dstack([bgr, (a * 255).astype(np.uint8)]).astype(np.uint8)[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
root = pathlib.Path(__file__).resolve().parent.parent / 'img' / 'food'
(root / 'thumb').mkdir(parents=True, exist_ok=True)
for path, size, q in ((root / f'{name}.webp', 800, 84), (root / 'thumb' / f'{name}.webp', 360, 80)):
    k = min(1, size / max(out.shape[:2]))
    pic = cv2.resize(out, None, fx=k, fy=k, interpolation=cv2.INTER_AREA) if k < 1 else out
    cv2.imencode('.webp', pic, [cv2.IMWRITE_WEBP_QUALITY, q])[1].tofile(str(path))
    print('✓', path.relative_to(root.parent.parent), pic.shape[1], 'x', pic.shape[0])
