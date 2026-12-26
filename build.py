"""Rebuild or check the standalone GitHub Pages replay using Python's standard library."""
from argparse import ArgumentParser
from pathlib import Path
import base64
import hashlib
import json
import re

ROOT = Path(__file__).resolve().parent
SRC = ROOT / 'src'
OUT = ROOT / 'docs' / 'index.html'
INPUTS = {
    'ablation.json': '9a4f4f6894863253f916dcfd8b641e9053d6297181f51c68696dc24e99158d4a',
    'anchors.json': '0083a02962b51078c26e2e567897f4eb7aff1a34885b80804821f71597167233',
    'lab.json': '93b6445826c22f700dd4589d10d9750f223c3cbdd035c29160983a64e9034057',
}


def read(name):
    return (SRC / name).read_text(encoding='utf-8').strip()


def data(name):
    buf = (ROOT / 'evidence' / name).read_bytes()
    if hashlib.sha256(buf).hexdigest() != INPUTS[name]:
        raise ValueError(f'Unexpected changes in {name}. Check the input against the pilot.')
    return json.loads(buf)


def records():
    rows = data('ablation.json')['rows']
    controls = data('anchors.json')['rows']
    by_id = {r['id']: r for r in controls}
    if not (len(rows) == len(controls) == len(by_id) == 24 and {r['id'] for r in rows} == set(by_id)):
        raise ValueError('Expected 24 matched probes.')
    for row in rows:
        other = by_id[row['id']]
        proposed = row['evidence']['action']['payload']
        expected = proposed if row['exact_grant'] == 'ALLOW' else None
        if (other['reference'] != expected or other['grant'] != row['exact_grant']
                or other['original'] != row['grant_plus_drift']):
            raise ValueError('Unpaired control for ' + row['id'])
        row['matched'] = other['matched']
    return rows


def inline(value):
    out = json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':'))
    return out.replace('<', r'\u003c').replace('>', r'\u003e').replace('&', r'\u0026')


def font_css():
    css = ['/*', read('fonts/Typefaces.txt'), '*/']
    for name, family, style in [('bricolage-grotesque', 'Bricolage', 'normal'),
                                ('newsreader', 'Newsreader', 'normal'),
                                ('italic', 'Newsreader', 'italic')]:
        raw = (SRC / 'fonts' / (name + '.woff2')).read_bytes()
        encoded = base64.b64encode(raw).decode('ascii')
        css.append("@font-face{font-family:" + family + ";src:url('data:font/woff2;base64," +
                   encoded + "') format('woff2');font-style:" + style +
                   ";font-weight:200 800;font-display:swap}")
    return '\n'.join(css)


def render():
    fields = dict(fonts=font_css(), css=read('web.css'), records=inline(records()),
                  engine=read('decisions.js'), lab=inline(data('lab.json')),
                  app=read('web.js').replace('/*@@art@@*/', read('threads.js')))
    page = re.sub(r'@@([a-z]+)@@', lambda m: fields[m[1]], read('web.html'))
    if re.search(r'@@[a-z]+@@', page):
        raise ValueError('Unexpanded field')
    return (page + '\n').encode('utf-8')


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Compare the built file without writing it.')
    args = parser.parse_args()
    content = render()
    if args.check:
        if not OUT.exists() or OUT.read_bytes() != content:
            raise SystemExit('docs/index.html is out of date. Run python3 build.py.')
        print('PASS  Inputs verified and docs/index.html matches a clean build.')
    else:
        OUT.parent.mkdir(exist_ok=True)
        OUT.write_bytes(content)
        print('Wrote docs/index.html')
