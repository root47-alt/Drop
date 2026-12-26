"""Makes the icon files of the desktop program from build-res/icon.png (square, 1024 x 1024, with transparency).

    python3 build-res/icons.py      needs Pillow: pip install pillow

icon.ico is for Windows, icon.icns for macOS, icon.png itself for Linux. The picture is still a placeholder, the moth
from the back of the cards: put the final one in its place under the same name, run this, commit the three files.
"""
from pathlib import Path

from PIL import Image

here = Path(__file__).parent
icon = Image.open(here / 'icon.png').convert('RGBA')
assert icon.width == icon.height >= 512, 'icon.png has to be square, better 1024 x 1024'
# Every size on its own, from big to small: Windows shows 16 to 48 in lists and in the taskbar, 256 on the desktop.
icon.save(here / 'icon.ico', sizes=[(s, s) for s in (256, 128, 64, 48, 40, 32, 24, 20, 16)], bitmap_format='bmp')
icon.resize((1024, 1024), Image.LANCZOS).save(here / 'icon.icns')
print('icon.ico and icon.icns are new')
