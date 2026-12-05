#!/usr/bin/env python3
"""Resolve Ingeniero Cripto brand fonts without scanning home or private workspaces.

Looks in, in order:
  1. $INGCRIPTO_FONTS (if set)
  2. a `fonts/` folder at the repository root
  3. common system font directories

Expected families: orbitron, space-grotesk, inter.
Download the variable or static faces from Google Fonts and place them in `fonts/`.
See fonts/README.md.
"""
from __future__ import annotations

import os
from pathlib import Path

from PIL import ImageFont

ROOT = Path(__file__).resolve().parent

NAMES = {
    "orbitron": [
        "Orbitron-Bold.ttf",
        "Orbitron-VariableFont_wght.ttf",
        "Orbitron/Orbitron-VariableFont_wght.ttf",
        "orbitron.ttf",
        "Orbitron-Bold.otf",
    ],
    "space-grotesk": [
        "SpaceGrotesk-SemiBold.ttf",
        "SpaceGrotesk-VariableFont_wght.ttf",
        "Space Grotesk/SpaceGrotesk-VariableFont_wght.ttf",
        "spacegrotesk.ttf",
        "SpaceGrotesk-Bold.ttf",
    ],
    "inter": [
        "Inter-Regular.ttf",
        "Inter-VariableFont_opsz,wght.ttf",
        "Inter-VariableFont_slnt,wght.ttf",
        "Inter/Inter-VariableFont_opsz,wght.ttf",
        "inter.ttf",
        "Inter-Medium.ttf",
        "Inter-SemiBold.ttf",
    ],
}

SYSTEM_ROOTS = [
    Path("/usr/share/fonts/truetype"),
    Path("/usr/share/fonts/opentype"),
    Path("/usr/share/fonts"),
    Path("/usr/local/share/fonts"),
]


def _roots() -> list[Path]:
    roots: list[Path] = []
    env = os.environ.get("INGCRIPTO_FONTS")
    if env:
        roots.append(Path(env))
    roots.append(ROOT / "fonts")
    roots.extend(SYSTEM_ROOTS)
    return roots


def find(family: str) -> Path | None:
    keys = NAMES.get(family.lower())
    if not keys:
        raise KeyError(f"Unknown font family: {family}")
    for root in _roots():
        if not root.is_dir():
            continue
        for name in keys:
            direct = root / name
            if direct.is_file():
                return direct
        # shallow match by filename in this root (one level of subfolders)
        wanted = {Path(n).name.lower() for n in keys}
        try:
            for p in root.rglob("*.ttf"):
                if p.name.lower() in wanted:
                    return p
            for p in root.rglob("*.otf"):
                if p.name.lower() in wanted:
                    return p
        except OSError:
            continue
    return None


def path(family: str) -> Path:
    found = find(family)
    if found is None:
        raise FileNotFoundError(
            f"Font '{family}' not found. Put the file in fonts/ or set INGCRIPTO_FONTS. "
            "See fonts/README.md."
        )
    return found


def truetype(family: str, size: int, fallback: bool = True):
    found = find(family)
    if found is not None:
        return ImageFont.truetype(str(found), size)
    if not fallback:
        raise FileNotFoundError(f"Font '{family}' not found.")
    for fb in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ):
        if Path(fb).is_file():
            return ImageFont.truetype(fb, size)
    return ImageFont.load_default()


def css_face(css_family: str, family: str, weight: str) -> str:
    """A @font-face rule pointing at a resolved local file, or empty if missing."""
    found = find(family)
    if found is None:
        return ""
    uri = found.resolve().as_uri()
    return (
        f"@font-face{{font-family:'{css_family}';"
        f"src:url('{uri}');font-weight:{weight}}}"
    )
