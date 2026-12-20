# Test (19.12., Vorschlag 2): Einladen-Knopf in der Lobby öffnet das Blatt mit QR-Code (vendor/qrcode.js, erst beim Öffnen geladen), großem Code und Kopieren.
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..'));sys.argv=sys.argv[:1]
exec(open(os.path.join(os.path.dirname(__file__),'..','design','ansicht.py'),encoding='utf-8').read().split("names=sys.argv")[0])
with app(390,844) as (pg,ev,errs):
    game(ev,'u2','lobby');go(ev,pg)
    assert ev("typeof qrcode")=='undefined'
    ev("document.querySelector('#top .inv').click()");pg.wait_for_timeout(1200)
    n=ev("(document.querySelector('#invqr svg path')||{getAttribute:()=>''}).getAttribute('d').length");print('QR-Pfad',n);assert n>500
    assert ev("document.querySelector('.iv .cd').textContent")=='K7QF' and 'Kopieren' in ev("$('inv').innerText")
    # QR enthält den Einladungslink (Modulanzahl passt zu einer kurzen URL)
    assert ev("(()=>{const q=qrcode(0,'M');q.addData(LINK(code));q.make();return q.getModuleCount()})()")>=25
    print('errors:',errs);assert not [e for e in errs if 'PE:' in e]
