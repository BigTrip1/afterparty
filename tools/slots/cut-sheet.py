# Cuts slot symbols off their flat blue background and puts one or two machines on a sheet 1024 wide: 4 across, 256 px each.
# python tools/slots/cut-sheet.py <out.webp> <first machine's art> [<second machine's art>]
# Each art file holds 8 symbols, 4 across and 2 down. The first machine gets rows 0 and 1, the second rows 2 and 3.
import sys
from collections import deque
from PIL import Image, ImageFilter
import numpy as np

CELL, PAD = 256, 10

def cut(path):
    im = Image.open(path).convert('RGB')
    a = np.asarray(im).astype(np.float32)
    h, w, _ = a.shape
    key = np.median(np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3)]), axis=0)
    # How much of the background is in a pixel: blue that is not matched by red.
    far = np.sqrt(((a - key) ** 2).sum(axis=2))
    alpha = np.clip((far - 38) / 70, 0, 1)
    # Take the background's blue back out of soft edges and of glass.
    solid = np.maximum(alpha, 0.05)[..., None]
    rgb = np.clip((a - key * (1 - alpha[..., None])) / solid, 0, 255)
    spill = np.clip(rgb[..., 2] - np.maximum(rgb[..., 0], rgb[..., 1]), 0, 255)
    rgb[..., 2] -= spill
    out = np.dstack([rgb, alpha * 255]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA'), alpha

def pieces(alpha, cols=4, rows=2):
    """The box round what is in each cell. Specks of one symbol stay with it: cells are cut where the picture is emptiest."""
    h, w = alpha.shape
    def cuts(sums, n):
        size, edges = len(sums), [0]
        for i in range(1, n):
            mid, span = size * i // n, size // (n * 4)
            lo = mid - span
            quiet = np.convolve(sums[lo:mid + span], np.ones(7), 'same')
            best = np.flatnonzero(quiet <= quiet.min() + 1e-6)
            edges.append(lo + int(best[len(best) // 2]))
        return edges + [size]
    ys = cuts((alpha > 0.4).sum(axis=1).astype(float), rows)
    for r in range(rows):
        band = alpha[ys[r]:ys[r + 1]]
        xs = cuts((band > 0.4).sum(axis=0).astype(float), cols)
        for c in range(cols):
            part = band[:, xs[c]:xs[c + 1]] > 0.4
            yy, xx = np.nonzero(part)
            yield (xs[c] + xx.min() - 2, ys[r] + yy.min() - 2, xs[c] + xx.max() + 3, ys[r] + yy.max() + 3)

out, arts = sys.argv[1], sys.argv[2:4]
sheet = Image.new('RGBA', (CELL * 4, CELL * 2 * len(arts)), (0, 0, 0, 0))
for m, path in enumerate(arts):
    im, alpha = cut(path)
    for i, box in enumerate(pieces(alpha)):
        s = im.crop(box)
        k = (CELL - PAD * 2) / max(s.size)
        s = s.resize((max(1, round(s.width * k)), max(1, round(s.height * k))), Image.Resampling.LANCZOS)
        s = s.filter(ImageFilter.UnsharpMask(1.2, 60, 2))
        x, y = (i % 4) * CELL + (CELL - s.width) // 2, (m * 2 + i // 4) * CELL + (CELL - s.height) // 2
        sheet.alpha_composite(s, (x, y))
        print(f'machine {m} symbol {i}: from {box}')
sheet.save(out, 'WEBP', quality=88, method=6)
# The same on light and dark, to look at.
look = Image.new('RGB', (CELL * 4, CELL * 4), (255, 244, 236))
look.paste((36, 8, 34), (0, CELL, CELL * 4, CELL * 2)); look.paste((36, 8, 34), (0, CELL * 3, CELL * 4, CELL * 4))
look.paste(sheet, (0, 0), sheet)
look.crop((0, 0, CELL * 4, CELL * 2 * len(arts))).save(out.rsplit('.', 1)[0] + '-look.jpg', quality=88)
