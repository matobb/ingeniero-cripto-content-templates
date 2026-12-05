#!/usr/bin/env python3
"""Ingeniero Cripto brand intro / outro — motion graphics with PIL + ffmpeg.

1080x1920, 30 fps, H.264 yuv420p, silent AAC track. Brand style:
Orbitron Bold (title), Space Grotesk SemiBold (kicker), Inter (body);
#4AE7C7 turquoise, #070D1C background, #12233D cards, one violet node #5B3FD9 with glow.

Usage, from the repo root:

    python3 animations/build_brand_intro.py

This writes many frames and two short mp4 files. It can take a while.
"""
import math, os, shutil, subprocess, sys, tempfile
from multiprocessing import Pool
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from brand_fonts import path as font_path

W, H, FPS, SS = 1080, 1920, 30, 2          # SS = supersampling
TURQ = (0x4A, 0xE7, 0xC7); NAVY = (0x07, 0x0D, 0x1C); CARD = (0x12, 0x23, 0x3D)
VIOL = (0x5B, 0x3F, 0xD9); WHITE = (0xF4, 0xF7, 0xFA); GRAY = (0xB9, 0xC6, 0xD6)
ORB = str(font_path('orbitron'))
SG = str(font_path('space-grotesk'))
INTER = str(font_path('inter'))
OUT = os.path.dirname(os.path.abspath(__file__))

def font(path, size, wght):
    f = ImageFont.truetype(path, int(size * SS))
    try:
        axes = f.get_variation_axes()
        f.set_variation_by_axes([wght if a['name'] in (b'Weight', 'Weight') else a['default'] for a in axes])
    except Exception:
        pass
    return f

def clamp(x): return max(0.0, min(1.0, x))
def prog(t, a, b): return clamp((t - a) / (b - a))
def eo(x): return 1 - (1 - x) ** 3                      # easeOutCubic
def eio(x): return 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2
def eback(x, s=1.7): x -= 1; return x * x * ((s + 1) * x + s) + 1

# ---- red de nodos (coordenadas 1080x1920; zona de red y=500..1010, lejos del UI de IG) ----
NODES = [(540, 770), (345, 620), (735, 600), (215, 820), (865, 835), (400, 965),
         (690, 985), (540, 535), (140, 640), (945, 660), (300, 1010), (800, 1010)]
VIOLET = 0
EDGES = [(0, 1), (0, 2), (0, 5), (0, 6), (0, 7), (1, 3), (2, 4), (1, 7), (2, 7),
         (3, 5), (4, 6), (1, 8), (2, 9), (3, 8), (4, 9), (5, 10), (6, 11), (3, 10), (4, 11), (5, 6)]

def hop_depth():
    d = {VIOLET: 0}; frontier = [VIOLET]
    while frontier:
        nxt = []
        for n in frontier:
            for a, b in EDGES:
                for x, y in ((a, b), (b, a)):
                    if x == n and y not in d: d[y] = d[n] + 1; nxt.append(y)
        frontier = nxt
    return d
DEPTH = hop_depth()

NET_DY = 0
def node_pos(i, t):
    x, y = NODES[i]; y += NET_DY
    return x + 5 * math.sin(t * 1.3 + i * 1.7), y + 6 * math.sin(t * 1.1 + i * 2.3)

def draw_network(t, t0, speed, glow_layer, sharp):
    """t0: inicio; speed: segundos por salto de profundidad."""
    gd = ImageDraw.Draw(glow_layer); sd = ImageDraw.Draw(sharp)
    s = SS
    for a, b in EDGES:
        da, db = DEPTH[a], DEPTH[b]
        if da > db: a, b, da, db = b, a, db, da
        start = t0 + 0.12 + da * speed
        p = eo(prog(t, start, start + speed * 1.25))
        if p <= 0: continue
        (x1, y1), (x2, y2) = node_pos(a, t), node_pos(b, t)
        ex, ey = x1 + (x2 - x1) * p, y1 + (y2 - y1) * p
        alpha = int(150 if da != db else 110)
        sd.line([(x1 * s, y1 * s), (ex * s, ey * s)], fill=TURQ + (alpha,), width=int(3 * s))
        gd.line([(x1 * s, y1 * s), (ex * s, ey * s)], fill=TURQ + (90,), width=int(6 * s))
        if p < 1:  # chispa en la punta que avanza
            r = 7 * s
            sd.ellipse([ex * s - r, ey * s - r, ex * s + r, ey * s + r], fill=WHITE + (230,))
            gd.ellipse([ex * s - 3 * r, ey * s - 3 * r, ex * s + 3 * r, ey * s + 3 * r], fill=TURQ + (200,))
    for i in range(len(NODES)):
        if i == VIOLET: continue
        start = t0 + DEPTH[i] * speed + 0.12 + speed * 0.9
        p = prog(t, start, start + 0.35)
        if p <= 0: continue
        sc = eback(p); x, y = node_pos(i, t)
        r = 11 * sc * s; rr = 20 * sc * s
        sd.ellipse([x * s - rr, y * s - rr, x * s + rr, y * s + rr], outline=TURQ + (int(120 * p),), width=int(2 * s))
        sd.ellipse([x * s - r, y * s - r, x * s + r, y * s + r], fill=TURQ + (int(255 * p),))
        gd.ellipse([x * s - 2.2 * r, y * s - 2.2 * r, x * s + 2.2 * r, y * s + 2.2 * r], fill=TURQ + (int(170 * p),))
    # nodo violeta: aparece primero y late
    p = prog(t, t0, t0 + 0.4)
    if p > 0:
        sc = eback(p); x, y = node_pos(VIOLET, t)
        pulse = 0.5 + 0.5 * math.sin((t - t0) * 2 * math.pi * 1.1)
        r = 24 * sc * s
        gr = (70 + 30 * pulse) * sc * s
        gd.ellipse([x * s - gr, y * s - gr, x * s + gr, y * s + gr], fill=VIOL + (int(255 * p),))
        # anillo expansivo (ping) cada ~0.9 s
        ph = ((t - t0) % 0.9) / 0.9
        ring = (28 + 70 * eo(ph)) * s
        sd.ellipse([x * s - ring, y * s - ring, x * s + ring, y * s + ring], outline=VIOL + (int(200 * (1 - ph) * p),), width=int(4 * s))
        sd.ellipse([x * s - r, y * s - r, x * s + r, y * s + r], fill=VIOL + (255,))
        ri = r * 0.42
        sd.ellipse([x * s - ri, y * s - ri, x * s + ri, y * s + ri], fill=(214, 204, 255, 255))

def background():
    bg = Image.new('RGB', (W * SS, H * SS), NAVY)
    # halo suave tono card detrás de la red
    halo = Image.new('L', (W, H), 0)
    ImageDraw.Draw(halo).ellipse([40, 380, 1040, 1180], fill=150)
    halo = halo.filter(ImageFilter.GaussianBlur(160)).resize((W * SS, H * SS), Image.BILINEAR)
    bg.paste(Image.new('RGB', bg.size, CARD), (0, 0), halo)
    # grilla de puntos tenue
    d = ImageDraw.Draw(bg)
    for gx in range(60, W, 60):
        for gy in range(280, 1540, 60):
            d.ellipse([gx * SS - 2, gy * SS - 2, gx * SS + 2, gy * SS + 2], fill=(28, 44, 70))
    return bg
BG = None

def fit_font(path, wght, text, maxw, start):
    size = start
    while size > 20:
        f = font(path, size, wght)
        if f.getlength(text) <= maxw * SS: return f, size
        size -= 2
    return font(path, size, wght), size

TITLE_W = 900
F_T1, _ = fit_font(ORB, 700, 'INGENIERO', TITLE_W, 140)
F_T2 = F_T1
F_KICK = font(SG, 40, 600)
F_SEG = font(SG, 44, 600)
F_HANDLE, _ = fit_font(ORB, 700, '@ing.cripto', 760, 84)
F_SMALL = font(INTER, 30, 500)

def draw_chars(layer, glow, text, f, cx, y, color, t, t0, stagger, dur, rise=40, glow_col=None):
    """Texto letra por letra (fade + subida) centrado en cx (coords 1x)."""
    d = ImageDraw.Draw(layer); gd = ImageDraw.Draw(glow)
    total = f.getlength(text); x0 = cx * SS - total / 2
    for k, ch in enumerate(text):
        p = eo(prog(t, t0 + k * stagger, t0 + k * stagger + dur))
        if p <= 0: continue
        x = x0 + f.getlength(text[:k])
        yy = (y + rise * (1 - p)) * SS
        d.text((x, yy), ch, font=f, fill=color + (int(255 * p),))
        if glow_col: gd.text((x, yy), ch, font=f, fill=glow_col + (int(150 * p),))

def draw_fade_text(layer, text, f, cx, y, color, p, rise=24, spacing=0):
    if p <= 0: return
    d = ImageDraw.Draw(layer)
    if spacing:
        total = sum(f.getlength(c) for c in text) + spacing * SS * (len(text) - 1)
        x = cx * SS - total / 2
        for c in text:
            d.text((x, (y + rise * (1 - p)) * SS), c, font=f, fill=color + (int(255 * p),)); x += f.getlength(c) + spacing * SS
    else:
        d.text((cx * SS - f.getlength(text) / 2, (y + rise * (1 - p)) * SS), text, font=f, fill=color + (int(255 * p),))

def compose(glow, sharp, fade):
    img = BG.copy()
    gsmall = glow.resize((W // 2, H // 2), Image.BILINEAR).filter(ImageFilter.GaussianBlur(14))
    gsmall = gsmall.resize(img.size, Image.BILINEAR)
    # glow aditivo
    a = gsmall.getchannel('A')
    gl = Image.composite(gsmall.convert('RGB'), Image.new('RGB', img.size, (0, 0, 0)), a)
    img = ImageChops.add(img, gl)
    img.paste(sharp, (0, 0), sharp)
    img = img.resize((W, H), Image.LANCZOS)
    if fade < 1:
        img = Image.blend(Image.new('RGB', (W, H), (0, 0, 0)), img, max(0.0, fade))
    return img

# ---------------- escenas ----------------
Y_T1, Y_T2 = 1090, 1225          # títulos (top de la caja de texto)
INTRO_DUR, OUTRO_DUR = 3.5, 4.0

def frame_intro(t):
    global NET_DY; NET_DY = 0
    glow = Image.new('RGBA', (W * SS, H * SS), (0, 0, 0, 0)); sharp = glow.copy()
    draw_network(t, 0.0, 0.26, glow, sharp)
    draw_chars(sharp, glow, 'INGENIERO', F_T1, 540, Y_T1, WHITE, t, 1.05, 0.045, 0.45)
    draw_chars(sharp, glow, 'CRIPTO', F_T2, 540, Y_T2, TURQ, t, 1.35, 0.055, 0.45, glow_col=TURQ)
    # línea + kicker
    p = eo(prog(t, 1.85, 2.35))
    if p > 0:
        d = ImageDraw.Draw(sharp); hw = 170 * p
        d.rounded_rectangle([(540 - hw) * SS, 1394 * SS, (540 + hw) * SS, 1400 * SS], radius=3 * SS, fill=TURQ + (255,))
        ImageDraw.Draw(glow).rounded_rectangle([(540 - hw) * SS, 1390 * SS, (540 + hw) * SS, 1404 * SS], radius=6 * SS, fill=TURQ + (160,))
    draw_fade_text(sharp, 'CRIPTO PARA NO TÉCNICOS', F_KICK, 540, 1428, TURQ, eo(prog(t, 2.0, 2.5)), spacing=4)
    fade = 1 - eio(prog(t, 3.12, 3.5))
    return compose(glow, sharp, fade)

def frame_outro(t):
    global NET_DY; NET_DY = -70
    glow = Image.new('RGBA', (W * SS, H * SS), (0, 0, 0, 0)); sharp = glow.copy()
    draw_network(t, 0.0, 0.18, glow, sharp)
    draw_chars(sharp, glow, 'INGENIERO', F_T1, 540, Y_T1 - 80, WHITE, t, 0.55, 0.035, 0.4)
    draw_chars(sharp, glow, 'CRIPTO', F_T2, 540, Y_T2 - 80, TURQ, t, 0.8, 0.045, 0.4, glow_col=TURQ)
    draw_fade_text(sharp, 'Seguime en', F_SEG, 540, 1318, GRAY, eo(prog(t, 1.35, 1.8)))
    # pill con el handle
    p = eo(prog(t, 1.6, 2.15))
    if p > 0:
        tw = F_HANDLE.getlength('@ing.cripto') / SS
        pw, ph_ = tw + 90, 118; top = 1385 + 24 * (1 - p)
        box = [(540 - pw / 2) * SS, top * SS, (540 + pw / 2) * SS, (top + ph_) * SS]
        d = ImageDraw.Draw(sharp)
        d.rounded_rectangle(box, radius=int(ph_ / 2 * SS), fill=CARD + (int(240 * p),), outline=TURQ + (int(255 * p),), width=int(4 * SS))
        ImageDraw.Draw(glow).rounded_rectangle(box, radius=int(ph_ / 2 * SS), outline=TURQ + (int(150 * p),), width=int(10 * SS))
        asc, desc = F_HANDLE.getmetrics()
        bb = F_HANDLE.getbbox('@ing.cripto')
        ty = top * SS + (ph_ * SS - (bb[3] - bb[1])) / 2 - bb[1]
        d.text((540 * SS - F_HANDLE.getlength('@ing.cripto') / 2, ty), '@ing.cripto', font=F_HANDLE, fill=WHITE + (int(255 * p),))
    fade_in = eo(prog(t, 0, 0.2))
    fade_out = 1 - eio(prog(t, 3.45, 4.0))
    return compose(glow, sharp, min(fade_in, fade_out))

def render(args):
    kind, i, d = args
    global BG
    if BG is None: BG = background()
    t = i / FPS
    img = (frame_intro if kind == 'intro' else frame_outro)(t)
    img.save(os.path.join(d, f'{i:04d}.png'), compress_level=1)
    return i

def build(kind, dur):
    n = int(round(dur * FPS)); d = tempfile.mkdtemp(prefix=kind + '_')
    with Pool(os.cpu_count()) as pool:
        list(pool.imap_unordered(render, [(kind, i, d) for i in range(n)]))
    mp4 = os.path.join(OUT, f'{kind}_ingeniero_cripto.mp4')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', os.path.join(d, '%04d.png'),
                    '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000',
                    '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-profile:v', 'high',
                    '-r', str(FPS), '-c:a', 'aac', '-b:a', '128k', '-shortest', '-t', str(dur),
                    '-movflags', '+faststart', mp4], check=True)
    return d, n

if __name__ == '__main__':
    di, ni = build('intro', INTRO_DUR)
    do, no = build('outro', OUTRO_DUR)
    # previews
    shutil.copy(os.path.join(di, '%04d.png' % 90), os.path.join(OUT, 'preview_intro_final.png'))   # t=3.0 s (hold)
    shutil.copy(os.path.join(do, '%04d.png' % 96), os.path.join(OUT, 'preview_outro_final.png'))   # t=3.2 s (hold)
    idx = [6, 18, 30, 42, 60, 90]
    tw, th = 360, 640
    sheet = Image.new('RGB', (tw * 3 + 40, th * 2 + 30), (20, 20, 20))
    dd = ImageDraw.Draw(sheet); lf = ImageFont.truetype(INTER, 22)
    for k, i in enumerate(idx):
        im = Image.open(os.path.join(di, '%04d.png' % i)).resize((tw, th), Image.LANCZOS)
        x, y = 10 + (k % 3) * (tw + 10), 10 + (k // 3) * (th + 10)
        sheet.paste(im, (x, y)); dd.text((x + 10, y + 8), f't={i / FPS:.1f}s', font=lf, fill=(255, 255, 255))
    sheet.save(os.path.join(OUT, 'contact_intro.jpg'), quality=90)
    shutil.rmtree(di); shutil.rmtree(do)
    print('ok', ni, no)
