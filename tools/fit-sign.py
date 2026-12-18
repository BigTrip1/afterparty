"""Crop the generated marquee art tight, then fit it to the black board (11.1 x 2.54 m)."""
from pathlib import Path
from PIL import Image, ImageFilter, ImageEnhance

src = Path(r"C:\Users\Vince\.cursor\projects\c-Users-Vince-afterparty-agent\assets\sign-wide.jpg")
dst = Path(r"C:\Users\Vince\afterparty agent\tools\art\sign.jpg")
im = Image.open(src).convert("RGB")
g = im.convert("L")
# Anything above near-black is letter or glow.
mask = g.point(lambda p: 255 if p > 18 else 0)
bbox = mask.getbbox()
if not bbox:
    raise SystemExit("no ink")
pad = 28
x0, y0, x1, y1 = bbox
x0, y0 = max(0, x0 - pad), max(0, y0 - pad)
x1, y1 = min(im.width, x1 + pad), min(im.height, y1 + pad)
crop = im.crop((x0, y0, x1, y1))
# Board aspect 11.10 / 2.54
W, H = 2400, 800
fitted = crop.resize((W, H), Image.Resampling.LANCZOS)
fitted = ImageEnhance.Contrast(fitted).enhance(1.18)
fitted = ImageEnhance.Color(fitted).enhance(1.12)
# Crush near-black so the board does not emit; only the tubes glow.
px = fitted.load()
for y in range(H):
    for x in range(W):
        r, g, b = px[x, y]
        if r + g + b < 48:
            px[x, y] = (0, 0, 0)
fitted.save(dst, "JPEG", quality=95, optimize=True)
print(f"crop {crop.size}  ->  {W}x{H}  stretch x{W / crop.size[0] * crop.size[1] / H:.2f}")
