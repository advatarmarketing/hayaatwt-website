"""
BUILD EVERY LOGO FILE THE SITE NEEDS, FROM THE ONE LOGO WE WERE GIVEN.

    python3 scripts/make-brand.py

Reads  public/brand/logo-original.png  and writes:

    public/brand/logo-badge.png     the logo on its own deep-green disc.
                                    Used in the header and footer.
    public/favicon.ico              the little picture in the browser tab
    public/favicon-32.png
    public/apple-touch-icon.png     the icon if someone saves the site to an iPhone home screen
    public/icon-192.png, icon-512.png   the same for Android
    public/og-default.png           the picture shown when a page is shared on
                                    WhatsApp / Facebook / X and has no photo of its own

WHY A DISC. The logo is a round badge drawn in white and two greens, made to
sit on something dark. On the cream page the white lettering would vanish, so
rather than recolour the client's logo (which is theirs, not ours to redraw),
we put it on a disc of the logo's own deep green. That is still exactly the
logo, just with its background filled in.

WHY THE ICONS ARE THE MIDDLE ONLY. At 32 pixels, "HAYAAT WELFARE TRUST" around
the edge is a grey smudge. The hands and leaves in the middle still read.

THE ONE REAL LIMIT: the original is only 200 x 200 pixels. Everything here
looks fine at the sizes the site uses, but the 512px icon and the share
picture are enlarged from it and are a little soft. A large PNG or an SVG of
the logo from the client fixes that — drop it in as logo-original.png and run
this again.

Needs Pillow, once:   python3 -m pip install pillow
"""

import sys
from pathlib import Path

try:
    from PIL import Image, ImageDraw, ImageFont, ImageFilter
except ImportError:
    sys.exit("Pillow is not installed. Run:  python3 -m pip install pillow")

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
BRAND = PUBLIC / "brand"

FOREST = (20, 64, 13)      # #14400D — measured off the logo's leaves
NIGHT = (10, 36, 7)        # #0A2407 — the deepest background
GREEN = (68, 214, 44)      # #44D62C — measured off the logo's hands
CREAM = (248, 244, 234)    # #F8F4EA


def clean(logo):
    """The original has a few stray pure-black pixels inside the lettering
    (the holes in the A's and R). On the green disc they show as dark specks,
    so they are turned into the disc's own green."""
    pixels = logo.load()
    for y in range(logo.height):
        for x in range(logo.width):
            r, g, b, a = pixels[x, y]
            if a > 200 and r < 24 and g < 24 and b < 24:
                pixels[x, y] = (*FOREST, a)
    return logo


def disc(size, colour):
    """A filled circle, drawn 4x larger and shrunk, so the edge is smooth."""
    big = Image.new("L", (size * 4, size * 4), 0)
    ImageDraw.Draw(big).ellipse((0, 0, size * 4 - 1, size * 4 - 1), fill=255)
    mask = big.resize((size, size), Image.LANCZOS)
    layer = Image.new("RGBA", (size, size), (*colour, 255))
    layer.putalpha(mask)
    return layer


def badge(logo, size):
    out = disc(size, FOREST)
    art = logo.resize((size, size), Image.LANCZOS)
    out.alpha_composite(art)
    return out


def tile(mark, size, padding=0.14):
    """A solid square (NOT transparent: iOS puts a transparent icon on black,
    and a dark mark on black disappears) with the centre mark on it."""
    out = Image.new("RGBA", (size, size), (*FOREST, 255))
    inner = round(size * (1 - padding * 2))
    art = mark.resize((inner, inner), Image.LANCZOS)
    offset = (size - inner) // 2
    out.alpha_composite(art, (offset, offset))
    return out


def font(size, bold=False):
    for path in (
        "/System/Library/Fonts/Supplemental/Georgia Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Georgia.ttf",
        "/System/Library/Fonts/Helvetica.ttc",
    ):
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            continue
    return ImageFont.load_default()


def share_image(logo):
    """1200 x 630 — the size every social network asks for."""
    w, h = 1200, 630
    out = Image.new("RGBA", (w, h), (*NIGHT, 255))

    # A soft green glow behind the badge: the same idea as the site's hero.
    glow = Image.new("L", (w, h), 0)
    ImageDraw.Draw(glow).ellipse((60, 40, 640, 620), fill=150)
    glow = glow.filter(ImageFilter.GaussianBlur(120))
    out.paste(Image.new("RGBA", (w, h), (*FOREST, 255)), (0, 0), glow)

    out.alpha_composite(badge(logo, 380), (150, 125))

    draw = ImageDraw.Draw(out)
    draw.text((600, 230), "Hayaat", font=font(84, bold=True), fill=CREAM)
    draw.text((600, 322), "Welfare Trust", font=font(64), fill=CREAM)
    draw.rectangle((602, 418, 690, 421), fill=GREEN)
    draw.text((600, 440), "Sadaqah  ·  Zakat  ·  Emergency relief", font=font(28), fill=(200, 214, 196))
    return out.convert("RGB")


def main():
    source = BRAND / "logo-original.png"
    logo = clean(Image.open(source).convert("RGBA"))
    w = logo.width

    badge(logo, 200).save(BRAND / "logo-badge.png", optimize=True)

    # The hands-and-leaves mark: the box from the tip of the top leaf to the
    # bottom of the hands, and across the green ring — measured off the 200px
    # original (x 35-165, y 28-143). It is not square, so it is centred on a
    # square transparent canvas before it goes onto a tile.
    s = w / 200
    # First rub out the lettering that runs round the edge: anything further
    # than 70px (of 200) from the centre, except the narrow column where the
    # top leaf pokes up into that ring.
    inner = logo.copy()
    ip = inner.load()
    for y in range(inner.height):
        for x in range(inner.width):
            dx, dy = x / s - 100, y / s - 100
            if (dx * dx + dy * dy) ** 0.5 > 70 and not (85 <= x / s <= 115 and y / s < 60):
                ip[x, y] = (0, 0, 0, 0)
    box = inner.crop((round(35 * s), round(28 * s), round(165 * s), round(143 * s)))
    side = max(box.size)
    mark = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    mark.alpha_composite(box, ((side - box.width) // 2, (side - box.height) // 2))

    tile(mark, 32, 0.06).save(PUBLIC / "favicon-32.png")
    tile(mark, 180).convert("RGB").save(PUBLIC / "apple-touch-icon.png")
    tile(mark, 192).save(PUBLIC / "icon-192.png")
    tile(mark, 512).save(PUBLIC / "icon-512.png")
    tile(mark, 48, 0.06).save(PUBLIC / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
    share_image(logo).save(PUBLIC / "og-default.png", optimize=True)

    for name in ("brand/logo-badge.png", "favicon.ico", "favicon-32.png",
                 "apple-touch-icon.png", "icon-192.png", "icon-512.png", "og-default.png"):
        path = PUBLIC / name
        print(f"  public/{name}  {path.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
