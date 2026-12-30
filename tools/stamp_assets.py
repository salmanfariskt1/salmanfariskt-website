#!/usr/bin/env python3
"""Adds ?v=<content hash> to every CSS and JS link in the site's HTML pages.

Run it from the repo root after changing any .css or .js file:  python3 tools/stamp_assets.py
A browser that saved an older copy then fetches the new file, because the address has changed.
"""
import glob, hashlib, re

ASSETS = sorted(glob.glob('*.css') + glob.glob('*.js'))
PAGES = glob.glob('*.html') + glob.glob('work/*.html')
ver = {a: hashlib.sha1(open(a, 'rb').read()).hexdigest()[:8] for a in ASSETS}
for page in PAGES:
    html = open(page, encoding='utf-8').read()
    new = html
    for a, h in ver.items():
        new = re.sub(r'((?:href|src)="(?:\.\./)?)' + re.escape(a) + r'(\?v=[0-9a-f]+)?"', lambda m: f'{m.group(1)}{a}?v={h}"', new)
    if new != html:
        open(page, 'w', encoding='utf-8').write(new)
        print('stamped', page)
