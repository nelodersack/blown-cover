# Test: Erklärtexte in den Lobby-Blättern ganz oder gar nicht (Manuel 27.12.): zu = keine Erklärung, aber alle Werte/Schalter erreichbar;
# „?“ zeigt alles ungekürzt; Aufgaben erklären sich selbst (auch nicht hinzugefügte); „?“ nur, wo es etwas zu erklären gibt
import sys,os;D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path[:0]=[D,D+'/design']
from harness import app,OUT
from ansicht import game,go
errors=[]
ok=lambda c,t:None if c else errors.append(t)
VIS="""(()=>{const v=e=>e.getClientRects().length>0&&e.offsetHeight>0,b=document.querySelector('#lob .bd');
  const x=[...b.querySelectorAll('.xp,small.rw,.mzs,.mzlead,small[class=mut],label>small,.infh small')].filter(e=>!e.closest('.mzsh'));
  return{n:x.length,vis:x.filter(v).map(e=>e.innerText.slice(0,40)),cut:x.filter(e=>v(e)&&e.scrollHeight>e.offsetHeight+2).map(e=>e.innerText.slice(0,40)),
   lost:[...b.querySelectorAll('button,input')].filter(e=>!v(e)).map(e=>e.getAttribute('aria-label')||e.innerText),
   blank:[...b.querySelectorAll('.mzb small,.mzi small,.mzp small')].filter(e=>!v(e)).length,
   wide:b.scrollWidth>b.clientWidth+1,q:!!document.querySelector('#lob .hlpb'),h:document.querySelector('#lob').offsetHeight}})()"""
for mode in ['survive','mission','zombie','bounty']:
    with app(390,844) as (pg,ev,errs):
        game(ev,'u1','lobby',mode=mode,extra="__T.games.K7QF.teams={1:{name:'Schattenkartell',col:0},2:{name:'Die Füchse',col:4}};" if mode=='bounty' else '')
        go(ev,pg)
        for k in ['mode','tasks','more','bon','zone','ping','bal','pl','dur']:
            for tab in (['hi','hu'] if k=='tasks' and mode=='bounty' else ['hi']):
                nm=f'{mode}/{k}/{tab}';ev(f"ui.lhlp=false;ui.ed=null;ui.tks='{tab}';lobOpen('{k}',1);panel(1)");pg.wait_for_timeout(450)
                a=ev(VIS);ok(not a['vis'],nm+' zu, aber sichtbar: '+str(a['vis']));ok(not a['lost'],nm+' zu, unerreichbar: '+str(a['lost']))
                ok(not a['blank'],nm+' Beschriftung/Wert versteckt');ok(a['q']==(a['n']>0),nm+' Fragezeichen passt nicht: '+str(a))
                if k in('tasks','more','mode','bon'):pg.screenshot(path=f'{OUT}/erkl_{mode}_{k}_{tab}_zu.png')
                if not a['q']:continue
                pg.click('#lob .hlpb');pg.wait_for_timeout(450);b=ev(VIS)
                ok(len(b['vis'])==b['n']>0,nm+' offen, fehlt etwas: '+str(b));ok(not b['cut'] and not b['wide'],nm+' offen, abgeschnitten: '+str(b))
                if k in('tasks','more','mode','bon'):pg.screenshot(path=f'{OUT}/erkl_{mode}_{k}_{tab}_auf.png')
        if mode=='survive':
            # Werte, die früher im Satz standen, bleiben zugeklappt erreichbar; ausgeschaltete Aufgabe hat eine Erklärung
            ev("__T.games.K7QF.s.man={ddN:true,mtN:true};__T.games.K7QF.s.ddN=0;notify();ui.lhlp=false;lobOpen('tasks',1);panel(1)");pg.wait_for_timeout(500)
            t=ev("document.querySelector('#lob .bd').innerText");ok('Abstand der Orte zur Zonenmitte' in t and 'automatisch' in t,'Aufgabenradius fehlt: '+t[:300])
            ok('Dossier' not in t,'Erklärung trotz zu sichtbar')
            pg.click('#lob .hlpb');pg.wait_for_timeout(400);t=ev("document.querySelector('#lob .bd').innerText")
            for w in ['Dossier','Treffpunkt','zwei Plätzen','Die Hider hacken']:ok(w in t,'Aufgabe nicht erklärt: '+w)
        if mode=='mission':
            ev("ui.lhlp=false;lobOpen('tasks',1);edGo('evT')");pg.wait_for_timeout(400)
            ok(ev("!!document.querySelector('#lob input[aria-label*=\"vakuierung\"]')"),'Evakuierungs-Zeit nicht einstellbar')
        errors+=[mode+': '+e for e in errs if 'vibrate' not in e]
print('errors:',errors);sys.exit(1 if errors else 0)
