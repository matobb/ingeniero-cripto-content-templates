#!/usr/bin/env python3
"""9:16 story that promotes a reel, 1080x1920.

If `assets/cover.png` exists next to this script (a 1080px-wide still from the
reel), the middle band is cropped from it. Otherwise a solid brand panel is
drawn so the template still runs without media files.

Usage, from the repo root:

    python3 stories/build_reel_promo_story.py
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from brand_fonts import truetype

W, H = 1080, 1920
BG = (7, 13, 28)
HERE = Path(__file__).resolve().parent
COVER = HERE / "assets" / "cover.png"
OUT = HERE / "historia_reel_promo.png"

im = Image.new("RGB", (W, H), BG)

if COVER.is_file():
    cv = Image.open(COVER).convert("RGB")
    # Use a mid band: if the still is 1080x1920, crop y 40–760 like the original.
    if cv.width != W:
        cv = cv.resize((W, int(cv.height * W / cv.width)), Image.Resampling.LANCZOS)
    top = 40 if cv.height >= 760 else 0
    bottom = min(cv.height, 760 if cv.height >= 760 else cv.height)
    lock = cv.crop((0, top, min(cv.width, W), bottom))
    im.paste(lock, (0, 600))
    ov = Image.new("RGBA", (W, H))
    od = ImageDraw.Draw(ov)
    for i in range(160):
        a = int(255 * (1 - i / 160))
        od.line([(0, 600 + i), (W, 600 + i)], fill=BG + (a,))
        od.line([(0, 1320 - i), (W, 1320 - i)], fill=BG + (a,))
    im = Image.alpha_composite(im.convert("RGBA"), ov).convert("RGB")
else:
    # Placeholder panel in the same band, so typography can be judged without a still.
    d0 = ImageDraw.Draw(im)
    d0.rounded_rectangle((90, 640, 990, 1280), radius=40, fill="#12233D", outline="#4AE7C7", width=3)
    k = truetype("space-grotesk", 40)
    d0.text((140, 900), "Aquí va un recorte del reel", font=k, fill="#4AE7C7")
    d0.text((140, 960), "Poné assets/cover.png al lado", font=k, fill="#C9D6E8")

d = ImageDraw.Draw(im)
kicker = truetype("space-grotesk", 40)
title = truetype("orbitron", 56)
sub = truetype("space-grotesk", 48)

def center(y, txt, font, fill):
    w = d.textlength(txt, font=font)
    d.text(((W - w) / 2, y), txt, font=font, fill=fill, stroke_width=2, stroke_fill=BG)

center(200, "INGENIERO CRIPTO", kicker, "#4AE7C7")
y = 270
for line, col in [
    ("¿QUERÉS ENTENDER", "white"),
    ("DE VERDAD QUÉ PASA", "white"),
    ("CON CRIPTO Y LAS", "white"),
    ("COMPUTADORAS", "#4AE7C7"),
    ("CUÁNTICAS?", "#4AE7C7"),
]:
    center(y, line, title, col)
    y += 70
center(1300, "Te lo explico simple en este reel", sub, "white")
center(1362, "Miralo hasta el final", sub, "#4AE7C7")
cx = W // 2
d.polygon([(cx - 34, 1440), (cx + 34, 1440), (cx, 1485)], fill="#4AE7C7")
im.save(OUT)
print("ok", OUT)
