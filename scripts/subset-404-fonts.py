# /// script
# dependencies = ["fonttools==4.69.1", "brotli==1.2.1"]
# ///
"""仅在 404 文案或源字体变更时运行。静态站与 Nuxt 使用同一份 HTML。"""
from base64 import b64encode
from html import unescape
from io import BytesIO
from pathlib import Path
import re

from fontTools import subset
from fontTools.ttLib import TTFont


page = Path(__file__).resolve().parents[1] / 'public/not-found.html'
html = page.read_text(encoding='utf-8')
body = html.split('<body>')[1].split('</body>')[0]


def embed(family, source, text):
    font = TTFont(page.parent / 'fonts' / source, recalcTimestamp=False)
    # 保留数字 0 的宽度，正文的 max-width 使用 ch 单位。
    chars = set('0 ' + ' '.join(unescape(re.sub('<[^>]+>', '', text)).split()))
    missing = chars - set(map(chr, font.getBestCmap()))
    if missing:
        raise ValueError(f'{family} 缺失字形 {missing}')
    subsetter = subset.Subsetter()
    subsetter.populate(text=''.join(sorted(chars)))
    subsetter.subset(font)
    font.flavor = 'woff2'
    data = BytesIO()
    font.save(data)
    encoded = b64encode(data.getvalue()).decode('ascii')
    pattern = rf"(font-family: '{family}';\s+src: )[^\n]+"
    result, count = re.subn(pattern, rf"\g<1>url('data:font/woff2;base64,{encoded}') format('woff2');", html)
    if count != 1:
        raise ValueError(f'请检查 {family} 的 @font-face 声明')
    return result


heading = re.search(r'<h1\b[^>]*>(.*?)</h1>', body, re.S).group(1)
html = embed('LVYV 404 Bodoni', 'bodoni-moda-latin-variable.woff2', '404 ' + heading)
html = embed('LVYV 404 Sans', 'dm-sans-regular.ttf', body)
page.write_text(html, encoding='utf-8')
