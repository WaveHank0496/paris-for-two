"""把簡報每一頁截圖，合成一份可以列印的 PDF。

用法：python mvp/tools/make_pdf.py
輸出：mvp/Paris-for-Two.pdf（每頁 16:9，橫向）
"""
import re
import subprocess
import tempfile
from pathlib import Path

from PIL import Image

MVP = Path(__file__).resolve().parents[1]
CHROME = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
SCALE = 2  # 截圖解析度倍數，2 = 3200x1800，列印才清楚

# 頁面由 index.html 自己排，開一次無頭 Chrome 讀 #stage 上的 data-pdf（要印的頁碼）
dom = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files',
                      '--virtual-time-budget=3000', '--dump-dom', (MVP / 'index.html').as_uri()],
                     check=True, capture_output=True, text=True, encoding='utf-8').stdout
steps = [int(x) for x in re.search(r'data-pdf="([^"]*)"', dom).group(1).split(',')]
print('pages:', len(steps))

tmp = Path(tempfile.mkdtemp())
pages = []
for i in steps:
    png = tmp / f'{i:02d}.png'
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars',
                    f'--user-data-dir={tmp / "prof"}', '--window-size=1600,900',
                    f'--force-device-scale-factor={SCALE}', '--virtual-time-budget=3000',
                    f'--screenshot={png}', (MVP / 'index.html').as_uri() + f'#{i}'],
                   check=True, capture_output=True)
    pages.append(Image.open(png).convert('RGB'))
    print('page', i)

out = MVP / 'Paris-for-Two.pdf'
pages[0].save(out, 'PDF', save_all=True, append_images=pages[1:], resolution=200, quality=82)
print('saved', out, round(out.stat().st_size / 1e6, 1), 'MB')
