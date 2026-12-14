"""Build the site's favicons from one drawing.

The mark: a taxi-yellow document with a dark download arrow, on the
site's concrete-900 square. The shapes are defined once below (64-unit
grid) and written both as favicon.svg and, through Pillow, as the PNG
and ICO files, so every size shows the same mark.

Run from anywhere:  python tools/make_favicons.py
Writes (site root): favicon.svg, favicon.ico (16/32/48),
favicon-16x16.png, favicon-32x32.png, apple-touch-icon.png (180).
"""

from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
GRID = 64

DARK = "#1a1816"      # --concrete-900
YELLOW = "#f0b429"    # --taxi-yellow
FOLD = "#c48f17"      # darker yellow for the folded corner

# Shapes on the 64-unit grid, painted in this order.
DOC = [(14, 8), (38, 8), (50, 20), (50, 56), (14, 56)]
FOLD_TRI = [(38, 8), (38, 20), (50, 20)]
ARROW = [(28, 22), (36, 22), (36, 36), (44, 36), (32, 49), (20, 36), (28, 36)]
CORNER_RADIUS = 12


def write_svg(path: Path) -> None:
    def pts(points):
        return " ".join(f"{x},{y}" for x, y in points)

    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {GRID} {GRID}">'
        f'<rect width="{GRID}" height="{GRID}" rx="{CORNER_RADIUS}" fill="{DARK}"/>'
        f'<polygon points="{pts(DOC)}" fill="{YELLOW}"/>'
        f'<polygon points="{pts(FOLD_TRI)}" fill="{FOLD}"/>'
        f'<polygon points="{pts(ARROW)}" fill="{DARK}"/>'
        "</svg>\n"
    )
    path.write_text(svg, encoding="utf-8")


def render(size: int, radius: int = CORNER_RADIUS) -> Image.Image:
    """Draw the mark large, then scale down (cheap anti-aliasing)."""
    big = 1024
    k = big / GRID
    img = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if radius:
        d.rounded_rectangle((0, 0, big - 1, big - 1), radius=radius * k, fill=DARK)
    else:
        d.rectangle((0, 0, big - 1, big - 1), fill=DARK)

    def scaled(points):
        return [(x * k, y * k) for x, y in points]

    d.polygon(scaled(DOC), fill=YELLOW)
    d.polygon(scaled(FOLD_TRI), fill=FOLD)
    d.polygon(scaled(ARROW), fill=DARK)
    return img.resize((size, size), Image.LANCZOS)


def main() -> None:
    write_svg(ROOT / "favicon.svg")
    render(16).save(ROOT / "favicon-16x16.png", optimize=True)
    render(32).save(ROOT / "favicon-32x32.png", optimize=True)
    # iOS applies its own rounded mask, so the touch icon is a full square.
    render(180, radius=0).convert("RGB").save(ROOT / "apple-touch-icon.png", optimize=True)
    sizes = [16, 32, 48]
    frames = [render(s) for s in sizes]
    frames[-1].save(
        ROOT / "favicon.ico",
        format="ICO",
        sizes=[(s, s) for s in sizes],
        append_images=frames[:-1],
    )
    print("favicons written to", ROOT)


if __name__ == "__main__":
    main()
