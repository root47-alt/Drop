"""Makes the icon files of the desktop program from two square pictures of 1024 x 1024 pixels.

    python3 build-res/icons.py      needs Pillow: pip install pillow

icon.png       Lumi behind her cards. For every size from 48 pixels up; Linux takes this file itself.
icon-small.png the same, closer: only her eyes and the grin. For 16 to 40 pixels, where more would be mush.

icon.ico is for Windows, icon.icns for macOS. After a change of a picture: run this, commit all the files.
"""
from pathlib import Path

from PIL import Image

BIG = (256, 128, 96, 64, 48)
SMALL = (40, 32, 24, 20, 16)

here = Path(__file__).parent


def picture(name):
    image = Image.open(here / name).convert('RGBA')
    assert image.width == image.height >= 512, f'{name} has to be square, better 1024 x 1024'
    return image


def in_size(image, size):
    return image.resize((size, size), Image.LANCZOS)


icon, icon_small = picture('icon.png'), picture('icon-small.png')
first, *others = [in_size(icon, size) for size in BIG] + [in_size(icon_small, size) for size in SMALL]
sizes = [(size, size) for size in BIG + SMALL]
first.save(here / 'icon.ico', sizes=sizes, append_images=others, bitmap_format='bmp')
in_size(icon, 1024).save(here / 'icon.icns')
print('icon.ico and icon.icns are new')
