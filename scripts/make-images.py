"""
TURN A PHOTO INTO WEB-READY FILES.

    python3 scripts/make-images.py  path/to/photo.jpg  name  [--crop 16:9]

Makes three sizes of the photo in public/img/, in WebP (about a third the size
of a JPEG at the same quality):

    public/img/name-640.webp     phones
    public/img/name-1280.webp    tablets and laptops
    public/img/name-1920.webp    big screens

Then in content.js you refer to it simply as  "/img/name"  — the site picks
the right size for each screen by itself.

--crop 16:9 (or 4:5, 1:1, 3:4 ...) cuts the photo to that shape from the
middle first. Leave it off to keep the photo's own shape.

YOU NEED PILLOW for this, once:   python3 -m pip install pillow
You only need this script when adding your own photos. A full image link
(for example from Cloudinary) can be pasted straight into content.js instead,
and then none of this is needed.
"""

import sys
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    sys.exit("Pillow is not installed. Run:  python3 -m pip install pillow")

WIDTHS = (640, 1280, 1920)
QUALITY = 72          # 72 is visually clean for photos and keeps files small
OUT = Path(__file__).resolve().parent.parent / "public" / "img"


def crop_to(image, ratio):
    w, h = image.size
    rw, rh = (float(x) for x in ratio.split(":"))
    target = rw / rh
    if w / h > target:                       # too wide: trim the sides
        new_w = round(h * target)
        left = (w - new_w) // 2
        return image.crop((left, 0, left + new_w, h))
    new_h = round(w / target)                # too tall: trim top and bottom
    top = (h - new_h) // 2
    return image.crop((0, top, w, top + new_h))


def main():
    args = sys.argv[1:]
    if len(args) < 2:
        sys.exit(__doc__)
    source, name = Path(args[0]), args[1]
    ratio = args[args.index("--crop") + 1] if "--crop" in args else None

    image = Image.open(source).convert("RGB")
    if ratio:
        image = crop_to(image, ratio)

    OUT.mkdir(parents=True, exist_ok=True)
    for width in WIDTHS:
        # Never enlarge: a small photo blown up looks worse than a small photo.
        w = min(width, image.width)
        h = round(image.height * w / image.width)
        resized = image.resize((w, h), Image.LANCZOS)
        path = OUT / f"{name}-{width}.webp"
        resized.save(path, "WEBP", quality=QUALITY, method=6)
        print(f"  {path.relative_to(OUT.parent.parent)}  {w}x{h}  {path.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
