# Design-Durchgang 2 (19.12.): Vorschläge als Mockups in der ECHTEN App (echtes CSS, echte Daten aus dem Test-Spiel).
# Jeder Vorschlag = Ansicht aus ansicht.py + JS, das Kopfleiste/Dock/Blatt mit App-Klassen und wenigen Zusatzregeln umbaut.
# Ausgabe: dev/out/vorschlaege/<name>_vorher.png / _nachher.png (DSF 2). Danach seite_vorschlaege() baut die Auswahlseite.
#   MAP=1 python3 dev/design/vorschlaege.py
import os, sys, json, base64, io
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..')); ARGS = sys.argv[1:]; sys.argv = sys.argv[:1]
os.environ.setdefault('DSF', '2')
exec(open(os.path.join(os.path.dirname(__file__), 'ansicht.py'), encoding='utf-8').read().split("names=sys.argv")[0])
VOUT = os.path.join(os.path.dirname(__file__), '..', 'out', 'vorschlaege'); os.makedirs(VOUT, exist_ok=True)

def css(ev, s):
    ev("(s=>{const e=document.createElement('style');e.textContent=s;document.head.appendChild(e)})(%s)" % json.dumps(s))

def qr_svg(text):
    import qrcode
    q = qrcode.QRCode(border=0); q.add_data(text); q.make(); m = q.get_matrix(); n = len(m)
    p = ''.join(f'M{x},{y}h1v1h-1z' for y, r in enumerate(m) for x, v in enumerate(r) if v)
    return f'<svg viewBox="0 0 {n} {n}" shape-rendering="crispEdges"><path d="{p}" fill="#16191c"/></svg>'

# ---------- 1 Lobby: Rundenkarte statt wischbarer Chips ----------
def rundenkarte(ev, pg):
    css(ev, """
#dock .rk{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
#dock .rk button{background:var(--panel2);border-radius:var(--r-m);padding:8px 10px;text-align:left;display:grid;gap:1px;min-height:54px;position:relative}
#dock .rk small{font:var(--t-sm);color:var(--mut);display:flex;align-items:center;gap:5px}#dock .rk small .ic{width:14px;height:14px}
#dock .rk b{font:var(--t-body6);color:var(--fg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#dock .rk .m{position:absolute;top:7px;right:7px;width:7px;height:7px;border-radius:50%;background:#f0a020}
#dock .rkf{display:flex;justify-content:space-between;align-items:center;font:var(--t-sm);color:var(--mut);padding:2px 2px 0}
#dock .rkf a{color:var(--fg);text-decoration:none;display:flex;align-items:center;gap:4px}#dock .rkf .ok{color:var(--ok)}
""")
    ev("""(()=>{const c=$('dock').querySelector('.chips'),I=k=>ic(k);
      const T=[['Modus','users','Untertauchen'],['Dauer','clock','60 Min'],['Zone','zone','900 → 400 m'],['Ping','ping','alle 3:00'],['Aufgaben','box','4 offen'],['Boni','gift','6 aktiv',1]];
      const d=document.createElement('div');d.innerHTML=`<div class=rk>${T.map(([l,i,v,m])=>`<button><small>${I(i)}${l}</small><b>${v}</b>${m?'<i class=m></i>':''}</button>`).join('')}</div>
      <div class=rkf><span class=ok>${I('bal')} Ausgeglichen für 2 gegen 4</span><a>Mehr ${I('chev')}</a></div>`;c.replaceWith(...d.childNodes)})()""")
    pg.wait_for_timeout(300)

# ---------- 2 Einladen: Code-Knopf öffnet Blatt mit QR ----------
def einladen(ev, pg):
    q = qr_svg('https://blowncover.app/K7QF')
    css(ev, """
#top .inv{flex:none!important;width:auto!important;margin-left:auto;display:flex;align-items:center;gap:7px;background:var(--panel2);border-radius:var(--r-p);padding:0 12px;min-height:36px;font:var(--t-body6);color:var(--fg);letter-spacing:.06em}#top .inv .ic{width:17px;height:17px}
.iv{display:grid;justify-items:center;gap:14px;padding:4px 0 6px;text-align:center}
.iv .qr{background:#fff;border-radius:var(--r-l);padding:14px;width:196px;height:196px}.iv .qr svg{width:100%;height:100%;display:block}
.iv .cd{font:700 48px/1 var(--f-d);letter-spacing:.14em;color:var(--fg)}
.iv p{margin:0;color:var(--mut);font:var(--t-body);max-width:30ch}
.iv .row{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%}
""")
    ev("""(()=>{const b=$('top').querySelector('.bar');b.querySelectorAll('.code,.ib').forEach(e=>e.remove());
      b.insertAdjacentHTML('beforeend',`<button class=inv>${ic('users')}K7QF</button>`);
      shOpen({id:'inv',t:'Mitspieler einladen',ic:'users',h:`<div class=iv><div class=qr>%s</div><div class=cd>K7QF</div>
        <p>Mit der Handykamera scannen oder den Code in Blown Cover eingeben.</p>
        <div class=row><button class="btn">${ic('share')}Link teilen</button><button class="btn sec">${ic('copy')}Kopieren</button></div></div>`})})()""" % q.replace('`', ''))
    pg.wait_for_timeout(500)

# ---------- 3 Ergebnis: Siegerbild statt Kennzahlen-Kasten ----------
def ergebnis(ev, pg):
    css(ev, """
#resb .sb{display:flex;justify-content:center;gap:14px;margin:6px 0 2px;flex-wrap:wrap}
#resb .sb div{display:grid;grid-template-rows:50px auto auto;justify-items:center;gap:4px;width:58px}#resb .sb small{display:block}#resb .sb svg{width:50px;height:50px}
#resb .sb b{font:var(--t-sm6);color:var(--fg)}#resb .sb small{font:var(--t-sm);color:var(--mut)}
#resb .sb .x{opacity:.38}#resb .sb .x small{color:var(--danger);opacity:1}
#resb .sh{display:flex;justify-content:center;align-items:center;gap:8px;color:var(--mut);font:var(--t-sm);margin:2px 0 4px}#resb .sh svg{width:24px;height:24px}
#resb .kz{display:flex;justify-content:space-around;border-top:1px solid #ffffff14;border-bottom:1px solid #ffffff14;padding:12px 0;margin:6px 0 4px}
#resb .kz div{display:grid;justify-items:center}#resb .kz b{font:var(--t-d3);color:var(--fg)}#resb .kz small{font:var(--t-sm);color:var(--mut)}
#resb .ld{display:grid;gap:6px;font:var(--t-sm);color:var(--mut)}#resb .ld i{display:block;height:4px;border-radius:2px;background:#ffffff14;overflow:hidden}#resb .ld i u{display:block;height:100%;width:17%;background:var(--mut)}
#resb .lk{display:flex;justify-content:center;gap:22px;font:var(--t-sm);color:var(--mut)}#resb .lk a{color:var(--mut);text-decoration:underline;text-underline-offset:3px}
""")
    ev("""(()=>{const r=$('resb'),P_=P(),S=k=>SHPL(P_[k].role==='hunter',colOf(k),inkOf(k),letOf(k));
      const hs=['u2','u3','u4','u6'],st={u6:'0:40'};
      r.querySelector('.rhl').outerHTML=`<div class=sb>${hs.map(k=>`<div class="${st[k]?'x':''}">${S(k)}<b>${esc(P_[k].name)}</b><small>${st[k]?'gefangen '+st[k]:'frei'}</small></div>`).join('')}</div>
        <div class=sh>gejagt von ${S('u1')}${S('u5')}</div>
        <div class=kz><div><b>3 / 4</b><small>frei</small></div><div><b>1</b><small>Fang</small></div><div><b>0 / 4</b><small>Aufgaben</small></div></div>`;
      r.querySelector('.awh').outerHTML='';r.querySelector('.awl').outerHTML=`<div class=ld>Statistik kommt, sobald alle Wege da sind (1 von 6)<i><u></u></i></div>`;
      const btns=[...r.querySelectorAll(':scope>button.btn,:scope>.two')];btns.forEach(b=>b.remove());r.querySelectorAll('.lnk,.dl').forEach(e=>e.remove());
      r.insertAdjacentHTML('beforeend',`<button class="btn rpb">${ic('play')}Replay ansehen</button><div class=two><button class="btn sec">Zur Lobby</button><button class="btn sec">${ic('users')}Alle Spieler</button></div><div class=lk><a>Als Datei speichern</a><a>Verlassen</a></div>`)})()""")
    pg.wait_for_timeout(400)

# ---------- 4 Spielanzeige: Zone verständlich, keine doppelte Ping-Zeit ----------
def anzeige(ev, pg):
    css(ev, """
#top .c[data-k=z] b i{display:none}#top .c[data-k=z] .zn{font:var(--t-sm);color:var(--mut);display:block;margin-top:1px}
#top .c[data-k=z] .zn em{font-style:normal;color:var(--fg)}
""")
    ev("""(()=>{const z=$('top').querySelector('.c[data-k=z]');z.querySelector('.zp').insertAdjacentHTML('afterend','<span class=zn>−55 m in <em>2:37</em></span>');
      const s=$('dock').querySelector('.tx>span');s.innerHTML='2 Aufgaben offen · 1 Bonus bereit'})()""")
    pg.wait_for_timeout(300)

# ---------- 5 Replay: Blickwinkel als eine Auswahl im Kopf ----------
def blickwinkel(ev, pg):
    css(ev, """
#top .vw{display:none!important}#top .bw{flex:none!important;width:auto!important;display:flex;align-items:center;gap:6px;background:var(--panel2);border-radius:var(--r-p);padding:0 12px;min-height:36px;font:var(--t-sm6);color:var(--fg);white-space:nowrap}#top .bw .ic{width:15px;height:15px}
.bwl{display:grid}.bwl button{width:100%;justify-content:flex-start!important;display:flex;align-items:center;gap:12px;padding:12px 2px;border-bottom:1px solid #ffffff10;text-align:left;font:var(--t-body6);color:var(--fg);background:none}
.bwl button svg.vs{width:22px;height:20px}.bwl button b{margin-left:auto;font:var(--t-sm6);color:var(--mut)}.bwl button.on{color:var(--fg)}.bwl button.on::after{content:'';width:8px;height:8px;border-radius:50%;background:var(--ac);margin-left:8px}
.bwl small{font:var(--t-sm);color:var(--mut);display:block;font-weight:400}
""")
    ev("""(()=>{const t=$('top'),vw=t.querySelector('.vw'),items=[...vw.querySelectorAll('button')].map(b=>({s:(b.querySelector('svg')||{}).outerHTML||'',n:b.querySelector('span').textContent,c:(b.querySelector('b')||{}).textContent||'',on:b.classList.contains('on')}));
      t.querySelector('.bar .ib').insertAdjacentHTML('beforebegin',`<button class=bw><svg class=ic viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg> Alle ${ic('chev')}</button>`);
      shOpen({id:'bwl',t:'Blickwinkel',ic:'eye',h:`<p class=sub>Was hat welche Seite im Spiel gesehen?</p><div class=bwl>${items.map(x=>`<button class="${x.on?'on':''}">${x.s||'<svg class=ic viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>'}<span>${x.n}${x.c?`<small>${x.c} ${x.c==='1'?'Fang':'Fänge'}</small>`:x.n==='Alle'?'<small>alles, was passiert ist</small>':'<small>was die Hider gesehen haben</small>'}</span></button>`).join('')}</div>`})})()""")
    pg.wait_for_timeout(500)

V2 = [
 ('rundenkarte', 'lobby', rundenkarte),
 ('einladen', 'lobby', einladen),
 ('ergebnis', 'ende', ergebnis),
 ('anzeige', 'hider', anzeige),
 ('blickwinkel', 'replay', blickwinkel),
]

if __name__ == '__main__':
    nur = ARGS or None
    for name, view, fn in V2:
        if nur and name not in nur: continue
        with app(390, 844) as (pg, ev, errs):
            V[view](ev, pg); pg.wait_for_timeout(500)
            pg.screenshot(path=os.path.join(VOUT, name + '_vorher.png'))
            fn(ev, pg); pg.screenshot(path=os.path.join(VOUT, name + '_nachher.png'))
            print(name, 'errors:', errs)
