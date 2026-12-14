"""Build images/og-image.png, the 1200x630 social preview (WhatsApp, Facebook, X).

Composes the brand text with images/screenshot-3.webp, so re-run it after
the screenshots change:

    python tools/make_og_image.py

Fonts: Barlow Condensed (SIL OFL, in tools/fonts), the site's heading font.
Text is kept large because WhatsApp shows the preview as a small thumbnail.
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
FONTS = Path(__file__).resolve().parent / "fonts"
SCREENSHOT = ROOT / "images" / "screenshot-3.webp"
OUT = ROOT / "images" / "og-image.png"

W, H = 1200, 630

# Site palette (style.css :root)
DARK = (26, 24, 22)          # --concrete-900
WHITE = (255, 255, 255)
YELLOW = (240, 180, 41)      # --taxi-yellow
C300 = (212, 209, 204)       # --concrete-300
C400 = (158, 154, 148)       # --concrete-400


def font(weight: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(FONTS / f"BarlowCondensed-{weight}.ttf"), size)


def tracked(draw, xy, text, fnt, fill, tracking):
    """Draw text with extra letter spacing (Pillow has no tracking option)."""
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=fnt, fill=fill)
        x += draw.textlength(ch, font=fnt) + tracking
    return x


def background() -> Image.Image:
    img = Image.new("RGB", (W, H), DARK)
    # Faint architectural grid, as in the hero section.
    grid = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    g = ImageDraw.Draw(grid)
    for x in range(0, W, 60):
        g.line([(x, 0), (x, H)], fill=(255, 255, 255, 7))
    for y in range(0, H, 60):
        g.line([(0, y), (W, y)], fill=(255, 255, 255, 7))
    img.paste(grid, (0, 0), grid)
    # Warm glow behind the screenshot.
    glow = Image.new("L", (W, H), 0)
    ImageDraw.Draw(glow).ellipse((620, 140, 1260, 720), fill=60)
    glow = glow.filter(ImageFilter.GaussianBlur(120))
    img.paste(Image.new("RGB", (W, H), YELLOW), (0, 0), glow.point(lambda v: v // 3))
    return img


def place_screenshot(img: Image.Image) -> None:
    shot = Image.open(SCREENSHOT).convert("RGB")
    target_w = 520
    target_h = round(shot.height * target_w / shot.width)
    max_h = 420
    if target_h > max_h:                      # a taller screenshot: crop its bottom
        shot = shot.resize((target_w, target_h), Image.LANCZOS).crop((0, 0, target_w, max_h))
        target_h = max_h
    else:
        shot = shot.resize((target_w, target_h), Image.LANCZOS)
    x = W - target_w - 56
    y = (H - target_h) // 2 + 6

    shadow = Image.new("L", (W, H), 0)
    ImageDraw.Draw(shadow).rectangle((x + 6, y + 14, x + target_w + 6, y + target_h + 14), fill=200)
    shadow = shadow.filter(ImageFilter.GaussianBlur(18))
    img.paste(Image.new("RGB", (W, H), (0, 0, 0)), (0, 0), shadow)
    img.paste(shot, (x, y))

    d = ImageDraw.Draw(img)
    d.rectangle((x - 1, y - 1, x + target_w, y + target_h), outline=(70, 66, 62), width=1)
    # Yellow corner brackets, as around the hero screenshot.
    o, L, t = 14, 46, 4
    d.rectangle((x - o, y - o, x - o + L, y - o + t - 1), fill=YELLOW)
    d.rectangle((x - o, y - o, x - o + t - 1, y - o + L), fill=YELLOW)
    bx, by = x + target_w + o, y + target_h + o
    d.rectangle((bx - L, by - t + 1, bx, by), fill=(120, 95, 40))
    d.rectangle((bx - t + 1, by - L, bx, by), fill=(120, 95, 40))


def place_text(img: Image.Image) -> None:
    d = ImageDraw.Draw(img)
    left = 64
    column = 540                      # the screenshot starts to the right of this

    label = font("SemiBold", 24)
    tracked(d, (left, 50), "ACS SOFT  ·  PENTRU CONTABILI", label, YELLOW, 3.5)

    head = font("Bold", 96)
    y = 84
    for text, colour in (("CONVERTOR", WHITE), ("EXTRASE", WHITE), ("BANCARE", YELLOW)):
        d.text((left - 4, y), text, font=head, fill=colour)
        y += 86

    sub = font("SemiBold", 42)
    y += 28
    d.text((left, y), "Extrase PDF în Excel sau CSV", font=sub, fill=WHITE)
    y += 48
    d.text((left, y), "pentru SAGA C.3.0", font=sub, fill=WHITE)

    banks = font("Medium", 27)
    y += 64
    line = "BCR · Banca Transilvania · CEC Bank · Raiffeisen"
    if d.textlength(line, font=banks) > column:
        line = "BCR · BT · CEC Bank · Raiffeisen"
    d.text((left, y), line, font=banks, fill=C300)

    pill = font("Bold", 30)
    text = "30 DE ZILE GRATUIT"
    y += 48
    tw = d.textlength(text, font=pill) + 1.5 * (len(text) - 1)
    d.rectangle((left, y, left + tw + 36, y + 48), fill=YELLOW)
    tracked(d, (left + 18, y + 6), text, pill, DARK, 1.5)


def main() -> None:
    img = background()
    place_screenshot(img)
    place_text(img)
    img.save(OUT, optimize=True)
    print("wrote", OUT, img.size)


if __name__ == "__main__":
    main()
