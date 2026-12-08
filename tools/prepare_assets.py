"""把生成的圖整理成簡報用的版本（輸出到 mvp/assets/web/）。

- 綠背景的圖層：去背成透明 WebP
- 全景圖：縮小並轉成 WebP
- 手機圖：另外算出螢幕的位置，存成 meta.json

用法：python mvp/tools/prepare_assets.py
"""
import json
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1] / 'assets'
OUT = ROOT / 'web'
OUT.mkdir(exist_ok=True)


def key_green(img):
    """純綠背景 → 透明。邊緣用「多綠」決定透明度，並去掉綠色反光。"""
    a = np.asarray(img.convert('RGB')).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    greenness = g - np.maximum(r, b)
    alpha = 1 - np.clip((greenness - 20) / 50, 0, 1)
    # 邊緣收 2px，去掉殘留的淡綠色描邊
    from PIL import ImageFilter
    alpha = np.asarray(Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(5))) / 255
    rgb = a.copy()
    rgb[..., 1] = np.where(greenness > 0, np.maximum(r, b), g)
    out = np.dstack([rgb, alpha * 255]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA'), greenness


def hide_toes(img):
    """床：把被子上面露出來的兩隻腳去掉，再把被子上緣修順（座標以寬 2400 為準）"""
    a = np.asarray(img).copy()
    c = a.astype(int)
    m = np.zeros(a.shape[:2], bool); m[:450, 800:1600] = True
    m &= (c[..., 3] > 0) & (c[..., 0] - c[..., 2] > 32)          # 膚色：比被子暖
    m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0
    m[450:] = False; m[:, :800] = False; m[:, 1600:] = False
    a[..., 3][m] = 0
    al = np.asarray(Image.fromarray(a[..., 3]).filter(ImageFilter.GaussianBlur(4))).astype(float)
    a[:520, :, 3] = np.clip((al[:520] - 128) * 2.2 + 128, 0, 255).astype(np.uint8)
    return Image.fromarray(a)


def resize(img, width):
    if img.width <= width:
        return img
    return img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)


def phone_screen(greenness):
    """手機螢幕＝被機身包住、沒有連到圖片邊緣的那塊綠色。"""
    s = 4
    green = (greenness > 100)[::s, ::s]
    h, w = green.shape
    outside = np.zeros_like(green)
    q = deque()
    for y in range(h):
        for x in (0, w - 1):
            if green[y, x] and not outside[y, x]:
                outside[y, x] = True; q.append((y, x))
    for x in range(w):
        for y in (0, h - 1):
            if green[y, x] and not outside[y, x]:
                outside[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and green[ny, nx] and not outside[ny, nx]:
                outside[ny, nx] = True; q.append((ny, nx))
    inner = green & ~outside
    ys, xs = np.where(inner)
    return [int(xs.min() * s), int(ys.min() * s), int(xs.max() * s + s), int(ys.max() * s + s)]


meta = {}

# 開場圖層與手（綠背景要去背）
cutouts = {
    'opening/a2-roofs.jpg': 2400, 'opening/a3-wall.jpg': 2856, 'opening/a4-window.jpg': 2400,
    'opening/a6-nightstand.jpg': 2400, 'opening/a7-roses.jpg': 2400, 'opening/a8-bed.jpg': 2400,
    'hands/b1-phone.jpg': 2400, 'hands/b2-bouquet.jpg': 2400,
}
for src, width in cutouts.items():
    img = Image.open(ROOT / src)
    rgba, greenness = key_green(img)
    if src.endswith('b1-phone.jpg'):
        x0, y0, x1, y1 = phone_screen(greenness)
        meta['phone'] = {'w': img.width, 'h': img.height, 'screen': [x0, y0, x1, y1]}
        # 螢幕裡的綠色也一起變透明，地圖會從下面透出來
    out = resize(rgba, width)
    if src.endswith('a8-bed.jpg'):
        out = hide_toes(out)
    name = Path(src).stem + '.webp'
    out.save(OUT / name, 'WEBP', quality=88, method=4)
    print('cutout', name, out.size)

# 不用去背的圖
full = ['opening/a1-sky.jpg'] + sorted(str(p.relative_to(ROOT)).replace('\\', '/') for d in ('pano', 'stay', 'food') for p in (ROOT / d).glob('*.jpg')) \
       + ['extras/her-sunset-eiffel.jpg', 'extras/notebook2.jpg']
for src in full:
    img = Image.open(ROOT / src).convert('RGB')
    out = resize(img, 2400)
    name = Path(src).stem + '.webp'
    out.save(OUT / name, 'WEBP', quality=84, method=4)
    meta.setdefault('size', {})[Path(src).stem] = [img.width, img.height]
    print('full', name, out.size)

# 地圖圖示：已經是透明 PNG，縮小成 WebP
icons = OUT / 'icons'
icons.mkdir(exist_ok=True)
for p in sorted((ROOT / 'map' / 'icons').glob('*.png')):
    img = resize(Image.open(p), 360)
    img.save(icons / (p.stem + '.webp'), 'WEBP', quality=90, method=4)

# 沖洗照片：畫的（assets/photos/站名-1.jpg）和真的（assets/photos/ref/站名-1.jpg），都裁成 4:5 直式
def portrait(img, size=(600, 750)):
    w, h = img.size
    tw = min(w, round(h * 4 / 5)); th = min(h, round(tw * 5 / 4))
    img = img.crop(((w - tw) // 2, (h - th) // 2, (w - tw) // 2 + tw, (h - th) // 2 + th))
    img.thumbnail(size)
    return img
for sub, dest in (('photos', 'photos'), ('photos/ref', 'photos-real')):
    (OUT / dest).mkdir(exist_ok=True)
    for p in sorted((ROOT / sub).glob('*.jpg')) if (ROOT / sub).exists() else []:
        portrait(Image.open(p).convert('RGB')).save(OUT / dest / (p.stem + '.webp'), 'WEBP', quality=84, method=4)
        print(dest, p.stem)

# 計畫卡用的小圖：把留白和透明的部分裁掉
for src, box, name in (('c14-seine-night.webp', (1040, 0, 2400, 1340), 'plan-seine.webp'),
                       ('c12-fete-musique.webp', (1040, 0, 2400, 1340), 'plan-fete.webp'),
                       ('a7-roses.webp', (1400, 160, 2120, 1020), 'plan-roses.webp')):
    img = Image.open(OUT / src)
    if img.mode == 'RGBA':   # 透明的地方鋪上紙色
        bg = Image.new('RGBA', img.size, (239, 228, 208, 255)); bg.alpha_composite(img); img = bg
    resize(img.crop(box).convert('RGB'), 900).save(OUT / name, 'WEBP', quality=84, method=4)

(OUT / 'meta.json').write_text(json.dumps(meta, indent=1), encoding='utf-8')
print(json.dumps(meta.get('phone')))
