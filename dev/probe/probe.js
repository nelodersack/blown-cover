// Probe-Leiste für blowncover.app/probe/ (Manuel 23.12.): Spielmomente ohne echtes Spiel durchschalten.
// Läuft auf der echten App mit der Ersatz-Datenbank (memdb.js, __T + notify()). Jeder Moment geht über die Wege des
// echten Spiels: Zeit vorspulen (off) bis zum nächsten Ping / zur nächsten Verkleinerung, chk() für Aufgaben, rq() für
// Fangmeldungen, und für das, was im Spiel ein anderes Handy schreibt, dieselben Daten wie dessen Code (z. B. ok()).
// Quelle: dev/probe/probe.js → kopiert von dev/probe/bauen.py nach probe/.
(() => {
  const SS = sessionStorage, CODE = 'K7QF';
  const role = () => SS.pr || 'u2';                               // u2 = Lena (Hider), u1 = Anna (Hunter)
  const gm = () => __T.games && __T.games[CODE];
  const S = {r0:500,rMin:200,shrink:5,step:50,head:2,dur:60,ping:180,pen:2,mode:'survive',taskR:0,imm:240,shOn:true,shT:10,evT:5,ddN:1,ddT:4,mtN:1,mtT:8,
    bon:true,hbOn:true,hbN:2,hbC:90,hbL:60,hbT:30,gw:20,gd:60,ot:5,hk:true,hkZ:75,hkT:270,hkR:90,hkS:17,hkN:3,ozR:115,rp:true,fs:true,fsR:40,fsT:40};

  // Beispielrunde wie dev/design/ansicht.py: Anna/Ben (Hunter) gegen Lena/Max/Tom/Jana, Graz, 4:20 nach dem Start
  function setup(me) {
    __T['.info'] = {connected: true};
    const T = now();
    __T.games = {[CODE]: {host: 'u1', status: 'running', rn: 0, startAt: T - 260000, c: {lat: 47.07, lng: 15.44}, s: Object.assign({}, S),
      tasks: {d1: {t0: T - 60000, a: 'u2', b: 'u4', loc: {lat: 47.0712, lng: 15.4415}}, m1: {t0: T - 60000, a: 'u2', b: 'u3', loc: {lat: 47.072, lng: 15.442}},
        sh: {t0: T - 60000, loc: {lat: 47.0690, lng: 15.4390}}, hk: {t0: T - 60000, loc: {lat: 47.0695, lng: 15.4425}, rr: 0}},
      players: {u1: {name: 'Anna', role: 'hunter', state: 'alive', j: 1, col: 0, lat: 47.0725, lng: 15.4385, ts: T},
        u5: {name: 'Ben', role: 'hunter', state: 'alive', j: 5, col: 4, lat: 47.0675, lng: 15.4370, ts: T},
        u2: {name: 'Lena', role: 'hider', state: 'alive', j: 2, col: 1, lat: 47.0705, lng: 15.4405, ts: T},
        u3: {name: 'Max', role: 'hider', state: 'alive', j: 3, col: 2, lat: 47.0716, lng: 15.4430, ts: T},
        u4: {name: 'Tom', role: 'hider', state: 'alive', j: 4, col: 3, lat: 47.0680, lng: 15.4380, ts: T},
        u6: {name: 'Jana', role: 'hider', state: 'caught', sT: T - 100000, j: 6, col: 5, lat: 47.0685, lng: 15.4390, ts: T}},
      catches: {u6: {hunter: 'u1', t: T - 100000, status: 'done'}}}};
    uid = me; const p = gm().players[me]; pos = {lat: p.lat, lng: p.lng}; lastFix = Date.now();
    for (let i = 0; i < 9; i++) LS['bf_' + CODE + '_' + i] = '1';  // Briefing gilt als gesehen
    bcPass = true; join(CODE);
    setTimeout(() => { try { bfClose() } catch (e) {} }, 1300);
    // Alle bleiben „online“ (wie echte Handys, die alle paar Sekunden schreiben)
    setInterval(() => { const g = gm(); if (!g) return; for (const u in g.players) g.players[u].ts = now(); if (pos) { g.players[uid].lat = pos.lat; g.players[uid].lng = pos.lng } lastFix = Date.now() }, 700);
  }

  // Zeit vorspulen bis kurz vor dem nächsten Ereignis (alles im Spiel rechnet mit now() = Date.now() + off)
  function until(f) { const t = now(); for (let d = 500; d < 40 * 60000; d += 250) if (f(t + d)) return d; return null }
  function jumpTo(f, vor = 1200) { const d = until(f); if (d == null) return toast('Kommt in dieser Runde nicht mehr'); off += Math.max(0, d - vor); panel(1) }
  const near = (a, m = 12) => ({lat: a.lat + m / 111000, lng: a.lng + m / 75000});
  const set = (fn) => { fn(gm()); notify() };

  const M = {
    u2: [
      ['Ping', () => { const k = pgK(G, now()).k; jumpTo(t => pgK(G, t).k > k) }],
      ['Zone schrumpft', () => { const r = Rad(G, now()); jumpTo(t => Rad(G, t) < r - 1, 2500) }],
      ['Dead Drop ablegen (Aufgabe + Bonus)', () => { const k = G.tasks.d1; pos = Object.assign({}, k.loc); lastFix = Date.now(); chk('d1') }],
      ['Safehouse einchecken', () => { const k = G.tasks.sh; pos = Object.assign({}, k.loc); lastFix = Date.now(); chk('sh') }],
      ['Fang-Alarm', () => set(g => { g.players.u1 = Object.assign(g.players.u1, near(pos)); g.catches.u2 = {hunter: 'u1', t: now(), status: 'pending', lat: pos.lat, lng: pos.lng} })],
      ['Festgesetzt', () => set(g => { g.players.u1 = Object.assign(g.players.u1, near(pos, 20)); g.fz = {u2: {h: 'u1', t: now()}} })],
      ['Sieg', () => set(g => { g.status = 'over'; g.winner = 'hider'; g.end = now() })],
      ['Niederlage', () => set(g => { g.status = 'over'; g.winner = 'hunter'; g.end = now() })],
      ['Ende Kopfgeld (frei)', () => set(g => { bounty(g); g.status = 'over'; g.winner = 'hider'; g.end = now() })],
      ['Ende Zombie (überlebt)', () => set(g => { g.s.mode = 'zombie'; g.status = 'over'; g.winner = 'hider'; g.end = now() })],
    ],
    u1: [
      ['Ping', () => { const k = pgK(G, now()).k; jumpTo(t => pgK(G, t).k > k) }],
      ['Zone schrumpft', () => { const r = Rad(G, now()); jumpTo(t => Rad(G, t) < r - 1, 2500) }],
      ['Fang: Lena bestätigt', () => {
        set(g => Object.assign(g.players.u2, near(pos, 8)));
        rq('u2');
        // Was Lenas Handy bei „Ja, erwischt“ schreibt (ok() in §FANG)
        setTimeout(() => set(g => { const t = now(); g.players.u2.state = 'caught'; g.players.u2.sT = t; g.catches.u2.status = 'done';
          g.ev = g.ev || {}; g.ev.u2_c = {t, x: 'Lena wurde von Anna gefangen', u: 'u2'} }), 2500) }],
      ['Zeitbonus', () => jumpTo(t => t >= rs(G) + G.s.hbT * 6e4)],
      ['Sieg', () => set(g => { g.status = 'over'; g.winner = 'hunter'; g.end = now() })],
      ['Niederlage', () => set(g => { g.status = 'over'; g.winner = 'hider'; g.end = now() })],
      ['Ende Kopfgeld (Team vorn)', () => set(g => { bounty(g); g.status = 'over'; g.winner = 'hunter'; g.end = now() })],
      ['Ende Zombie (alle infiziert)', () => set(g => { g.s.mode = 'zombie'; g.status = 'over'; g.winner = 'hunter'; g.end = now() })],
    ]
  };
  // Kopfgeld-Ende: Anna (Schattenkartell) hat Jana gefangen, Ben (Die Füchse) niemanden
  function bounty(g) { g.s.mode = 'bounty'; g.s.tN = 2; g.teams = {1: {name: 'Schattenkartell', col: 0}, 2: {name: 'Die Füchse', col: 4}};
    Object.assign(g.players.u1, {tm: 1, tj: 1}); Object.assign(g.players.u5, {tm: 2, tj: 5}) }

  // Vibrationen: so, wie sie heute im Code stehen, plus die eingebauten Effekte der App (ab v0.4.1)
  const VIB = [
    ['Zone bald außerhalb (120)', [120]], ['Meldung mit Vibration (300·100·300)', [300, 100, 300]], ['Farbe gewählt (30)', [30]],
    ['Zombie: Wartezeit läuft (200·100·200)', [200, 100, 200]], ['Zombie: verwandelt (400)', [400]], ['Fang-Alarm (400·150·400·150·400)', [400, 150, 400, 150, 400]],
    ['Festgesetzt-Alarm (600·400 …)', [600, 400, 600, 400]], ['Aufgabe/Bonus (300)', [300]], ['Radar (150·80·150)', [150, 80, 150]]];
  const FX = [['Klick', 'click'], ['Tick', 'tick'], ['Schwerer Klick', 'heavy'], ['Doppelklick', 'double']];
  const hasFx = () => { try { return !!(window.BlownNative && BlownNative.haptic) } catch (e) { return false } };
  function vib(p) { try { navigator.vibrate && navigator.vibrate(p) } catch (e) {} }
  function fx(k) { try { BlownNative.haptic(k) } catch (e) {} }

  function toast(t) { try { msg('info', t, 'f') } catch (e) {} }

  // Oberfläche: Knopf am linken Rand, Blatt mit Rolle, Momenten und Vibrationen
  function ui() {
    const b = document.createElement('button'); b.id = 'pbk'; b.textContent = 'Probe'; b.onclick = () => openP(); document.body.appendChild(b);
    const w = document.createElement('div'); w.id = 'pbw'; w.onclick = e => { if (e.target === w) closeP() }; document.body.appendChild(w);
  }
  function openP(tab) {
    const w = document.getElementById('pbw'), r = role(), t = tab || SS.pt || 'm';
    const row = (l, i, k) => `<button class=pbr data-k="${k}" data-i="${i}">${l}</button>`;
    let h = `<div class=pbs><div class=pbh><b>Probe</b><span>${r === 'u2' ? 'Lena · Hider' : 'Anna · Hunter'}</span><button class=pbx onclick="document.getElementById('pbw').classList.remove('on')">✕</button></div>
      <div class=pbt><button data-t=m class="${t === 'm' ? 'on' : ''}">Momente</button><button data-t=v class="${t === 'v' ? 'on' : ''}">Vibration</button></div>`;
    if (t === 'm') {
      const nw = LS.fxn !== '0';
      h += `<div class=pbg><button data-f=0 class="${nw ? '' : 'on'}">Heute</button><button data-f=1 class="${nw ? 'on' : ''}">Neu</button></div>`;
      h += M[r].map((m, i) => row(m[0], i, 'm')).join('');
      h += `<div class=pbg><button data-r=u2 class="${r === 'u2' ? 'on' : ''}">Als Hider</button><button data-r=u1 class="${r === 'u1' ? 'on' : ''}">Als Hunter</button></div>
        <button class="pbr pbn" data-k=reset>Runde neu starten</button>
        <p class=pbf>Keine echte Runde: Ersatz-Datenbank, nichts wird gespeichert. Die Momente laufen über denselben Code wie im Spiel.</p>`;
    } else {
      h += `<p class=pbf>So vibriert die App heute (Motor an/aus):</p>` + VIB.map((v, i) => row(v[0], i, 'v')).join('');
      h += `<p class=pbf>Eingebaute Effekte des Handys ${hasFx() ? '' : '(nur in der App ab v0.4.1)'}:</p>` + FX.map((v, i) => row(v[0], i, 'x')).join('');
    }
    w.innerHTML = h + '</div>'; w.classList.add('on');
    w.querySelectorAll('[data-t]').forEach(x => x.onclick = () => { SS.pt = x.dataset.t; openP(x.dataset.t) });
    w.querySelectorAll('[data-f]').forEach(x => x.onclick = () => { LS.fxn = x.dataset.f; openP('m') });
    w.querySelectorAll('[data-r]').forEach(x => x.onclick = () => { if (role() !== x.dataset.r) { SS.pr = x.dataset.r; location.reload() } });
    w.querySelectorAll('[data-k]').forEach(x => x.onclick = () => {
      const k = x.dataset.k, i = +x.dataset.i;
      if (k === 'reset') return location.reload();
      if (k === 'v') return vib(VIB[i][1]);
      if (k === 'x') return hasFx() ? fx(FX[i][1]) : toast('Nur in der App ab v0.4.1');
      closeP(); setTimeout(() => { try { M[r][i][1]() } catch (e) { toast('Fehler: ' + e.message) } }, 250);
    });
  }
  function closeP() { document.getElementById('pbw').classList.remove('on') }

  window.__PROBE = {M, role};
  addEventListener('load', () => setTimeout(() => { if (LS.fxn == null) LS.fxn = '1'; ui(); setup(role()) }, 700));
})();
