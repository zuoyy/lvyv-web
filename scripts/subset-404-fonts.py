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


def embed(family, source, text, weight=None):
    font = TTFont(source, recalcTimestamp=False)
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
    weight_rule = rf'font-weight: {weight};\s+' if weight else ''
    pattern = rf"(font-family: '{family}';\s+{weight_rule}src: )[^\n]+"
    result, count = re.subn(pattern, rf"\g<1>url('data:font/woff2;base64,{encoded}') format('woff2');", html)
    if count != 1:
        raise ValueError(f'请检查 {family} 的 @font-face 声明')
    return result


heading = re.search(r'<h1\b[^>]*>(.*?)</h1>', body, re.S).group(1)
fonts = page.parent / 'fonts'
fontsource = page.parents[1] / 'node_modules/@fontsource'
header, main = body.split('<main>')
html = embed('LVYV 404 Bodoni', fonts / 'bodoni-moda-latin-variable.woff2', '404 ' + heading)
html = embed('LVYV 404 Sans', fonts / 'dm-sans-regular.ttf', main)
for weight in (400, 500):
    html = embed('LVYV 404 Inter Tight', fontsource / f'inter-tight/files/inter-tight-latin-{weight}-normal.woff2', header, weight)
links = re.search(r'<nav class="drawer-links"[^>]*>(.*?)</nav>', header, re.S).group(1)
html = embed('LVYV 404 Playfair', fontsource / 'playfair-display/files/playfair-display-latin-700-normal.woff2', links, 700)
page.write_text(html, encoding='utf-8')
