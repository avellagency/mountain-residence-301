# Sastavlja stranice: _src/pages/*.html + _src/partials.html -> koren projekta
import re, pathlib, time
src = pathlib.Path(__file__).parent
root = src.parent
parts = src.joinpath('partials.html').read_text(encoding='utf-8')
def part(name):
    return re.search(rf'<!--{name}-->\n(.*?)<!--/{name}-->', parts, re.S).group(1)
for p in src.glob('pages/*.html'):
    page = p.stem
    html = p.read_text(encoding='utf-8')
    nav = part('NAV').replace(f'data-p="{page}"', f'data-p="{page}" aria-current="page"')
    html = html.replace('<!--@HEAD-->', part('HEAD')).replace('<!--@NAV-->', nav).replace('<!--@FOOT-->', part('FOOT'))
    html = html.replace('{{V}}', str(int(time.time())))
    root.joinpath(p.name).write_text(html, encoding='utf-8')
    print('ok', p.name)
