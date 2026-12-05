# Ingeniero Cripto — content templates

Code-made social content templates for the **Ingeniero Cripto** crypto-education brand ([@ingcripto](https://x.com/ingcripto) on X, [@ing.cripto](https://www.instagram.com/ing.cripto/) on Instagram, [ingenierocripto.com.ar](https://ingenierocripto.com.ar/)).

The pipeline is built and operated with a team of Grok Bot agents: Python (Pillow) for carousels, stories and brand motion, and Remotion for long-form explainers.

This repository is **source only**. It does not include rendered videos, photos, audio, font files, or third-party logo packs.

## Brand style

| Role | Value |
| --- | --- |
| Background | `#070D1C` |
| Surface / cards | `#12233D` |
| Accent | `#4AE7C7` |
| Occasional violet node | `#5B3FD9` |
| Titles | Orbitron Bold |
| Kickers, UI, handles | Space Grotesk SemiBold |
| Body and notes | Inter |

Font files are not bundled. See `fonts/README.md`.

Educational posts stay factual. This is not financial advice.

## Layout

```
brand_fonts.py                  shared font resolver
fonts/README.md                 which faces to download, and where to put them
carousels/build_carousel.py     8-slide 1080×1350 educational carousel (HTML/CSS + Chrome)
stories/build_question_story.py 9:16 question-box story
stories/build_reel_promo_story.py
                                9:16 story that points to a reel
animations/build_brand_intro.py intro/outro motion graphics (Pillow + ffmpeg)
remotion/quantum-explainer/     Remotion project for a quantum-risk explainer (v5)
```

## Python templates

Needs Python 3, [Pillow](https://pillow.readthedocs.io/), and the brand fonts. The brand intro also needs `ffmpeg` and `numpy`.

From the repository root:

```bash
# Question story (Pillow only)
python3 stories/build_question_story.py

# Reel-promo story (optional still: stories/assets/cover.png)
python3 stories/build_reel_promo_story.py

# Brand intro / outro (writes many frames; can take a while)
python3 animations/build_brand_intro.py
```

The carousel is rendered with headless Chrome, not Pillow:

```bash
python3 carousels/build_carousel.py ./out 1 3 8
```

Point Chrome at a local `google-chrome` (or edit the `CHROME` variable). Put fonts in `fonts/` or set `INGCRIPTO_FONTS`.

## Remotion explainer

The project in `remotion/quantum-explainer/` is the v5 composition (16:9 ES/EN and 9:16 ES). Earlier draft versions are not included.

```bash
cd remotion/quantum-explainer
npm install
npx remotion still v5-9x16-es-guides out/guides.png
npx remotion render v5-9x16-es out/quantum-9x16-es.mp4
```

Before a render, add the fonts listed in `fonts/README.md` to `public/`, the Kevin MacLeod track as described in `MUSIC_LICENSE.md`, optional official coin logos, and the scene stills. Visual rules are in `DESIGN_NOTES.md`.

## License

MIT. Copyright (c) 2026 Matías G. Insua.
