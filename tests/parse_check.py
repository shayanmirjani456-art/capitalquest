import re, subprocess, tempfile, os, sys

import sys, os
f = sys.argv[1] if len(sys.argv) > 1 else os.environ.get('CQF', 'index.html')
s = open(f, encoding='utf-8').read()
scripts = re.findall(r'<script([^>]*)>(.*?)</script>', s, re.S)
inline = [(a, b) for a, b in scripts if 'src=' not in a]
print('inline scripts:', len(inline))
bad = 0
for i, (attrs, body) in enumerate(inline):
    if not body.strip():
        continue
    with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8') as t:
        t.write(body)
        p = t.name
    r = subprocess.run(['node', '--check', p], capture_output=True, text=True)
    if r.returncode != 0:
        bad += 1
        print('SYNTAX FAIL block', i, attrs[:60])
        print(r.stderr[:400])
    os.unlink(p)
print('syntax failures:', bad)

# CSS parse
try:
    import tinycss2
    styles = re.findall(r'<style([^>]*)>(.*?)</style>', s, re.S)
    errs = 0
    for i, (a, body) in enumerate(styles):
        rules = tinycss2.parse_stylesheet(body, skip_comments=True, skip_whitespace=True)
        for r in rules:
            if r.type == 'error':
                errs += 1
                print('CSS ERROR block', i, r.message, 'line', r.source_line)
    print('style blocks:', len(styles), 'css errors:', errs)
except ImportError:
    print('tinycss2 not available')

# stray svg checks
a = s.index('<svg class="cqboot-earth"'); b = s.index('</svg>', a)
blk = s[a:b]
print('earth svg g balance:', blk.count('<g '), blk.count('</g>'))
print('earth svg circles:', blk.count('<circle'))
