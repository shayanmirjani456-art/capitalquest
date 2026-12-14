#!/usr/bin/env python3
"""Split the single-file build (index.html) into a multi-file build under app/.

Every inline <style> and <script> is written to its own file and replaced by a
<link>/<script src> at exactly the same position in the document, so execution
order, cascade order and DOM timing are identical to the single file.

    python3 tools/split.py            # regenerate app/ from index.html
"""

import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'index.html')
OUT = os.path.join(ROOT, 'app')

STYLE_NAMES = [
    'leaflet', 'design-system', 'world-game', 'neo-atlas',
    'word-forge', 'boot-deck', 'first-stop',
]

SCRIPT_NAMES = {
    'cq-language-preboot': 'language-preboot',
    'cq-boot-driver': 'boot-driver',
    'capitalquest-earth-texture': 'earth-texture',
    'capitalquest-earth-cover': 'earth-cover',
    'capitalquest-world-game': 'world-game',
    'cq-neo-atlas-behaviour': 'neo-atlas-behaviour',
    'cq-cold-boot-deck': 'cold-boot-deck',
}


def slug(text):
    text = re.sub(r'[^a-z0-9]+', '-', text.lower()).strip('-')
    return text[:28].strip('-')


def name_from_body(body, fallback, hint=None):
    m = re.match(r'\s*/\*(.*?)\*/', body, re.S)
    if m:
        words = re.sub(r'[^A-Za-z0-9 ]+', ' ', m.group(1)).split()
        if len(words) >= 2:
            guess = slug(' '.join(words[:4]))
            if guess:
                return guess
    return hint or fallback


def main():
    html = open(SRC, encoding='utf-8').read()
    os.makedirs(os.path.join(OUT, 'css'), exist_ok=True)
    os.makedirs(os.path.join(OUT, 'js'), exist_ok=True)

    written = {'css': [], 'js': []}

    def style_sub(match, counter=[0]):
        attrs, body = match.group(1), match.group(2)
        i = counter[0]
        counter[0] += 1
        base = STYLE_NAMES[i] if i < len(STYLE_NAMES) else name_from_body(body, 'part-%02d' % (i + 1))
        name = '%02d-%s.css' % (i + 1, base)
        header = '/* %s — extracted from the single-file build by tools/split.py */\n' % name
        with open(os.path.join(OUT, 'css', name), 'w', encoding='utf-8') as f:
            f.write(header + body.strip() + '\n')
        written['css'].append(name)
        return '<link rel="stylesheet" href="css/%s">' % name

    def script_sub(match, counter=[0]):
        attrs, body = match.group(1), match.group(2)
        i = counter[0]
        counter[0] += 1
        idm = re.search(r'id="([^"]+)"', attrs)
        hint = SCRIPT_NAMES.get(idm.group(1)) if idm else None
        if hint is None and 'window.CAPITALS_DATA' in body:
            hint = 'capitals-data'
        base = hint or name_from_body(body, 'part-%02d' % (i + 1))
        name = '%02d-%s.js' % (i + 1, base)
        keep = (' id="%s"' % idm.group(1)) if idm else ''
        header = '/* %s — extracted from the single-file build by tools/split.py */\n' % name
        with open(os.path.join(OUT, 'js', name), 'w', encoding='utf-8') as f:
            f.write(header + body.strip() + '\n')
        written['js'].append(name)
        return '<script%s src="js/%s"></script>' % (keep, name)

    def dispatch(match):
        if match.group(0).lstrip().lower().startswith('<style'):
            return style_sub(match)
        return script_sub(match)

    out = re.sub(r'<style([^>]*)>(.*?)</style>|<script([^>]*)>(.*?)</script>',
                 lambda m: style_sub(re.match(r'<style([^>]*)>(.*?)</style>', m.group(0), re.S))
                 if m.group(0).lstrip().lower().startswith('<style')
                 else script_sub(re.match(r'<script([^>]*)>(.*?)</script>', m.group(0), re.S)),
                 html, flags=re.S)

    open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(out)

    print('styles:', len(written['css']))
    for n in written['css']:
        print('  css/' + n)
    print('scripts:', len(written['js']))
    for n in written['js']:
        print('  js/' + n)
    print('app/index.html', os.path.getsize(os.path.join(OUT, 'index.html')), 'bytes')


if __name__ == '__main__':
    main()
