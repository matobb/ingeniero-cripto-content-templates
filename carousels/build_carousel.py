#!/usr/bin/env python3
"""Ingeniero Cripto carousel template — 8 educational slides, 1080x1350.

Renders HTML/CSS with headless Chrome (no AI). Example topic: buying
stablecoins with a local currency. Usage, from the repo root:

    python3 carousels/build_carousel.py [outdir] [slide numbers]

Default slides: 1 3 8 (cover, an inner slide, and the CTA).
"""
import os, sys, subprocess, tempfile, html
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from brand_fonts import css_face

OUT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__)))
CHROME = "google-chrome"
W, H = 1080, 1350
NAVY = "#070D1C"; TURQ = "#4AE7C7"; CARD = "#12233D"; VIOLET = "#5B3FD9"
GLOW_SD = 10   # CSS-equivalent blur ~20px
KICK_W = int(os.environ.get("KICK_W", "600")); GRAY = "#C5CFDB"; DIM = "#9AA9BA"; WHITE = "#FFFFFF"

def logo(color):
    # Lightbulb with three connected nodes inside (Ingeniero Cripto mark)
    return f'''<svg width="34" height="46" viewBox="0 0 34 46" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M17 3C9.3 3 3.5 8.9 3.5 16.2c0 4.6 2.3 8 4.9 10.6 1.6 1.6 2.6 3.4 2.6 5.4v1.3h12v-1.3c0-2 1-3.8 2.6-5.4 2.6-2.6 4.9-6 4.9-10.6C30.5 8.9 24.7 3 17 3z" stroke="{color}" stroke-width="3.2" stroke-linejoin="round"/>
<line x1="12.2" y1="14" x2="21.8" y2="14" stroke="{color}" stroke-width="2.4"/>
<line x1="12.2" y1="14" x2="17" y2="21.5" stroke="{color}" stroke-width="2.4"/>
<line x1="21.8" y1="14" x2="17" y2="21.5" stroke="{color}" stroke-width="2.4"/>
<circle cx="12.2" cy="14" r="3.4" fill="{color}"/><circle cx="21.8" cy="14" r="3.4" fill="{color}"/><circle cx="17" cy="21.5" r="3.4" fill="{color}"/>
<line x1="11.5" y1="37.5" x2="22.5" y2="37.5" stroke="{color}" stroke-width="2.6" stroke-linecap="round"/>
<line x1="13" y1="42" x2="21" y2="42" stroke="{color}" stroke-width="2.6" stroke-linecap="round"/>
</svg>'''

def network(color, op_line=0.55, op_node=0.85, accent=None):
    n = {"a": (780, 55, 12), "b": (920, 29, 16), "c": (1058, 119, 12), "d": (842, 195, 14), "e": (1008, 270, 17)}
    edges = [("a","b"),("a","d"),("b","d"),("b","e"),("b","c"),("c","e"),("d","e")]
    s = f'<svg class="net" width="{W}" height="320" viewBox="0 0 {W} 320" xmlns="http://www.w3.org/2000/svg">'
    for p, q in edges:
        s += f'<line x1="{n[p][0]}" y1="{n[p][1]}" x2="{n[q][0]}" y2="{n[q][1]}" stroke="{color}" stroke-opacity="{op_line}" stroke-width="3"/>'
    for k, (x, y, r) in n.items():
        if accent and k == "b":   # the single violet node: solid + soft violet glow (sparse secondary accent)
            s += (f'<defs><filter id="glow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="{GLOW_SD}"/></filter></defs>'
                  f'<circle cx="{x}" cy="{y}" r="{r + 4}" fill="{accent}" fill-opacity="0.5" filter="url(#glow)"/>'
                  f'<circle cx="{x}" cy="{y}" r="{r}" fill="{accent}" fill-opacity="1"/>')
        else:
            s += f'<circle cx="{x}" cy="{y}" r="{r}" fill="{color}" fill-opacity="{op_node}"/>'
    return s + "</svg>"

CSS = f"""
{css_face('OrbitronL', 'orbitron', '400 900')}
{css_face('SpaceGroteskL', 'space-grotesk', '300 700')}
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:{W}px;height:{H}px;overflow:hidden}}
body{{font-family:'Inter',sans-serif;background:{NAVY};color:{GRAY};position:relative;-webkit-font-smoothing:antialiased}}
body.light{{background:{TURQ};color:{NAVY}}}
.net{{position:absolute;top:0;left:0}}
.brand{{position:absolute;top:72px;left:90px;display:flex;align-items:center;gap:18px;font-family:'SpaceGroteskL';font-weight:500;font-size:30px;color:{TURQ}}}
body.light .brand{{color:{NAVY}}}
.foot{{position:absolute;bottom:84px;left:90px;font-family:'SpaceGroteskL';font-weight:500;font-size:28px;color:{TURQ}}}
body.light .foot{{color:{NAVY}}}
.pill{{position:absolute;bottom:68px;right:90px;width:106px;height:58px;border:3px solid {TURQ};border-radius:29px;display:flex;align-items:center;justify-content:center;font-family:'SpaceGroteskL';font-weight:500;font-size:27px;color:{TURQ}}}
body.light .pill{{border-color:{NAVY};color:{NAVY}}}
.main{{position:absolute;left:90px;right:90px;top:170px;bottom:150px;display:flex;flex-direction:column;justify-content:center}}
.kicker{{font-family:'SpaceGroteskL';font-weight:{KICK_W};font-size:32px;letter-spacing:.08em;color:{TURQ};margin-bottom:26px;text-transform:uppercase}}
body.light .kicker{{color:{NAVY}}}
h1{{font-family:'OrbitronL';font-weight:700;font-size:56px;line-height:1.2;color:{WHITE};letter-spacing:0;margin-bottom:22px}}
.sep{{height:5px;background:{TURQ};width:0;margin-bottom:38px}}
body.light .sep{{background:{NAVY}}}
body.light h1{{color:{NAVY}}}
h1 .t{{color:{TURQ}}}
.sub{{font-family:'SpaceGroteskL';font-weight:500;font-size:46px;color:{GRAY};margin-bottom:60px}}
.swipe{{font-family:'SpaceGroteskL';font-weight:500;font-size:32px;color:{GRAY}}}
b{{color:{WHITE};font-weight:700}}
body.light b{{color:{NAVY}}}
ul{{list-style:none}}
li{{position:relative;padding-left:62px;font-size:42px;line-height:1.36;margin-bottom:34px}}
li:before{{content:'';position:absolute;left:2px;top:16px;width:26px;height:26px;border-radius:50%;background:{TURQ}}}
.box{{border:3.5px solid {TURQ};border-radius:24px;padding:36px 42px;font-size:44px;line-height:1.4;margin-top:22px}}
.p{{font-size:43px;line-height:1.45;margin-bottom:34px}}
.note{{font-size:32px;color:{DIM};margin-top:22px}}
.cards{{display:flex;gap:30px;margin-bottom:20px}}
.card{{flex:1;background:{CARD};border-radius:22px;padding:40px 34px 44px}}
.card h3{{font-family:'OrbitronL';font-weight:700;font-size:34px;line-height:1.22;color:{WHITE};margin-bottom:22px}}
.card p{{font-size:36px;line-height:1.45}}
.big{{font-size:46px;line-height:1.42;font-weight:500;margin-bottom:40px}}
.disc{{font-size:30px;font-weight:700}}
"""

JS = """<script>const KW="__KW__";
document.fonts.load("700 56px OrbitronL").then(()=>document.fonts.load("500 30px SpaceGroteskL")).then(()=>document.fonts.load(KW+" 32px SpaceGroteskL")).then(()=>document.fonts.ready).then(()=>{
 document.querySelectorAll('h1').forEach(h=>{const r=document.createRange();r.selectNodeContents(h);
  let L=1e9,R=0;for(const q of r.getClientRects()){L=Math.min(L,q.left);R=Math.max(R,q.right);}
  const sep=h.nextElementSibling; if(sep&&sep.classList.contains('sep')) sep.style.width=(R-L)+'px';});
 document.body.dataset.fonts=[document.fonts.check("700 56px OrbitronL"),document.fonts.check("500 30px SpaceGroteskL"),document.fonts.check(KW+" 32px SpaceGroteskL")].join(',');
 document.body.dataset.lines=[...document.querySelectorAll('h1')].map(h=>Math.round(h.getBoundingClientRect().height/parseFloat(getComputedStyle(h).lineHeight))).join(',');
});
</script>"""

def page(n, inner, light=False):
    col = NAVY if light else TURQ
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head>
<body class="{'light' if light else ''}">{network(col, 0.6 if light else 0.55, 0.9 if light else 0.85, None if light else VIOLET)}
<div class="brand">{logo(col)}<span>Ingeniero Cripto</span></div>
<div class="main">{inner.replace('</h1>', '</h1><div class="sep"></div>')}</div>
<div class="foot">@ing.cripto</div><div class="pill">{n}/8</div>{JS.replace('__KW__', str(KICK_W))}</body></html>"""

COVER_H1 = int(os.environ.get("COVER_H1", "74")); CTA_H1 = int(os.environ.get("CTA_H1", "72"))
SLIDES = [
 (False, """<div class="kicker">Cripto para no técnicos</div>
<h1 style="font-size:{COVER_H1}px">Cómo comprar <span class="t">stablecoins</span> con tu moneda local</h1>
<div class="sub">paso a paso, sin vueltas</div><div class="swipe">Deslizá →</div>"""),
 (False, """<div class="kicker">Antes de empezar</div><h1>¿Qué necesitás?</h1>
<ul><li><b>Tu documento de identidad</b>, para verificarte.</li>
<li><b>Una cuenta bancaria o billetera virtual</b> a tu nombre.</li>
<li><b>Una app o exchange</b> donde comprar.</li></ul>
<div class="box">Con eso ya arrancás. Y deslizá hasta el final: te muestro cómo comprar <b>sin el KYC tradicional.</b> 👀</div>"""),
 (False, """<div class="kicker">Paso 1</div><h1>Elegí dónde comprar</h1>
<div class="cards"><div class="card"><h3>Exchange con P2P</h3><p>Le comprás a <b>otra persona</b> y el exchange hace de intermediario.</p></div>
<div class="card"><h3>App local</h3><p>Le comprás <b>directo a la app</b>, con tu moneda local.</p></div></div>
<div class="box">Después <b>verificás tu identidad</b> (KYC): foto de tu documento y una selfie.</div>"""),
 (False, """<div class="kicker">Paso 2</div><h1>Hacé la compra</h1>
<ul><li><b>Elegí la stablecoin:</b> USDT o USDC.</li>
<li><b>Poné el monto</b> en tu moneda local.</li>
<li><b>Transferí</b> siempre desde una cuenta <b>a tu nombre.</b></li></ul>
<div class="note">Antes de confirmar, revisá el precio y si hay comisiones.</div>"""),
 (False, """<div class="kicker">Paso 3 · Si usás P2P</div><h1>¿Cómo te protege el exchange?</h1>
<div class="p">El exchange <b>retiene las cripto del vendedor</b> hasta que confirma que recibió tu pago. Recién ahí te las libera.</div>
<div class="box" style="margin-top:0">Elegí vendedores con <b>buena reputación</b> y <b>muchas operaciones</b> completadas.</div>"""),
 (False, """<div class="kicker">Ojo con esto</div><h1>Errores a <span class="t">evitar</span></h1>
<ul><li><b>Pagar a una cuenta</b> que no coincide con el nombre del vendedor.</li>
<li><b>Comprarle a alguien</b> que te escribe por privado o DM.</li>
<li><b>Confirmar el pago</b> antes de haberlo hecho de verdad.</li>
<li><b>No comparar</b> el precio entre opciones.</li></ul>"""),
 (False, """<div class="kicker">Un plus · Sin KYC clásico</div><h1>¿Y si no querés hacer <span class="t">KYC</span>?</h1>
<ul><li><b>p2p.me</b> funciona en Argentina, Bolivia, Colombia, Cuba, Ecuador, Perú, Venezuela y también Brasil.</li>
<li><b>Mandás tu moneda local</b> desde una billetera virtual o una cuenta bancaria.</li>
<li><b>Tiene verificaciones,</b> pero no te pide el KYC clásico de otros exchanges.</li></ul>
<div class="box" style="margin-top:4px">Las <b>USDC</b> llegan a <b>tu propia wallet</b>: vos tenés el control.</div>"""),
 (True, """<div class="kicker">¿Te sirvió?</div><h1 style="font-size:{CTA_H1}px">Guardá este post y&nbsp;seguime</h1>
<div class="big">En el próximo: <b>la mejor plataforma hoy para hacerte de USDC sin regalar tus datos, a una cotización excelente y en tu propia wallet.</b></div>
<div class="disc">Contenido educativo. Esto no es consejo financiero.</div>"""),
]

def main():
    os.makedirs(OUT, exist_ok=True)
    want = [int(a) for a in sys.argv[2:]] or [1, 3, 8]
    names = {1: "slide_01_cover.png", 3: "slide_03.png", 8: "slide_08_cta.png"}
    tmp = tempfile.mkdtemp()
    for i, (light, inner) in enumerate(SLIDES, 1):
        if i not in want: continue
        hp = os.path.join(tmp, f"s{i}.html")
        inner = inner.replace("{COVER_H1}", str(COVER_H1)).replace("{CTA_H1}", str(CTA_H1))
        open(hp, "w", encoding="utf-8").write(page(i, inner, light))
        png = os.path.join(OUT, names.get(i, f"slide_{i:02d}.png"))
        base = [CHROME, "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
                "--force-device-scale-factor=1", f"--window-size={W},{H}", "--virtual-time-budget=4000"]
        subprocess.run(base + [f"--screenshot={png}", "file://" + hp], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        dom = subprocess.run(base + ["--dump-dom", "file://" + hp], capture_output=True, text=True).stdout
        import re
        m = re.search(r'data-fonts="([^"]*)"', dom); l = re.search(r'data-lines="([^"]*)"', dom)
        print("ok", png, "fonts(Orbitron,SpaceGrotesk)=", m and m.group(1), "h1 lines=", l and l.group(1))

if __name__ == "__main__":
    main()
