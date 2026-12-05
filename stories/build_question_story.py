#!/usr/bin/env python3
"""9:16 Instagram story asking a question (1080x1920).

Usage, from the repo root:

    python3 stories/build_question_story.py
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from brand_fonts import truetype

W, H = 1080, 1920
OUT = Path(__file__).resolve().parent / "historia_preguntas.png"

im = Image.new("RGB", (W, H), "#070D1C")
glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
gd = ImageDraw.Draw(glow)
gd.ellipse((760, 180, 1000, 420), fill=(91, 63, 217, 170))
im.paste(glow.filter(ImageFilter.GaussianBlur(60)), (0, 0), glow.filter(ImageFilter.GaussianBlur(60)))
d = ImageDraw.Draw(im)

kicker = truetype("space-grotesk", 44)
title = truetype("orbitron", 92)
body = truetype("inter", 46)
note = truetype("inter", 34)

d.text((90, 300), "INGENIERO CRIPTO · PREGUNTAS", font=kicker, fill="#4AE7C7")
y = 420
for line in ["¿QUÉ TE", "FRENA PARA", "ARRANCAR", "EN CRIPTO?"]:
    d.text((90, y), line, font=title, fill="white")
    y += 120
d.text((90, y + 40), "Dejame tu duda acá abajo", font=body, fill="#C9D6E8")
d.text((90, y + 110), "Respondo las mejores en un reel.", font=body, fill="#C9D6E8")
d.rounded_rectangle((90, 1180, 990, 1560), radius=40, outline="#4AE7C7", width=4, fill="#12233D")
d.text((90, 1760), "Contenido educativo · NFA", font=note, fill="#6F86A6")
im.save(OUT)
print("ok", OUT)
