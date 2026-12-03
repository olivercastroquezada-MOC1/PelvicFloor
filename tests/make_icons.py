from PIL import Image, ImageDraw, ImageFilter
import os
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'icons')
os.makedirs(out, exist_ok=True)
BG = (11, 17, 20); SAGE = (110, 231, 183); TUR = (45, 212, 191)

def make(size, scale_factor, rounded=False):
    S = size * 4
    im = Image.new('RGB', (S, S), BG)
    c = S / 2
    r = S * 0.5 * scale_factor
    # halo
    halo = Image.new('RGB', (S, S), BG)
    hd = ImageDraw.Draw(halo)
    hd.ellipse([c - r * 1.15, c - r * 1.15, c + r * 1.15, c + r * 1.15], fill=(30, 70, 62))
    halo = halo.filter(ImageFilter.GaussianBlur(S * 0.05))
    im = Image.blend(im, halo, 0.9)
    d = ImageDraw.Draw(im)
    # anillos
    for m, w in ((1.0, 0.012), (0.78, 0.008)):
        rr = r * m * 1.0
        d.ellipse([c - rr, c - rr, c + rr, c + rr], outline=TUR, width=int(S * w))
    # círculo principal
    rm = r * 0.58
    d.ellipse([c - rm, c - rm, c + rm, c + rm], fill=SAGE)
    # brillo
    hl = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    hd2 = ImageDraw.Draw(hl)
    hr = rm * 0.55
    hd2.ellipse([c - rm * 0.55 - hr * 0.5, c - rm * 0.55 - hr * 0.5, c - rm * 0.55 + hr, c - rm * 0.55 + hr], fill=(255, 255, 255, 70))
    hl = hl.filter(ImageFilter.GaussianBlur(S * 0.03))
    base = im.convert('RGBA')
    base.alpha_composite(hl)
    # recorta el brillo al círculo
    mask = Image.new('L', (S, S), 0)
    ImageDraw.Draw(mask).ellipse([c - rm, c - rm, c + rm, c + rm], fill=255)
    final = im.convert('RGBA')
    final.paste(base, (0, 0), mask)
    return final.convert('RGB').resize((size, size), Image.LANCZOS)

make(512, 0.72).save(os.path.join(out, 'icon-512.png'), optimize=True)
make(192, 0.72).save(os.path.join(out, 'icon-192.png'), optimize=True)
# maskable: contenido dentro de la zona segura (80 %)
make(512, 0.56).save(os.path.join(out, 'icon-maskable-512.png'), optimize=True)
# iOS: 180x180 sin transparencia
make(180, 0.72).save(os.path.join(out, 'apple-touch-icon.png'), optimize=True)
print(sorted(os.listdir(out)))
