"""備案：把簡報每一頁截圖，做成 PDF 和 PPT（沒有動畫，一頁一張圖；PPT 的備忘稿是那一頁的講稿）。

用法：python -X utf8 tools/make_pdf.py
輸出：Paris-for-Two.pdf、Paris-for-Two.pptx（都在 mvp/ 資料夾）
景點頁的拍立得會直接攤開（網址 #N 加 p）。
"""
import json
import re
import subprocess
import tempfile
from pathlib import Path

from PIL import Image
from pptx import Presentation
from pptx.util import Emu

MVP = Path(__file__).resolve().parents[1]
CHROME = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
SCALE = 2  # 截圖解析度倍數，2 = 3200x1800，投影和列印才清楚
tmp = Path(tempfile.mkdtemp())


def dump(html_uri, budget=3000):
    return subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files',
                           f'--user-data-dir={tmp / "prof"}', f'--virtual-time-budget={budget}',
                           '--dump-dom', html_uri],
                          check=True, capture_output=True, text=True, encoding='utf-8').stdout


# 1. 要印哪些頁：index.html 自己寫在 #stage 的 data-pdf
dom = dump((MVP / 'index.html').as_uri())
steps = [int(x) for x in re.search(r'data-pdf="([^"]*)"', dom).group(1).split(',')]

# 2. 每頁的標題和講稿：開一份臨時副本，把 STEPS 寫進頁面再讀出來
src = (MVP / 'index.html').read_text(encoding='utf-8')
probe = src.replace('<head>', f'<head><base href="{MVP.as_uri()}/">', 1).replace(
    '</body>', '<script>document.body.insertAdjacentHTML("beforeend",'
               '"<pre id=notesdump>"+encodeURIComponent(JSON.stringify('
               'STEPS.map(s=>({t:titleOf(s).replace(/<br>/g," "),say:s.say||"",extra:s.extra||0}))))+"</pre>")</script></body>', 1)
(tmp / 'probe.html').write_text(probe, encoding='utf-8')
from urllib.parse import unquote
notes = json.loads(unquote(re.search(r'<pre id="notesdump">([^<]*)</pre>', dump((tmp / 'probe.html').as_uri())).group(1)))

# 順序：方向鍵會播到的頁照順序 → 「老師問到才點」的頁（下次再來、其他玫瑰）→ 最後是資料來源
main = [i for i in steps if not notes[i]['extra']]
extra = [i for i in steps if notes[i]['extra']]
steps = main[:-1] + extra + main[-1:]
print('pages:', len(steps), '(extra', len(extra), ')')

# 3. 截圖
pages = []
for n, i in enumerate(steps, 1):
    png = tmp / f'{i:02d}.png'
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
                    f'--user-data-dir={tmp / "prof"}', '--window-size=1600,900',
                    f'--force-device-scale-factor={SCALE}', '--virtual-time-budget=6000',
                    f'--screenshot={png}', (MVP / 'index.html').as_uri() + f'#{i}p'],
                   check=True, capture_output=True)
    pages.append(Image.open(png).convert('RGB'))
    print(f'{n}/{len(steps)}', notes[i]['t'])

# 4. PDF
out = MVP / 'Paris-for-Two.pdf'
pages[0].save(out, 'PDF', save_all=True, append_images=pages[1:], resolution=200, quality=82)
print('saved', out, round(out.stat().st_size / 1e6, 1), 'MB')

# 5. PPT：16:9，每頁一張滿版圖，備忘稿放講稿
prs = Presentation()
prs.slide_width, prs.slide_height = Emu(12192000), Emu(6858000)
blank = prs.slide_layouts[6]
for img, i in zip(pages, steps):
    jpg = tmp / f'{i:02d}.jpg'
    img.resize((2400, 1350), Image.LANCZOS).save(jpg, quality=86)
    slide = prs.slides.add_slide(blank)
    slide.shapes.add_picture(str(jpg), 0, 0, prs.slide_width, prs.slide_height)
    note = notes[i]
    slide.notes_slide.notes_text_frame.text = note['t'] + ('\n\n' + note['say'] if note['say'] else '')
out = MVP / 'Paris-for-Two.pptx'
prs.save(out)
print('saved', out, round(out.stat().st_size / 1e6, 1), 'MB')
