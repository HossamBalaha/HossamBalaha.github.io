#!/usr/bin/env python3
"""Generate the PWA icon set for the modern app from the avatar photo.

Produces the square PNG icons referenced by the Vite PWA manifest
(modern/public/icons/): a 192px and a 512px "any" icon plus a 512px
"maskable" icon with a safe-zone margin. Run from the repository root:

    python3 scripts/MakePwaIcons.py
"""

import os

from PIL import Image, ImageDraw

# Resolve the repository root (the parent of the scripts directory).
repoRoot = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sourcePath = os.path.join(repoRoot, "modern", "public", "avatar.jpg")
iconsDir = os.path.join(repoRoot, "modern", "public", "icons")

# The icon sizes to generate for the "any" purpose.
plainSizes = [192, 512]
# The maskable icon keeps content inside the 80% safe zone.
maskableSize = 512

# The brand teal from the design system (light theme --mv-primary).
brandTeal = (15, 118, 110, 255)


def LoadAvatar():
    # Load the square avatar photo.
    return Image.open(sourcePath).convert("RGBA")


def MakeIcon(avatar, size, maskable=False):
    # Build one square icon: teal canvas, circular photo, subtle ring.
    canvas = Image.new("RGBA", (size, size), brandTeal)
    draw = ImageDraw.Draw(canvas)

    # The photo fills the full square for "any" icons and shrinks into the
    # 80% safe zone for the maskable variant (where the launcher may crop).
    inset = int(size * 0.10) if maskable else 0
    photoBox = (inset, inset, size - inset, size - inset)

    # Crop the avatar to a centered square and resize it to the photo box.
    width, height = avatar.size
    side = min(width, height)
    square = avatar.crop(
        (
            (width - side) // 2,
            (height - side) // 2,
            (width + side) // 2,
            (height + side) // 2,
        )
    ).resize((photoBox[2] - photoBox[0], photoBox[3] - photoBox[1]), Image.LANCZOS)

    # Clip the photo to a circle so the teal canvas frames it like a badge.
    mask = Image.new("L", square.size, 0)
    ImageDraw.Draw(mask).ellipse((0, 0, square.size[0], square.size[1]), fill=255)
    canvas.paste(square, photoBox[:2], mask)

    # Draw a thin light ring around the photo for contrast on any launcher.
    ringInset = inset + max(1, size // 96)
    draw.ellipse(
        (ringInset, ringInset, size - ringInset, size - ringInset),
        outline=(255, 255, 255, 210),
        width=max(1, size // 128),
    )
    return canvas


def main():
    # Create the icons directory when missing.
    os.makedirs(iconsDir, exist_ok=True)
    avatar = LoadAvatar()

    # Emit the "any" purpose icons.
    for size in plainSizes:
        target = os.path.join(iconsDir, "icon-%d.png" % size)
        MakeIcon(avatar, size).save(target, "PNG")
        print("[OK] wrote " + os.path.relpath(target, repoRoot))

    # Emit the maskable icon (full-bleed background, photo in the safe zone).
    target = os.path.join(iconsDir, "icon-maskable-512.png")
    MakeIcon(avatar, maskableSize, maskable=True).save(target, "PNG")
    print("[OK] wrote " + os.path.relpath(target, repoRoot))


if __name__ == "__main__":
    main()
