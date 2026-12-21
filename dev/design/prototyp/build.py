"""Baut dev/design/prototyp/index.html aus vorlage.html: setzt die App-Icons (SV aus dem App-Code, js/*.js) und karten.json ein.
Aufruf: python3 dev/design/prototyp/build.py"""
import os, re, json, subprocess
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(os.path.dirname(D)))
sv = subprocess.check_output(['node', '-e', "const s=require('fs').readFileSync(process.argv[1],'utf8');const m=s.match(/const SV=(\\{[\\s\\S]*?\\});\\n/);process.stdout.write(JSON.stringify(eval('('+m[1]+')')))", '/dev/stdin'], input=subprocess.check_output(['python3', os.path.join(ROOT, 'dev', 'umbau', 'quelle.py'), 'js'])).decode()
t = open(os.path.join(D, 'vorlage.html')).read().replace('__SV__', sv).replace('__KARTEN__', open(os.path.join(D, 'karten.json')).read()).replace('__R2__', open(os.path.join(D, 'runde2.js')).read()).replace('</style>', open(os.path.join(D, 'runde2.css')).read() + '</style>', 1)
open(os.path.join(D, 'index.html'), 'w').write(t); print('ok', len(t))
