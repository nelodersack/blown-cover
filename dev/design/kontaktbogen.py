"""Kontaktbogen: alle Bildschirme der App auf einer Seite (Design-Durchsicht, 18.12.).
Quelle: Screenshots der Tests (sh dev/check.sh) + dev/design/aufnahmen.py (kb_*). Ausgabe: dev/out/kontaktbogen/ (index.html + img/).
Später mit dem neuen Design erneut erzeugen → Vorher/Nachher.
Aufruf: python3 dev/design/kontaktbogen.py
"""
import os, shutil, html
DEV = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(DEV, 'out'); Z = os.path.join(OUT, 'kontaktbogen')

G = [
 ('A', 'Start & Einstieg', 'Erster Kontakt mit der App, bevor man in einer Lobby ist.', [
   ('kb_start', 'Startbildschirm'), ('begruessung', 'Begrüßung beim ersten Öffnen'), ('link_einladung', 'Einladungslink geöffnet'),
   ('app_hinweis', 'App-Hinweis (Android-Browser)'), ('app_update_dialog', 'Update verfügbar (App)'), ('replay_liste', 'Replay-Liste (App)'), ('replay_zuletzt', 'Zuletzt abgespielt (Browser)')]),
 ('B', 'Spielerklärung', 'Intro „So geht’s“.', [
   ('intro_teil_0_2', 'Intro: Kapitel 1'), ('intro_teil_5_1', 'Intro: Boni'), ('intro_ende', 'Intro: Los geht’s')]),
 ('C', 'Lobby: Spieler', 'Vor dem Spiel, Reiter „Spieler“.', [
   ('kb_lobby_mitte', 'Lobby beim Betreten (Panel in der Mitte)'), ('kb_lobby_spieler', 'Spieler (Host)'), ('kick_menue', 'Host-Menü für Mitspieler'),
   ('kopfgeld_lobby', 'Kopfgeld: Teams'), ('kopfgeld_lobby_neu_hider', 'Kopfgeld: Sicht eines Hiders'), ('zombie_lobby_spieler', 'Zombie: Spieler'), ('chat_lobby', 'Lobby-Chat')]),
 ('D', 'Lobby: Einstellungen', 'Reiter „Einstellungen“ und Unterseiten (nur Host).', [
   ('kb_lobby_einst', 'Einstellungen oben'), ('kb_lobby_einst_unten', 'Einstellungen unten'), ('planung_balancing', 'Balancing / Planung'), ('planung_kopfgeld', 'Balancing im Kopfgeld'),
   ('kb_sub_zone', 'Zone'), ('kb_sub_game', 'Zeit & Pings'), ('kb_sub_tasks', 'Aufgaben'), ('lobby_boni', 'Boni'), ('lobby_boni_radar', 'Boni: Fenster'),
   ('kb_sub_tech', 'Technik'), ('zombie_lobby_zombie_menue', 'Zombie-Menü'), ('kb_lobby_gast', 'Einstellungen als Mitspieler')]),
 ('E', 'Briefing', 'Dialog zu Rundenbeginn.', [
   ('briefing_hider', 'Briefing Hider'), ('briefing_hunter', 'Briefing Hunter'), ('kopfgeld_spiel', 'Briefing Kopfgeld'), ('zombie_briefing_rolle', 'Briefing Zombie (ausgelost)')]),
 ('F', 'Im Spiel: Karte & Meldungen', 'Was über der Karte liegt: HUD, Knöpfe, Meldungen, Legende, Marker.', [
   ('kb_hider_karte', 'Hider: Karte'), ('kb_hider_meldungen', 'Meldungsstapel'), ('kb_hunter_karte', 'Hunter: Karte'), ('ux_hud', 'HUD (Ping bald)'),
   ('meldungen_spiel', 'Meldungen (Test)'), ('kb_legende', 'Legende'), ('kb_marker', 'Marker-Menü'), ('zombie_legende', 'Legende Zombie'), ('zombie_zombie_karte', 'Zombie: Karte')]),
 ('G', 'Im Spiel: Panel Hider', 'Unteres Panel aus Sicht eines Hiders.', [
   ('kb_hider_panel', 'Hider-Panel'), ('solo_hider', 'Aufgabe kompromittiert'), ('meeting_wahl', 'Meeting: Bonus wählen'), ('aufgaben_popup_hk', 'Terminal'),
   ('radar_such', 'Hunter-Radar läuft'), ('radar_kontakt', 'Radar: Kontakt')]),
 ('H', 'Im Spiel: Panel Hunter', 'Unteres Panel aus Sicht eines Hunters.', [
   ('kb_hunter_panel', 'Hunter-Panel'), ('ux_fang_melden', 'Fang melden: Raster'), ('ux_fang_warten', 'Warte auf Bestätigung'), ('fs_hunter_knoepfe', 'Festsetzen'), ('fs_hunter_countdown', 'Festsetzen läuft'),
   ('radar_hunter', 'Hider-Radar'), ('solo_hunter', 'Kompromittierter Ort'), ('informant_treffen', 'Informant treffen'), ('informant_wahl', 'Informant: Wahl'), ('informant_abhoeren', 'Abhören'),
   ('zombie_verwandlung', 'Zombie: Verwandlung'), ('zombie_zombie_jagt', 'Zombie jagt')]),
 ('I', 'Alarme & Vollbild', 'Was den ganzen Bildschirm übernimmt.', [
   ('ux_fang_alarm', 'Fang-Alarm (Hider)'), ('fs_hider_alarm', 'Festgesetzt (Hider)'), ('fs_hider_karte', 'Festgesetzt: Karte im Panel'), ('fs_hider_entkommen', 'Entkommen')]),
 ('J', 'Kommunikation', 'Chat, Lagebericht.', [
   ('ux_chat', 'Chat mit Schnellnachrichten'), ('chatkarte_team', 'Chat-Karte'), ('chatkarte_privat', 'Privatchat'), ('chatkarte_tippen', 'Chat beim Tippen'),
   ('lagebericht_verlauf', 'Lagebericht: Verlauf'), ('lagebericht_lage', 'Lagebericht: Lage'), ('lagebericht_ping', 'Lagebericht: Ping antippen')]),
 ('K', 'Zuschauer', 'Ausgeschieden oder per Link zugeschaut.', [
   ('ux_zuschauer', 'Zuschauer-Panel'), ('link_zuschauer', 'Zuschauer per Link')]),
 ('L', 'Ende', 'Nach der Runde.', [
   ('ux_ende', 'Ergebnis Untertauchen'), ('kopfgeld_ende', 'Ergebnis Kopfgeld'), ('zombie_endscreen', 'Ergebnis Zombie'), ('briefing_ende', 'Auflösung im Ergebnis')]),
 ('M', 'Replay', 'Runde nachträglich ansehen.', [
   ('ux_replay', 'Replay'), ('replay_panel_mitte', 'Replay: Panel Mitte'), ('kopfgeld_replay_alle', 'Kopfgeld-Replay: Alle'), ('kopfgeld_replay_team', 'Blickwinkel Team'),
   ('kopfgeld_replay_funk', 'Funk'), ('kopfgeld_replay_statistik', 'Statistik'), ('zombie_replay', 'Zombie-Replay'), ('zeitleiste_lupe_ende', 'Zeitleiste')]),
]

if os.path.isdir(Z): shutil.rmtree(Z)
os.makedirs(Z + '/img')
fehlt = []; secs = []; n = 0
for code, titel, sub, items in G:
    cards = []
    for i, (f, cap) in enumerate(items, 1):
        src = os.path.join(OUT, f + '.png')
        if not os.path.exists(src): fehlt.append(f); continue
        shutil.copy(src, Z + '/img/' + f + '.png'); n += 1
        cards.append(f'<figure tabindex=0 data-src="img/{f}.png"><img loading=lazy src="img/{f}.png" alt="{html.escape(cap)}"><figcaption><b>{code}{i}</b> {html.escape(cap)}</figcaption></figure>')
    secs.append(f'<section id="{code}"><h2><span>{code}</span>{html.escape(titel)}</h2><p>{html.escape(sub)}</p><div class=grid>{"".join(cards)}</div></section>')
nav = ''.join(f'<a href="#{c}">{c} {html.escape(t)}</a>' for c, t, _, _ in G)
page = f'''<!DOCTYPE html><html lang=de><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Blown Cover Kontaktbogen</title>
<meta name="claude:search" content="Kontaktbogen aller Bildschirme einer Handy-Spiele-App als Raster aus Screenshots, gruppiert nach Start, Lobby, Spiel, Alarmen, Ende und Replay. Jedes Bild hat eine Nummer; Antippen vergrößert. Dient einer Design-Durchsicht.">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:wght@600;700&family=Inter:wght@400;500;600&display=swap">
<style>
:root{{--bg:#16181c;--panel:#1f2227;--line:#2d3138;--fg:#edece8;--mut:#9aa0a8;--ac:#e5484d;color-scheme:dark}}
body{{background:var(--bg);color:var(--fg);font:15px/1.5 Inter,system-ui,sans-serif;margin:0}}
header,main{{padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}}
header{{padding-block:28px 8px;max-width:1400px;margin:auto}}
h1{{font:700 32px/1.1 'Barlow Semi Condensed',sans-serif;margin:0 0 6px;text-wrap:balance}}
header p{{color:var(--mut);max-width:70ch;margin:6px 0}}
nav{{display:flex;flex-wrap:wrap;gap:6px;margin:16px 0 0}}nav a{{color:var(--fg);text-decoration:none;background:var(--panel);border:1px solid var(--line);border-radius:999px;padding:4px 11px;font-size:13px}}
main{{max-width:1400px;margin:auto;padding-block:8px 60px}}
section{{border-top:1px solid var(--line);padding-top:18px;margin-top:22px}}
h2{{font:700 22px 'Barlow Semi Condensed',sans-serif;margin:0;display:flex;gap:10px;align-items:center}}
h2 span{{background:var(--ac);color:#fff;border-radius:8px;padding:0 8px;font-size:17px}}
section>p{{color:var(--mut);margin:4px 0 12px}}
.grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:14px}}
figure{{margin:0;background:var(--panel);border:1px solid var(--line);border-radius:12px;overflow:hidden;cursor:zoom-in}}
figure img{{display:block;width:100%;aspect-ratio:390/810;object-fit:cover;object-position:top;background:#0f1114}}
figcaption{{padding:8px 10px;font-size:13px;color:var(--mut);min-width:0}}figcaption b{{color:var(--fg);margin-right:4px}}
#lb{{position:fixed;inset:0;background:rgba(0,0,0,.86);display:flex;align-items:center;justify-content:center;padding:max(16px,env(safe-area-inset-top,0px)) 16px;cursor:zoom-out}}
#lb[hidden]{{display:none}}#lb img{{max-height:92vh;max-width:100%;border-radius:12px}}#lb p{{position:absolute;bottom:max(14px,env(safe-area-inset-bottom,0px));left:0;right:0;text-align:center;margin:0;font-size:14px}}
</style></head><body>
<header><h1>Blown Cover · Kontaktbogen</h1>
<p>Alle Bildschirme der App vom 18.12., aus den Tests und mit Karte nachgestellt. Testszenen, keine echte Runde. Teils ohne Kartenkacheln (grau).</p>
<p>Schreib mir einfach die Nummer (z. B. <b>F2</b>, <b>H1</b>) und was sich falsch, überladen, unklar oder „janky“ anfühlt. Auch ein vages Gefühl hilft. Antippen vergrößert.</p>
<nav>{nav}</nav></header><main>{"".join(secs)}</main>
<div id=lb hidden><img alt=""><p></p></div>
<script>
const lb=document.getElementById('lb');
document.querySelectorAll('figure').forEach(f=>{{const o=()=>{{lb.querySelector('img').src=f.dataset.src;lb.querySelector('p').textContent=f.querySelector('figcaption').textContent;lb.hidden=false}};f.onclick=o;f.onkeydown=e=>{{if(e.key==='Enter')o()}}}});
lb.onclick=()=>lb.hidden=true;addEventListener('keydown',e=>{{if(e.key==='Escape')lb.hidden=true}});
</script></body></html>'''
open(Z + '/index.html', 'w', encoding='utf-8').write(page)
print(n, 'Bilder', '· fehlt:', fehlt)
