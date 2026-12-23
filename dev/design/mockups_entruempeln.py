# Operation „Entrümpeln“ (Manuel 23.12.): Vorschläge als Vorher/Nachher aus der echten App (nichts davon ist im Code umgesetzt).
# Leitfrage je Bildschirm: Was braucht der Spieler in diesem Moment? Der Rest wird kleiner, wandert ins „?“ bzw. ein Blatt oder fällt weg.
# Aufruf: MAP=1 DSF=2 python3 dev/design/mockups_entruempeln.py [nr …]   → dev/out/entr_<nr>.png
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import ansicht as A
from harness import app,OUT
from PIL import Image,ImageDraw,ImageFont

J={
 # 1 Kopfleiste: Symbole statt Wörter (Uhr, Zone, Ping), Werte bleiben gleich groß
 'hud':"""(()=>{const u=k=>'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns=\\'http://www.w3.org/2000/svg\\' viewBox=\\'0 0 24 24\\' fill=\\'none\\' stroke=\\'black\\' stroke-width=\\'2.2\\' stroke-linecap=\\'round\\' stroke-linejoin=\\'round\\'>'+SV[k]+'</svg>')+'")';
   const st=document.createElement('style');st.textContent=[['r','clock'],['z','zone'],['p','ping']].map(([d,k])=>`#top .c[data-k=${d}] small{font-size:0!important;display:block;width:15px;height:15px;background:currentColor;-webkit-mask:${u(k)} center/contain no-repeat;mask:${u(k)} center/contain no-repeat;opacity:.8}`).join('');document.head.appendChild(st)})()""",
 # 2 Kompass nur, wenn die Karte gedreht ist (wie bei Kartenapps)
 'kompass':"""(()=>{const n=document.getElementById('nb');if(n)n.style.display='none'})()""",
 # 3 Karte ruhiger: keine Straßennummern, Nebenstraßen ohne Namen, kein Stadtname mitten in der Zone
 'karte':"""(()=>{const m=vt.getMaplibreMap();m.getStyle().layers.forEach(l=>{if(l.type==='symbol'&&/shield|highway-name-path|highway-name-minor|label_city|airport/.test(l.id))m.setLayoutProperty(l.id,'visibility','none')})})()""",
 # 4 Aufgabenliste: Zeile = Symbol, Name, Entfernung; Belohnung steht im Aufgaben-Blatt
 'liste':"""(()=>{document.querySelectorAll('.blatt .grow small').forEach(s=>{if(/^Belohnung/.test(s.textContent))s.remove()})})()""",
 # 5 Terminal-Blatt: nur was jetzt zählt (Versuch, Zeitfenster, Belohnung); Erklärung und feste Werte im „?“
 'terminal':"""(()=>{const b=[...document.querySelectorAll('.blatt')].pop();const d=b.querySelector('.gdx>div>small');d&&d.nextElementSibling&&d.nextElementSibling.tagName==='BR'&&d.nextElementSibling.remove();d&&d.remove();
   b.querySelectorAll('.gkv>div').forEach(r=>{if(/^(Dauer|Zone)$/.test(r.querySelector('span').textContent))r.remove()})})()""",
 # 6 Bonus-Wahl: eine Zeile je Bonus, „Wähle einen Bonus“ fällt weg (die Knöpfe sagen es)
 'bonus':"""(()=>{const b=[...document.querySelectorAll('.blatt')].pop();const p=b.querySelector('.gdx>p');p&&p.remove();const K={'Live-Standort':'Einen Hider 60 s live sehen','Extra-Ping':'Alle Hider sofort einmal orten'};
   b.querySelectorAll('.gopt').forEach(o=>{const t=o.querySelector('b').textContent,s=o.querySelector('small');if(s&&K[t])s.textContent=K[t]})})()""",
 # 7 Festsetzen: ohne Regelsatz (steht in den Spielregeln), nur die Frage und die Gesichter
 'festsetzen':"""(()=>{const b=[...document.querySelectorAll('.blatt')].pop();const p=b.querySelector('p.sub');p&&p.remove()})()""",
 # 8 Lagebericht: ohne Filterleiste, nur der Verlauf
 'lage':"""(()=>{const f=document.querySelector('.blatt .blf');f&&f.remove()})()""",
 # 9 Lobby-Aufgaben: ohne Einleitungssatz, Terminal-Werte eingeklappt
 'lobbyaufgaben':"""(()=>{const k=[...document.querySelectorAll('#lob .mzkv')].find(x=>x.textContent.includes('Hackdauer'));if(k)k.innerHTML='<div><span>Zone 135 m · 4:30 · 3 Versuche</span><button class=mzc>Werte ›</button></div>';
   const bd=document.querySelector('#lob .bd')||document.getElementById('lob');const p=[...bd.querySelectorAll('p,small')].find(x=>/^Wann welche Aufgabe/.test(x.textContent));p&&p.remove()})()""",
 # 10 Briefing: Lage + Auftrag, Ziele als Symbolzeile zum Aufklappen, ohne Schlusssatz
 'briefing':"""(()=>{const u=document.querySelector('#bfd ul');const q=[...u.querySelectorAll('.q')].map(x=>{x.style.cssText='display:inline-grid;place-items:center;width:30px;height:30px;border-radius:8px;background:var(--task);color:#fff';return x.outerHTML}).join('');const n=u.children.length;
   u.outerHTML='<div style="display:flex;align-items:center;gap:6px;margin-top:6px">'+q+'<span style="flex:1"></span><button class=mzc>'+n+' Ziele ›</button></div>';const ft=document.querySelector('#bfd .ft');if(ft)ft.remove()})()""",
}
# (Nr, Ansicht, Änderungen, Titel, Erklärung, Ausschnitt oder None)
P=[('1','hider',['hud'],'Kopfleiste: Symbole statt Wörter','„Restzeit / Zone / Ping“ werden zu Uhr, Ring und Radar. Die Werte bleiben gleich groß.',(0,0,780,170)),
   ('2','hider',['kompass','karte'],'Karte: weniger auf einmal','Kompass nur, wenn die Karte gedreht ist. Keine Straßennummern, Nebenstraßen ohne Namen, kein „Graz“ mitten in der Zone.',None),
   ('3','aufgabenliste',['liste'],'Aufgabenliste: eine Zeile je Aufgabe','Symbol, Name, Entfernung. Die Belohnung steht im Blatt der Aufgabe.',(0,860,780,1688)),
   ('4','terminal',['terminal'],'Terminal-Blatt: nur was jetzt zählt','Versuch, Zeitfenster, Belohnung. Erklärung, Dauer und Zone im „?“.',(0,880,780,1688)),
   ('5','bonusblatt',['bonus'],'Bonus-Wahl: eine Zeile je Bonus','Kurze Beschreibung, „Wähle einen Bonus“ fällt weg.',(0,1020,780,1688)),
   ('6','festsetzenhunter',['festsetzen'],'Festsetzen: nur die Frage','Ohne Regelsatz, der steht in den Spielregeln.',(0,1240,780,1688)),
   ('7','lagebericht',['lage'],'Lagebericht: ohne Filterleiste','Nur der Verlauf. Bei den wenigen Einträgen einer Runde braucht es keine Filter.',(0,220,780,1000)),
   ('8','lobbyaufgaben',['lobbyaufgaben'],'Lobby-Aufgaben: kürzer','Ohne Einleitungssatz, Terminal-Werte eingeklappt.',(0,200,780,1688)),
   ('9','briefing',['briefing'],'Briefing: Ziele eingeklappt','Lage und Auftrag bleiben, Ziele als Symbolzeile, ohne Schlusssatz.',(0,150,780,1600))]
F=lambda s,b=1:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%('-Bold' if b else ''),s)
def run(n,v,mods):
    out=[]
    for k,ms in (('vor',[]),('nach',mods)):
        with app(390,844) as (pg,ev,errs):
            pg.wait_for_timeout(600);A.V[v](ev,pg);pg.wait_for_timeout(1500 if os.environ.get('MAP') else 300)
            for m in ms:ev(J[m])
            pg.wait_for_timeout(900 if 'karte' in ms else 300)
            p=os.path.join(OUT,'entr_%s_%s.png'%(n,k));pg.screenshot(path=p);out.append(p);print(n,k,'errors:',errs)
    return out
def sheet(n,t,s,ims,crop):
    im=[Image.open(p).convert('RGB') for p in ims]
    if crop:im=[x.crop(crop) for x in im]
    w=sum(x.width for x in im)+90;h=max(x.height for x in im)+200
    o=Image.new('RGB',(w,h),'#0e1012');d=ImageDraw.Draw(o)
    d.text((30,22),n+'  '+t,fill='#e4e2dd',font=F(34));d.text((30,74),s,fill='#9ca1a8',font=F(22,0))
    x=30
    for lab,i in zip(('Heute','Vorschlag'),im):
        d.text((x,124),lab,fill='#e5484d' if lab=='Vorschlag' else '#9ca1a8',font=F(26));o.paste(i,(x,170));x+=i.width+30
    p=os.path.join(OUT,'entr_%s.png'%n);o.save(p);print(p)
if __name__=='__main__':
    want=sys.argv[1:]
    for n,v,ms,t,s,crop in P:
        if want and n not in want:continue
        sheet(n,t,s,run(n,v,ms),crop)
