// Probe-Leiste für blowncover.app/probe/ (Manuel 23.12.): Testseite für alles, was Manuel am Handy vergleichen soll,
// ohne echtes Spiel. Läuft auf der echten App mit der Ersatz-Datenbank (memdb.js, __T + notify()).
// Aufbau: Beispielrunde (setup), Umschalter „Heute / Neu“ (setzt den Schalter des laufenden Tests in LS) und die Liste ANS
// der Ansichten des laufenden Tests. Für einen neuen Test: SCHALTER und ANS ersetzen (Momente/Vibrationen vom 23.12. sind live
// und deshalb hier entfernt; sie stehen in der Git-Geschichte, Commit a8cf4a5).
// Quelle: dev/probe/probe.js → kopiert von dev/probe/bauen.py nach probe/.
(() => {
  const SS = sessionStorage, CODE = 'K7QF';
    const gm = () => __T.games && __T.games[CODE];
  const S = {r0:500,rMin:200,shrink:5,step:50,head:2,dur:60,ping:180,pen:2,mode:'survive',taskR:0,imm:240,shOn:true,shT:10,evT:5,ddN:1,ddT:4,mtN:1,mtT:8,
    bon:true,hbOn:true,hbN:2,hbC:90,hbL:60,hbT:30,gw:20,gd:60,ot:5,hk:true,hkZ:75,hkT:270,hkR:90,hkS:17,hkN:3,ozR:115,rp:true,fs:true,fsR:40,fsT:40};

  // Beispielrunde wie dev/design/ansicht.py: Anna/Ben (Hunter) gegen Lena/Max/Tom/Jana, Graz, 4:20 nach dem Start
  function setup(me, phase) {
    __T['.info'] = {connected: true};
    const T = now();
    __T.games = {[CODE]: {host: 'u1', status: phase || 'running', rn: 0, startAt: T - 260000, c: {lat: 47.07, lng: 15.44}, s: Object.assign({}, S),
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
    setInterval(() => { const g = gm(); if (!g) return; for (const u in g.players) if (!STILL.has(u)) g.players[u].ts = now(); if (pos) { g.players[uid].lat = pos.lat; g.players[uid].lng = pos.lng } lastFix = Date.now() }, 700);
  }

  const STILL = new Set();   // Handys ohne Verbindung (Host-Ausfall)
  const near = (a, m = 12) => ({lat: a.lat + m / 111000, lng: a.lng + m / 75000});
  const at = l => { pos = {lat: l.lat, lng: l.lng}; lastFix = Date.now(); panel(1) };   // eigenen Standort setzen (wie ein GPS-Fix)
  function toast(t) { try { msg('info', t, 'f') } catch (e) {} }

  // ===== Geparkt (Manuel 27.12.), bleibt hier zum Testen: Spielarten als Schalter (26.12., KONZEPT_Spielarten; vorher Meeting/Satellitenbild, Git-Geschichte 0a712bc) =====
  // „Neu“ (saOn, LS.sa='1'): Teams / Umdrehen / Aufgaben verpflichtend / Evakuierung als Schalter, Schneeball-Bremse.
  // „Heute“: dieselbe Runde im alten Modus (Hauptart), soweit es ihn gibt.
  if (LS.sa === undefined) LS.sa = '1'; if (LS.ao === undefined) LS.ao = '1'; if (LS.ms === undefined) LS.ms = '1'; if (LS.nk === undefined) LS.nk = '1';
  const NEU = () => LS.sa === '1';
  // Spielart setzen: Neu → Schalter (s.sa), Heute → alter Modus der Hauptart
  const art = (g, o) => { if (NEU()) Object.assign(g.s, {sa: 1, tm: false, cv: false, mu: false, ev: false, sb: 0}, o);
    else g.s.mode = o.tm ? 'bounty' : o.cv ? 'zombie' : o.mu ? 'mission' : 'survive'; if (o.tm) g.s.tN = 2 };
  // Teams: Anna Agentur 1, Ben Agentur 2
  const teams = g => { g.players.u1.tm = 1; g.players.u1.tj = 1; g.players.u5.tm = 2; g.players.u5.tj = 2 };
  // Umgedrehter Hider: Rolle hunter, zt = Zeitpunkt, Team des Fängers
  const turn = (g, h, by, t) => { const p = g.players[h], q = g.players[by]; Object.assign(p, {role: 'hunter', state: 'alive', zt: t, zs: t, zb: by, zd: t + 1, sT: t}); if (q.tm) { p.tm = q.tm; p.tj = t }
    g.catches = g.catches || {}; g.catches[h] = {hunter: by, t: t - 2000, status: 'done', lat: p.lat, lng: p.lng} };
  const SPIELARTEN = [
    ['Lobby als Host: Spielart-Chip, Schalter in Spielart/Spieler/Aufgaben/Mehr', 'u1', 'lobby', () => { const g = gm(); delete g.tasks; delete g.catches;
      for (const u in g.players) Object.assign(g.players[u], {state: 'alive', sT: null}); g.players.u1.role = 'hunter'; g.players.u5.role = 'hunter'; notify();
      setTimeout(() => { lobOpen('mode') }, 600);
      setInterval(() => { const g = gm(); if (g && g.status === 'lobby' && bty(g) && !g.players.u5.tm) { g.players.u5.tm = 2; g.players.u5.tj = 2; notify() } }, 500);   /* Ben tritt wie auf seinem Handy einem Team bei */ toast('Du bist Host. Tippe in der Rundenkarte auf „Spielart“.') }],
    ['Teams + Umdrehen: Anna fängt Lena, Lena jagt danach für Agentur 1', 'u1', 'running', () => { const g = gm(); art(g, {tm: true, cv: true}); teams(g);
      delete g.catches.u6; Object.assign(g.players.u6, {state: 'alive', sT: null});
      const A = g.players.u1, L = near(A, 10); Object.assign(g.players.u2, {lat: L.lat, lng: L.lng}); g.catches.u2 = {hunter: 'u1', t: now() - 26000, status: 'pending', lat: L.lat, lng: L.lng};
      notify(); toast('Du bist Anna (Agentur 1). Lena hat deinen Fang nicht beantwortet, in ein paar Sekunden zählt er.') }],
    ['Teams + Umdrehen, Bremse „Takt + Ausfall“: Agentur 1 hat gefangen, ihr nächster Ping fällt aus', 'u1', 'running', () => { const g = gm(), T = now();
      art(g, {tm: true, cv: true, sb: 2}); teams(g); g.s.ping = 60; g.startAt = T - 52000 - g.s.head * 6e4; delete g.catches.u6; Object.assign(g.players.u6, {state: 'alive', sT: null});
      turn(g, 'u6', 'u1', T - 40000); turn(g, 'u2', 'u1', T - 20000); notify();
      toast('Du bist Anna. Agentur 1 ist durch Jana und Lena größer geworden. In 8 s wäre euer Ping dran.' + (NEU() ? '' : ' (Heute: keine Bremse)')) }],
    ['Teams + Aufgaben verpflichtend: Ergebnis, die Hider gewinnen gemeinsam (als Max)', 'u3', 'over', () => { const g = gm(); art(g, {tm: true, mu: true}); teams(g);
      g.winner = 'hider'; g.tasks.d1.fin = now() - 600000; g.tasks.m1.fin = now() - 500000; g.catches.u4 = {hunter: 'u5', t: now() - 300000, status: 'done'};
      Object.assign(g.players.u4, {state: 'caught', sT: now() - 300000}); notify() }],
    ['Dasselbe Ergebnis als Anna (Hunter): Rangliste der Teams', 'u1', 'over', () => { const g = gm(); art(g, {tm: true, mu: true}); teams(g);
      g.winner = 'hider'; g.tasks.d1.fin = now() - 600000; g.tasks.m1.fin = now() - 500000; g.catches.u4 = {hunter: 'u5', t: now() - 300000, status: 'done'};
      Object.assign(g.players.u4, {state: 'caught', sT: now() - 300000}); notify() }],
    ['Umdrehen ohne Teams: Lena wurde gerade umgedreht und wartet am Fangort', 'u2', 'running', () => { const g = gm(), T = now(); art(g, {cv: true});
      const p = g.players.u2; Object.assign(p, {role: 'hunter', zt: T - 5000, zs: T - 5000, zb: 'u1', sT: T - 5000, zl: {lat: p.lat, lng: p.lng}});
      g.catches.u2 = {hunter: 'u1', t: T - 7000, status: 'done'}; notify(); toast('Du bist Lena und wurdest umgedreht.') }],
    ['Evakuierung im Grundspiel: Tom erreicht den Fluchtpunkt', 'u4', 'running', () => { const g = gm(), T = now(); art(g, {ev: true});
      const L = near(g.players.u4, 6); g.tasks.ev = {t0: T - 60000, loc: {lat: L.lat, lng: L.lng}, rr: 0}; notify(); setTimeout(() => panel(1), 300);
      toast('Du bist Tom und stehst am Fluchtpunkt. ' + (NEU() ? 'Evakuierung ist hier eine eigene Aufgabe.' : '(Heute gibt es sie nur im Mission-Modus.)')) }],
  ];

  // ===== Laufender Test (30.12.): Meeting-Abstand + Host-Vertretung (§AUFGABEN-NAEHE, msOn, LS.ms='1'), Ansichten ABSTAND =====
  // Seit 29.12. live, zum Nachsehen: Aufgaben in der Nähe (§AUFGABEN-NAEHE, aoOn, LS.ao='1') =====
  // Orte-Generator: rechnet mit den echten Funktionen der App (mkPts, aoPairs, aoLoc, aoR). „Heute“ = Zufallspaar + Zufallsort im alten Aufgabenradius.
  const RUNDE = {r0: 800, rMin: 350, step: 50, shrink: 2, head: 4, dur: 30, ping: 180, tsol: true, hk: false, shOn: false, taskR: 0, imm: 180};   // wie Runde 2 am 28.12.
  const MITTE = {lat: 47.0737, lng: 15.4399}, FARBE = ['#7c6cff', '#e39a2d', '#2fb380'], NAMEN = ['Lena', 'Max', 'Tom', 'Jana', 'Nina', 'Paul', 'Kim'];
  // Ganze Zone zwischen Kopfleiste und unterem Rand zeigen (eigene Rechnung, weil die drehbare Karte größer als der Bildschirm ist)
  const sicht = (r, unten) => { const o = 80, w = innerWidth - 24, h = innerHeight - o - unten - 24, mpp = 2 * r * 1.04 / Math.min(w, h), z = Math.log2(156543.034 * Math.cos(MITTE.lat * Math.PI / 180) / mpp);
    FM = 0; FA = false; const s = map.options.zoomSnap; map.options.zoomSnap = 0; map.setView([MITTE.lat - (unten - o) / 2 * mpp / 111320, MITTE.lng], z, {animate: false}); map.options.zoomSnap = s };
  function gen(nH) {
    const g = gm(), LG_ = L.layerGroup().addTo(map), pool = {}, mins = [4, 8, 15]; let z0 = '', mi = 0, us = [], sum = 0, cnt = 0, busy = false;
    Object.assign(g.s, RUNDE); g.c = MITTE; g.tasks = null; g.catches = null; for (const u in g.players) if (u !== 'u2') delete g.players[u];
    document.body.classList.add('pgen');
    const bar = document.createElement('div'); bar.id = 'pgb'; document.body.appendChild(bar);
    bar.innerHTML = '<div class=pgt></div><div class=pgr><button data-g=pos>Neue Positionen</button><button data-g=ort>Nur neue Orte</button></div><button class=pgm data-g=min></button>';
    const txt = h => bar.querySelector('.pgt').innerHTML = h;
    const zeit = () => { g.startAt = now() - (g.s.head + mins[mi]) * 6e4 - 2000; bar.querySelector('.pgm').textContent = 'Spielminute ' + mins[mi] + ' · Zone ' + Math.round(Rad(g, now())) + ' m · antippen zum Wechseln'; notify() };
    async function orte() { const k = mins[mi]; if (!pool[k]) { busy = true; txt('Orte werden geladen …'); const r = await mkPts(g.c, Math.max(60, Rad(g, now()) - 20), ...aoVor(), 1500); pool[k] = {p: r.real >= 8 ? r.pts.slice(0, r.real) : r.pts, echt: r.real >= 8}; busy = false } return pool[k] }
    const bleibt = l => { const d = D(g.c, l), e = rs(g) + g.s.dur * 6e4, t0 = now(); let t = t0; while (t < e && d <= Rad(g, t)) t += 15e3; return t >= e ? 'bis Spielende in der Zone' : 'noch ' + Math.round((t - t0) / 6e4) + ' Min in der Zone' };
    const mark = (p, n, me) => L.marker([p.lat, p.lng], {icon: L.divIcon({className: 'mkw', html: `<div class=pgh${me ? ' style="outline:3px solid #fff"' : ''}>${n[0]}</div>`, iconSize: [30, 30], iconAnchor: [15, 15]}), zIndexOffset: 900, keyboard: false}).addTo(LG_);
    const linie = (a, b, c) => { L.polyline([[a.lat, a.lng], [b.lat, b.lng]], {color: c, weight: 3, dashArray: '6 6'}).addTo(LG_) };   // Meter stehen in der Leiste (auf der Karte verdeckten sie die Punkte)
    async function los(neuPos) {
      if (busy) return; const O = await orte(), t = now(), mx = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]] } return a };
      if (neuPos || us.length !== nH) us = mx(O.p.slice()).slice(0, nH).map((p, i) => ({u: 'h' + i, n: NAMEN[i], lat: p.lat + (Math.random() - .5) * 3e-4, lng: p.lng + (Math.random() - .5) * 4e-4}));
      pos = {lat: us[0].lat, lng: us[0].lng}; Object.assign(g.players.u2, pos); LG_.clearLayers();
      const nT = nH > 2 ? 3 : 1, neu = LS.ao === '1', R = neu ? aoR(g, t, msOn() ? 999 : 8) : Math.max(40, taskRad(g.s) - 15), al = mx(us.slice());
      const paare = neu ? aoPairs(us, nT).pairs : Array.from({length: nT}, (_, i) => [al[2 * i], al[2 * i + 1]]);
      if (nT > 2 && msOn()) { const dd = aoPairs(us, 2).pairs, rest = us.filter(x => !dd.flat().includes(x)), m = mtPair(rest); paare.splice(0, 3, ...dd); if (m) paare.push(m); else z0 = '<span style="color:#2fb380">■</span> Meeting wartet: kein freies Paar ab 150 m' } else z0 = ''
      L.circle([g.c.lat, g.c.lng], {radius: R, color: '#9ca1a8', weight: 1.5, dashArray: '3 6', fill: false}).addTo(LG_);
      O.p.forEach(p => L.circleMarker([p.lat, p.lng], {radius: 2.5, stroke: false, fillColor: '#6b7280', fillOpacity: .7}).addTo(LG_));
      const av = [], z = z0 ? [z0] : []; paare.forEach(([a, b], i) => { const c = FARBE[i];
        if (i === 2) { const d = Math.round(D(a, b)); linie(a, b, c); z.push(`<span style="color:${c}">■</span> Meeting: <b>${a.n}</b> und <b>${b.n}</b>, ${d} m auseinander`); return }
        const l = neu ? (aoOrt(g, a, b, t, O.p, av) || [])[0] : mx(O.p.filter(p => D(g.c, p) <= R))[0]; if (!l) { z.push('Kein passender Ort'); return } av.push(l);
        const da = Math.round(D(a, l)), db_ = Math.round(D(b, l)); linie(a, l, c); linie(b, l, c); sum += Math.max(da, db_); cnt++; const weit = neu && msOn() && Math.max(da, db_) > AOMAX;
        L.circle([l.lat, l.lng], {radius: 40, color: c, weight: 2.5, dashArray: '5 5', fillColor: c, fillOpacity: .25}).addTo(LG_);
        L.marker([l.lat, l.lng], {icon: L.divIcon({className: 'mkw', html: `<div class=pgd style="background:${c}">${ic('box')}</div>`, iconSize: [30, 30], iconAnchor: [15, 15]}), zIndexOffset: 800, keyboard: false}).addTo(LG_);
        z.push(`<span style="color:${c}">■</span> Dead Drop: <b>${a.n}</b> ${da} m, <b>${b.n}</b> ${db_} m${weit ? ' · weit auseinander, Ort dazwischen' : ''}${neu && msOn() ? ' · ' + bleibt(l) : ''}`) });
      us.forEach((p, i) => mark(p, p.n, false));
      txt(z.join('<br>') + `<small>Weitester Weg im Schnitt: ${Math.round(sum / Math.max(1, cnt))} m (${cnt} Dead Drop${cnt === 1 ? '' : 's'}) · ${neu ? 'neue' : 'heutige'} Regeln${O.echt ? '' : ' · Zufallspunkte, Kartendienst nicht erreichbar'}</small>`);
      window.__GEN = {us, paare, R, z, echt: O.echt} }
    bar.onclick = e => { const k = e.target.dataset.g; if (!k || busy) return; if (k === 'min') { mi = (mi + 1) % mins.length; sum = cnt = 0; zeit(); fit(); los(true) } else los(k === 'pos') };
    const fit = () => sicht(Rad(g, now()), bar.offsetHeight);
    zeit(); setTimeout(fit, 500); setTimeout(fit, 2500); los(true);
  }
  // Echter Ablauf: dieses Handy ist Host, Orte werden vorgeladen, die Aufgabe startet kurz danach ohne vorherige Zuteilung (Heute: a/b und Ort stehen schon fest)
  async function lauf(id, vorher, nachher) {
    const g = gm(); Object.assign(g.s, RUNDE); g.c = MITTE; g.host = uid; g.catches = null; g.startAt = now() - 8 * 6e4;
    const P_ = {u1: [230, 60], u5: [-260, 120], u2: [120, -330], u3: [-60, -240], u4: [-330, -60], u6: [60, 330]};
    for (const u in P_) { const q = g.players[u]; Object.assign(q, {state: 'alive', sT: null, lat: MITTE.lat + P_[u][0] / 111320, lng: MITTE.lng + P_[u][1] / 75900}) }
    pos = {lat: g.players[uid].lat, lng: g.players[uid].lng}; const ort = {lat: MITTE.lat + .001, lng: MITTE.lng + .0012};
    g.tasks = {[id]: Object.assign({t0: now() + 6e7, loc: ort, rr: 0}, NEU_AO() ? {} : {a: 'u2', b: 'u6'})}; if (vorher) vorher(g); notify(); panel(1);
    if (NEU_AO()) { toast('Orte werden geladen …'); aoSave(await aoPool(g, now())) }
    const k = gm().tasks[id]; k.t0 = now() + 3500; notify(); setTimeout(() => sicht(450, 150), 4500); if (nachher) setTimeout(() => nachher(gm()), 11000) }
  const NEU_AO = () => LS.ao === '1';
  const fang = (g, h, by) => { const q = g.players[h]; Object.assign(q, {state: 'caught', sT: now()}); g.catches = Object.assign({}, g.catches, {[h]: {hunter: by, t: now(), status: 'done', lat: q.lat, lng: q.lng}}) };
  // Meeting-Generator: Lena + Max laufen immer zusammen, dazu drei andere. Heute = nächstes Paar, Neu = nächstes Paar ab 150 m
  function genM(nur) {
    const g = gm(), LG_ = L.layerGroup().addTo(map); Object.assign(g.s, RUNDE); g.c = MITTE; g.tasks = null; g.catches = null; g.startAt = now() - 12 * 6e4; for (const u in g.players) if (u !== 'u2') delete g.players[u];
    document.body.classList.add('pgen'); const bar = document.createElement('div'); bar.id = 'pgb'; document.body.appendChild(bar); let duo = 0, n = 0;
    bar.innerHTML = '<div class=pgt></div><div class=pgr><button data-g=pos>Neue Positionen</button></div>';
    const los = () => { const R = Rad(g, now()) - 40, us = randPts(MITTE, R, 4, 60).map((p, i) => ({u: 'h' + i, n: NAMEN[i ? i + 1 : 0], lat: p.lat, lng: p.lng}));
      us.splice(1, 0, {u: 'hx', n: NAMEN[1], lat: us[0].lat + 12e-5, lng: us[0].lng + 22e-5}); pos = {lat: us[0].lat, lng: us[0].lng}; Object.assign(g.players.u2, pos); LG_.clearLayers(); notify();
      const p = msOn() ? mtPair(us) : aoPairs(us, 1).pairs[0]; n++; if (p && p.every(x => x.u === 'h0' || x.u === 'hx')) duo++;
      if (p) L.polyline(p.map(x => [x.lat, x.lng]), {color: '#7c6cff', weight: 4, dashArray: '6 6'}).addTo(LG_);
      us.forEach(x => L.marker([x.lat, x.lng], {icon: L.divIcon({className: 'mkw', html: `<div class=pgh${p && p.includes(x) ? ' style="outline:3px solid #7c6cff"' : ''}>${x.n[0]}</div>`, iconSize: [30, 30], iconAnchor: [15, 15]}), zIndexOffset: 900, keyboard: false}).addTo(LG_));
      bar.querySelector('.pgt').innerHTML = (p ? `Meeting: <b>${p[0].n}</b> und <b>${p[1].n}</b>, ${Math.round(D(p[0], p[1]))} m auseinander` : 'Kein freies Paar ab 150 m: Das Meeting wartet') + `<small>Lena und Max laufen zusammen. Das Duo bekam das Meeting in ${duo} von ${n} Fällen.</small>`; window.__GENM = {p, us, duo, n} };
    bar.onclick = e => { if (e.target.dataset.g) los() }; const fit = () => sicht(Rad(g, now()), bar.offsetHeight); setTimeout(fit, 500); setTimeout(fit, 2500); los(); }
  const setz = (g, u, x, y) => Object.assign(g.players[u], {lat: MITTE.lat + y / 111320, lng: MITTE.lng + x / 75900});
  const ABSTAND = [
    ['Meeting-Generator: das Duo Lena + Max und drei andere Hider', 'u2', 'running', () => genM()],
    ['Echter Ablauf als Lena: Max läuft neben dir, das Meeting startet', 'u2', 'running', () => { lauf('m1', g => { setz(g, 'u3', -345, 125); setz(g, 'u4', -120, -40) }, g => { const k = g.tasks.m1; if (k.a) toast('Das Meeting bekommen ' + g.players[k.a].name + ' und ' + g.players[k.b].name + '.') }); toast('Du bist Lena, Max steht neben dir. Gleich startet ein Meeting.') }],
    ['Nur noch das Duo frei: das Meeting wartet, bis Max weggeht', 'u2', 'running', () => { lauf('m1', g => { setz(g, 'u3', -315, 125); ['u4', 'u6'].forEach(u => fang(g, u, 'u1')) }, g => { setz(g, 'u3', -160, 20); notify(); toast('Max ist weggegangen, ihr seid jetzt über 150 m auseinander.') }); toast('Du bist Lena, nur du und Max seid noch frei und steht zusammen. Gleich startet ein Meeting.') }],
    ['Host fällt aus: dein Handy verteilt den Dead Drop samt Ort', 'u2', 'running', () => { STILL.add('u1'); lauf('d1', g => { g.host = 'u1'; g.players.u1.ts = now() - 60000 }); toast('Du bist Lena. Das Handy des Hosts (Anna) ist seit einer Minute weg.') }],
    ['Lobby mit zwei Hidern: das Balancing wählt den Dead Drop', 'u1', 'lobby', () => { const g = gm(); delete g.tasks; delete g.catches; ['u4', 'u6'].forEach(u => delete g.players[u]); for (const u in g.players) Object.assign(g.players[u], {state: 'alive', sT: null});
      g.s.man = null; g.s.ddN = 0; g.s.mtN = 1; notify(); setTimeout(() => lobOpen('tasks'), 1500) }],
  ];
  const NAEHE = [
    ['Orte-Generator: zwei Hider', 'u2', 'running', () => gen(2)],
    ['Orte-Generator: sieben Hider (2 Dead Drops + 1 Meeting)', 'u2', 'running', () => gen(7)],
    ['Echter Ablauf als Lena: Dead Drop startet, Partner und Ort entstehen erst jetzt', 'u2', 'running', () => { lauf('d1'); toast('Du bist Lena. Gleich startet ein Dead Drop.') }],
    ['Als Lena: alle anderen Hider sind schon vor der Verteilung gefangen', 'u2', 'running', () => { lauf('d1', g => ['u3', 'u4', 'u6'].forEach(u => fang(g, u, 'u1'))); toast('Du bist Lena, der letzte freie Hider. Gleich startet ein Dead Drop.') }],
    ['Als Anna (Hunter): ein Partner wird nach der Verteilung gefangen, der Ort wird verraten', 'u1', 'running', () => { lauf('d1', g => ['u4', 'u6'].forEach(u => { if (NEU_AO()) delete g.players[u] }), g => { const k = g.tasks.d1; fang(g, k.b, 'u5'); notify() }); toast('Du bist Anna. Der Dead Drop startet, kurz danach fängt Ben einen der Partner.') }],
  ];
  // Karte „Neue Aufgabe“ (31.12., nkOn, LS.nk='1'): steht in der Liste oben, hat aber die letzten Nummern (Tests zählen die anderen durch)
  const KARTE = [
    ['Neue Aufgabe als Lena: erst ein Dead Drop (abholen), dann ein Meeting', 'u2', 'running', () => { lauf('d1', g => Object.assign(g.tasks.d1, {a: 'u6', b: 'u2'}), g => { g.tasks.m1 = {t0: now(), loc: g.tasks.d1.loc, rr: 0, a: 'u2', b: 'u3'}; notify() }); toast('Du bist Lena. Gleich kommt eine Aufgabe, danach noch eine.') }],
    ['Neue Aufgabe als Anna (Hunter): das Terminal erscheint', 'u1', 'running', () => { gm().tasks = null; notify(); setTimeout(() => { delete rwCnt['K7QF|hh']; lauf('hk', g => { g.s.hk = true; delete g.tasks.hk.a; delete g.tasks.hk.b }) }, 1500); toast('Du bist Anna. Gleich erscheint das Terminal.') }],
  ];
  const ANS = ABSTAND.map(x => [...x, 'ms']).concat(NAEHE.map(x => [...x, 'ao'])).concat(SPIELARTEN.map(x => ['Spielarten · ' + x[0], x[1], x[2], x[3], 'sa'])).concat(KARTE.map(x => [...x, 'nk']));
  const cur = () => Math.min(ANS.length - 1, +SS.pa || 0), SCHALTER = ANS[cur()][4];

  // Oberfläche: Knopf am linken Rand, Blatt mit Heute/Neu und den Ansichten
  function ui_() {
    const b = document.createElement('button'); b.id = 'pbk'; b.textContent = 'Probe'; b.onclick = () => openP(); document.body.appendChild(b);
    const w = document.createElement('div'); w.id = 'pbw'; w.onclick = e => { if (e.target === w) closeP() }; document.body.appendChild(w);
  }
  function openP() {
    const w = document.getElementById('pbw'), nw = SCHALTER ? LS[SCHALTER] !== '0' : false, a = cur();
    let h = `<div class=pbs><div class=pbh><b>Probe</b><span>${SCHALTER ? (nw ? 'Neu' : 'Heute') + ' · ' : ''}${ANS[a][0]}</span><button class=pbx onclick="document.getElementById('pbw').classList.remove('on')">✕</button></div>
      ${SCHALTER ? `<div class=pbg><button data-f=0 class="${nw ? '' : 'on'}">Heute</button><button data-f=1 class="${nw ? 'on' : ''}">Neu</button></div>` : ''}`;
    h += ANS.map((x, i) => [x[4] === 'nk' ? 0 : 1, `<button class="pbr${i === a ? ' pbon' : ''}" data-i="${i}">${x[0]}</button>`]).sort((p, q) => p[0] - q[0]).map(x => x[1]).join('');
    h += `<p class=pbf>Keine echte Runde: Ersatz-Datenbank, nichts wird gespeichert.${SCHALTER ? ' „Heute“ ist der Stand der Live-App, „Neu“ der Vorschlag.' : ' Alles andere ist die echte App.'}</p>`;
    w.innerHTML = h + '</div>'; w.classList.add('on');
    w.querySelectorAll('[data-f]').forEach(x => x.onclick = () => { LS[SCHALTER] = x.dataset.f; location.reload() });
    w.querySelectorAll('[data-i]').forEach(x => x.onclick = () => { SS.pa = x.dataset.i; location.reload() });
  }
  function closeP() { document.getElementById('pbw').classList.remove('on') }

  window.__PROBE = {ANS, cur};
  // SS.pr (Tests): Runde ohne Ansicht als u1/u2
  addEventListener('load', () => setTimeout(() => { ui_(); const a = SS.pr ? ['Test', SS.pr, 'running', () => {}] : ANS[cur()]; if (a[2] !== 'start') setup(a[1], a[2]); setTimeout(() => { try { a[3]() } catch (e) { toast('Fehler: ' + e.message) } }, 1600) }, 700));
})();
