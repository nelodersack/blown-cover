"""Prüft den Prototyp auf Einheitlichkeit: zählt Schrift-Kombinationen, Radien und Knopfhöhen über alle Bildschirme.
Aufruf: python3 dev/design/prototyp/pruefung.py (nach build.py)"""
import json,collections
from playwright.sync_api import sync_playwright
import os
D=os.path.dirname(os.path.abspath(__file__))
JS="""()=>{const o=[];for(const e of document.querySelectorAll('#ph *')){const r=e.getBoundingClientRect();if(!r.width||!r.height)continue;const s=getComputedStyle(e);if(s.visibility==='hidden'||s.opacity==='0')continue;
 const txt=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
 o.push({t:e.tagName,c:(e.className&&e.className.baseVal===undefined?e.className:'')+'',txt,f:s.fontFamily.split(',')[0],fs:s.fontSize,fw:s.fontWeight,br:s.borderTopLeftRadius,h:Math.round(r.height),w:Math.round(r.width),bg:s.backgroundColor})}return o}"""
steps=["go('hider')","openSheet('log')","go('hunter')","openSheet('catch')","go('bhunter')","go('lhost')","openSheet('all')","openSheet('bal')","openSheet('ping')","S.po='l';openSheet('players')","go('lgast')","openSheet('rules')","go('start')","go('invite')","go('endx')","go('endb')","go('replay')","openSheet('rvaw')","brief('x')","alarm()","fzScr()","go('lhost');startFlow(true)","go('hider');openSheet('task','dd')","openSheet('tlist')","openSheet('bon','sat')","openSheet('mode')"]
F=collections.Counter();R=collections.Counter();B=collections.Counter()
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_context(viewport={'width':390,'height':844}).new_page()
    pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort())
    pg.goto('file://'+D+'/index.html');pg.wait_for_timeout(500)
    for s in steps:
        pg.evaluate(s);pg.wait_for_timeout(250)
        for e in pg.evaluate(JS):
            if e['txt']:F[(e['f'],e['fs'],e['fw'])]+=1
            if e['br']!='0px':R[e['br']]+=1
            if e['t']=='BUTTON':B[(e['h'],e['br'])]+=1
print('SCHRIFTEN',len(F));[print(' ',k,v) for k,v in sorted(F.items(),key=lambda x:(x[0][0],float(x[0][1][:-2])))]
print('RADIEN',len(R));[print(' ',k,v) for k,v in sorted(R.items(),key=lambda x:float(x[0].split('px')[0]) if 'px' in x[0] else 999)]
print('KNOEPFE h/radius',len(B));[print(' ',k,v) for k,v in sorted(B.items())]
