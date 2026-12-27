#!/usr/bin/env python3
"""Maakt van het spel één los bestand (uit/index.html), voor plekken die maar één bestand aankunnen.
Het spel zelf heeft dit niet nodig. Gebruik: python3 tools/bundel.py"""
import re, os
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
s = open('index.html').read()
s = re.sub(r'<link rel="stylesheet" href="(src/[^"]+)">', lambda m: '<style>\n' + open(m[1]).read() + '</style>', s)
lijst = re.findall(r"'([^']+\.js)'", open('src/laad.js').read().split('const lijst')[1].split('];')[0])
js = '\n'.join(f'<script>\n{open(os.path.normpath("src/" + f)).read().replace("</script", "<\\\\/script")}\n</script>' for f in lijst)
assert '<script src="src/laad.js"></script>' in s
s = s.replace('<script src="src/laad.js"></script>', lambda m: js) if False else s.replace('<script src="src/laad.js"></script>', '\x00').replace('\x00', js)
os.makedirs('uit', exist_ok=True); open('uit/index.html', 'w').write(s); print('uit/index.html', len(s) // 1024, 'KB')
