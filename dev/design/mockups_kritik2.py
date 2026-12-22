# Mockups zur Impeccable-Kritik vom 22.12. (31/40): fünf Vorschläge als Vorher/Nachher aus der echten App.
# Nachher = echte App mit per JS/CSS eingesetzter Änderung (nichts davon ist im Code umgesetzt).
# Aufruf: MAP=1 DSF=2 python3 dev/design/mockups_kritik2.py   → dev/out/kritik2_<n>.png
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import ansicht as A
from harness import app,OUT
from PIL import Image,ImageDraw,ImageFont

# 1 Lobby-Aufgaben: Terminal-Werte eingeklappt
M1="""(()=>{const k=[...document.querySelectorAll('#lob .mzkv')].find(x=>x.textContent.includes('Hackdauer'));
 k.innerHTML='<div><span>Zone 135 m · 4:30 · 3 Versuche</span><button class=mzc>Werte ›</button></div>'})()"""
# 2 Kopfgeld: Informant als Aufgabenzeile wie Safehouse/Terminal (Schalter in der Zeile, Werte als Satz)
M2="""(()=>{const b=document.querySelector('#lob .bd')||document.getElementById('lob');const k=b.querySelector('.mzk');const hd=k.previousElementSibling;const ic=hd.querySelector('span').outerHTML;
 hd.remove();k.outerHTML='<div class=mztc><div class=mzt>'+ic.replace(/class="[^"]*"/,'class=q')+'<b>Informant</b><button class="sw on" role=switch></button><small class=rw>Belohnung: Abhören oder Störsender. Erscheint zwischen 20 und 80 % der Spielzeit.</small></div><div class=mzkv><div><span>Pro Runde</span><button class=mzc>1</button></div></div></div>'})()"""
# 3 Kleine Schrift: alles unter 12 px auf 12 px
M3="""(()=>{document.querySelectorAll('body *').forEach(e=>{if(e.closest('svg'))return;const f=parseFloat(getComputedStyle(e).fontSize);if(f&&f<12)e.style.fontSize='12px'})})()"""
# 4 Statistik: Symbole nach Art einfärben (Farben der Ereignisse: Fang rot, Knapp orange, Duell gelb, Bewegung blau)
M4="""(()=>{const C={'Schnellste Agentur':'#e5484d','Jäger':'#e5484d','Kopf-an-Kopf':'#f0c24b','Vor der Nase weggeschnappt':'#f0c24b','Haaresbreite':'#ff8a1f','Grenzgänger':'#ff8a1f',
 'Marathon':'#4fb3f0','Sprinter':'#4fb3f0','Statue':'#4fb3f0'};document.querySelectorAll('#rvs .aw').forEach(a=>{const c=C[(a.querySelector('b')||{}).textContent];const e=a.querySelector('.e');if(c&&e){e.style.background=c;e.style.color='#fff'}})})()"""
# 5 Briefing: Missionsziele als eine Zeile mit Symbolen, Text erst beim Antippen
M5="""(()=>{const u=document.querySelector('#bfd ul');const q=[...u.querySelectorAll('.q')].map(x=>{x.style.cssText='display:inline-grid;place-items:center;width:30px;height:30px;border-radius:8px;background:var(--task);color:#fff';return x.outerHTML}).join('');const n=u.children.length;
 u.outerHTML='<div style="display:flex;align-items:center;gap:6px;margin-top:6px">'+q+'<span style="flex:1"></span><button class=mzc>'+n+' Ziele anzeigen ›</button></div>';
 const ft=document.querySelector('#bfd .ft');if(ft)ft.remove()})()"""
P=[('1','lobbyaufgaben',M1,'Lobby-Aufgaben: Terminal-Werte eingeklappt','Eine Zeile mit den drei wichtigsten Werten, „Werte ›“ öffnet die volle Liste.',(0,200,780,1688)),
   ('2','kopfgeldaufgaben',M2,'Kopfgeld: Informant als Aufgabenzeile','Gleich aufgebaut wie Safehouse und Terminal: Symbol, Name, Schalter, Belohnung; darunter die Anzahl.',((0,880,780,1688),(0,1150,780,1688))),
   ('3a','hider',M3,'Kleine Schrift: 10–11 px → 12 px (Spiel)','Kachel-Beschriftungen, Zeit unter der Zone, Unterzeile im Dock.',None),
   ('4','replayehrungen',M4,'Replay-Statistik: Symbole nach Art','Jagd rot, Knapp orange, Duell gelb, Bewegung blau (Farben wie bei den Ereignissen).',(0,250,780,1688)),
   ('5','briefing',M5,'Briefing: Missionsziele eingeklappt','Lage und Auftrag bleiben, Ziele als Symbolzeile, Text beim Antippen. Schlusssatz entfällt.',(0,150,780,1600))]
F=lambda s,b=1:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%('-Bold' if b else ''),s)
def run(n,v,js,crop):
    out=[]
    for k,mod in (('vor',''),('nach',js)):
        with app(390,844) as (pg,ev,errs):
            pg.wait_for_timeout(600);A.V[v](ev,pg)
            if mod:ev(mod);pg.wait_for_timeout(300)
            p=os.path.join(OUT,'kritik2_%s_%s.png'%(n,k));pg.screenshot(path=p);out.append(p)
            print(n,k,'errors:',errs)
    return out
def sheet(n,t,s,ims,crop):
    im=[Image.open(p).convert('RGB') for p in ims]
    if crop=='hud':im=[x.crop((0,0,780,240)) for x in im]
    elif crop and isinstance(crop[0],tuple):im=[x.crop(c) for x,c in zip(im,crop)]
    elif crop:im=[x.crop(crop) for x in im]
    if n=='3a':
        a=[Image.open(p).convert('RGB') for p in ims];im=[]
        for x in a:
            c=Image.new('RGB',(780,500),'#0e1012');c.paste(x.crop((0,0,780,240)),(0,0));c.paste(x.crop((0,1440,780,1688)),(0,252));im.append(c)
    w=sum(x.width for x in im)+90;h=max(x.height for x in im)+200
    o=Image.new('RGB',(w,h),'#0e1012');d=ImageDraw.Draw(o)
    d.text((30,22),n[0]+'  '+t,fill='#e4e2dd',font=F(34));d.text((30,74),s,fill='#9ca1a8',font=F(24,0))
    x=30
    for lab,i in zip(('Heute','Vorschlag'),im):
        d.text((x,124),lab,fill='#e5484d' if lab=='Vorschlag' else '#9ca1a8',font=F(26));o.paste(i,(x,170));x+=i.width+30
    p=os.path.join(OUT,'kritik2_%s.png'%n);o.save(p);print(p)
if __name__=='__main__':
    want=sys.argv[1:]
    for n,v,js,t,s,crop in P:
        if want and n not in want:continue
        sheet(n,t,s,run(n,v,js,crop),crop)
