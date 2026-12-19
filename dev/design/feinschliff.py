# Feinschliff-Liste (19.12.): schneidet Ausschnitte aus den HD-Screenshots (dev/out/hd/<ansicht>.png, DSF=2, MAP=1)
# und baut eine Seite zum Abhaken (dev/out/feinschliff/index.html, Bilder eingebettet).
# Screenshots vorher: DSF=2 MAP=1 python3 dev/design/ansicht.py … bzw. das Snippet im CHANGELOG 171.
import base64, io, os, html
from PIL import Image
HD = os.path.join(os.path.dirname(__file__), '..', 'out', 'hd')
OUT = os.path.join(os.path.dirname(__file__), '..', 'out', 'feinschliff'); os.makedirs(OUT, exist_ok=True)

def crop(name, box):
    im = Image.open(os.path.join(HD, name + '.png')).convert('RGB')
    x0, y0, x1, y1 = [v * 2 for v in box]
    c = im.crop((x0, y0, x1, y1)); b = io.BytesIO(); c.save(b, 'JPEG', quality=82)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode(), (x1 - x0) // 2

# (Nummer, Gruppe, Titel, Befund, Vorschlag, [(Ansicht, Ausschnitt x0,y0,x1,y1 in CSS-px, Beschriftung)])
ITEMS = [
 ('A', 'Sprechblase verdeckt die Kartenleiste', 'Im Replay liegen Funk-Sprechblasen über den Knöpfen rechts (Statistik, Ereignisse). Antippen trifft dann die Blase.',
  'Kartenleiste immer oben; Sprechblasen, die darunter fallen, weichen nach links aus.', [('replay', (150, 225, 390, 345), 'Replay')]),
 ('A', 'Fehlender Abstand vor Farbpunkten', 'Statistik „Jäger“: „Manuel und●Sophie und●Anna“, der Punkt klebt am „und“.',
  'Abstand vor jedem Farbpunkt, wie bei den anderen Zeilen.', [('replayehrungen', (0, 682, 390, 745), 'Statistik im Replay')]),
 ('A', 'Testmodus-Balken verdeckt die Kopfleiste', 'Der lila Balken liegt über „Operation“ bzw. dem Logo. Im Testmodus arbeitest du dauernd damit.',
  'Balken als kleines Schild unten links über der Karte, Kopfleiste bleibt frei.', [('lobby', (0, 0, 390, 95), 'Lobby im Testmodus')]),
 ('A', 'Gelber Rahmen im Rückfrage-Fenster', 'Beim Öffnen von „Aufgeben?“ hat der rote Knopf einen gelben Rahmen (Tastatur-Fokus). Wirkt wie ein Fehler.',
  'Rahmen nur bei Tastaturbedienung zeigen, in neutralem Weiß.', [('rueckfrage', (0, 680, 390, 844), 'Aufgeben?')]),
 ('A', 'Teamname im Dock abgeschnitten', 'Mit drei oder mehr Symbolen: „Schattenkarte…“, darunter „Die Füchs…“.',
  'Symbole kleiner und enger, ab vier Symbolen ein „+n“-Knopf, damit der Name lesbar bleibt.', [('kopfgeldinformant', (0, 730, 390, 800), 'Kopfgeld, Hunter')]),
 ('A', 'Kennzahl im Kopfgeld-Ergebnis abgeschnitten', 'Unter „Fänge 1“ steht „Schattenkartell…“.',
  'Zweite Zeile darf umbrechen; oder kurz „bester: Schattenkartell“ über zwei Zeilen.', [('endekopfgeld', (0, 170, 390, 262), 'Ergebnis Kopfgeld')]),
 ('A', 'Abgeschnittene Leisten ohne Hinweis', 'Blickwinkel im Replay („Agentur Nord …“) und Lobby-Chips („Ping 3:“) laufen hart am Rand ab. Dass man wischen kann, sieht man nicht.',
  'Weicher Ausblendrand rechts an allen wischbaren Leisten.', [('replay', (0, 64, 390, 106), 'Replay'), ('lobby', (0, 724, 390, 772), 'Lobby')]),
 ('A', 'Etikett „Zentrum“ verdeckt den Host', 'Mitspieler in der Lobby sehen ein festes Etikett über der Zonenmitte, das Annas Marker überdeckt.',
  'Kein festes Etikett, Zonenmitte nur als kleines Kreuz; „Zentrum“ beim Antippen.', [('lobbygast', (120, 320, 280, 410), 'Lobby als Mitspieler')]),

 ('B', 'Vier verschiedene Blatt-Köpfe', 'Aufgaben: Symbol im Ring + große Schrift. Safehouse/Terminal: klein und normal. Lagebericht/Aufgeben: groß ohne Symbol. Chat: mit ×.',
  'Ein Kopf für alle Blätter: Symbol + Titel in der Display-Schrift wie bei den Lobby-Blättern, ohne ×, Ring weg.',
  [('aufgabenliste', (0, 440, 390, 500), 'Aufgaben'), ('blatt', (0, 555, 390, 605), 'Safehouse'), ('lagebericht', (0, 140, 390, 232), 'Lagebericht'), ('chat', (0, 140, 390, 240), 'Chat')]),
 ('B', 'Spieler-Blatt mit anderen Formen', 'In der Spielerreihe und auf der Karte: gefüllte Form mit Buchstabe. Im Spieler-Blatt: kleine Umrisse und Punkte.',
  'Im Spieler-Blatt dieselben Formen mit Buchstabe.', [('lobbyspieler', (0, 160, 390, 410), 'Spieler-Blatt'), ('lobby', (0, 680, 390, 728), 'Spielerreihe')]),
 ('B', 'Eigene Form im Dock weicht ab', 'Hider: gelber Punkt ohne Buchstabe (Karte: „L“ mit Ring). Zombie: blaues Dreieck ohne grünen Rand.',
  'Im Dock genau die eigene Kartenform.', [('hider', (0, 722, 390, 800), 'Hider'), ('zombie', (0, 722, 390, 800), 'Zombie')]),
 ('B', 'Zwei Schriften für Kartenüberschriften', '„Schrumpfen“, „Zone verlassen“, „Pings“ in der schmalen Display-Schrift, „Signal“, „Informanten“ in normaler fetter Schrift.',
  'Kartenüberschriften einheitlich normal fett; Display-Schrift nur für Blatttitel und Abschnitte („Fangen“, „Technik“).',
  [('lobbyzone', (0, 495, 390, 590), 'Zone'), ('lobbymehr', (0, 398, 390, 480), 'Mehr')]),
 ('B', 'Zwei Arten von Reitern', 'Lagebericht und Chat: Reiter mit Unterstrich. Kopfgeld-Aufgaben: Hider/Hunter als Kasten-Leiste wie die Dauer-Auswahl.',
  'Reiter (Seite wechseln) immer mit Unterstrich, Kästen nur für Werte (30/60/90/120).',
  [('kopfgeldaufgaben', (0, 525, 390, 580), 'Kopfgeld-Aufgaben'), ('lagebericht', (0, 170, 390, 232), 'Lagebericht')]),
 ('B', 'Gesperrter Knopf sieht aus wie ein normaler', '„Einchecken (noch 202 m)“ und „Hacken starten (noch 113 m)“ unterscheiden sich kaum von bedienbaren Knöpfen.',
  'Gesperrt = gestrichelter Rand, Entfernung als eigene kleine Zeile darunter.', [('blatt', (0, 665, 390, 790), 'Safehouse'), ('terminal', (0, 775, 390, 836), 'Terminal')]),

 ('C', 'Großbuchstaben-Etiketten', 'OPERATION, RESTZEIT/ZONE/PING, FANGMELDUNG, DEIN NAME, HIDER/HUNTER, „OPERATION … ERFOLGREICH“: gesperrte Versalien wirken schnell nach Vorlage.',
  'Normal geschrieben, klein und grau (wie „Startradius“). Kopfleiste im Spiel ausgenommen, wenn dir die so gefällt.',
  [('lobby', (0, 6, 390, 66), 'Lobby'), ('ende', (0, 20, 390, 120), 'Ergebnis'), ('start', (0, 628, 390, 700), 'Start')]),
 ('C', 'Startbildschirm', 'Oben nur Symbole (ⓘ, ▷), ohne Text schwer zu deuten. Die Karte zeigt halb Mitteleuropa, kein eigener Punkt.',
  '„So geht’s“ und „Replays“ als Text-Knöpfe; Karte auf die letzte bekannte Position (sonst Graz) mit eigenem Punkt.',
  [('start', (0, 10, 390, 64), 'Kopfleiste'), ('start', (0, 64, 390, 400), 'Karte')]),
 ('C', 'Leere Zustände', 'Leerer Chat: grauer Text mitten im Blatt. Leere Replay-Liste: Text oben, Knopf ganz unten.',
  'Kurzer Satz direkt mit der passenden Aktion darunter (Chat: Schnellnachrichten; Replays: „Datei öffnen“ gleich unter dem Text).',
  [('chat', (0, 250, 390, 300), 'Chat'), ('replayliste', (0, 150, 390, 300), 'Replays')]),
 ('C', '„Aufgeben“ wirkt deaktiviert', 'Im Lagebericht steht „Aufgeben“ als grauer Text am Blattende.',
  'Als roter Textknopf mit Symbol, klar als Aktion erkennbar (Rückfrage bleibt).', [('lagebericht', (0, 800, 390, 844), 'Lagebericht')]),
 ('C', 'Unruhiger Hintergrund im Ergebnis', 'Die Karte schimmert durch den Schleier, Straßennamen laufen hinter Kennzahlen und Knöpfen.',
  'Schleier dichter und leicht unscharf, damit das Ergebnis ruhig steht.', [('ende', (0, 0, 390, 560), 'Ergebnis')]),
 ('C', 'Werte im Fließtext springen', 'Antippbare Werte („5 Min“, „2 Min“) machen die Zeilen unterschiedlich hoch.',
  'Zeilenhöhe an die Wert-Chips anpassen, damit der Text gleichmäßig läuft.', [('lobbyzone', (0, 668, 390, 800), 'Zone verlassen')]),
 ('C', 'Viele Mittelpunkte „·“', 'Metazeilen sind fast überall mit „·“ verkettet (Replay-Kopf, Statistik, Dock, Zuschauer).',
  'Nur wo zwei gleichrangige Angaben stehen; sonst Satz („Lena, meiste Strecke“) oder zweite Zeile.',
  [('replayehrungen', (0, 180, 390, 260), 'Statistik'), ('zuschauer', (0, 780, 390, 844), 'Zuschauer')]),
]
GR = {'A': ('Klare Fehler', 'Würde ich beheben.'), 'B': ('Uneinheitlich', 'Dasselbe Element an zwei Stellen verschieden. Vorschlag: die Fassung, die bleiben soll.'), 'C': ('Geschmack', 'Ganz deine Entscheidung.')}

def build():
    rows = []; n = 0; last = None
    for g, t, bef, vor, shots in ITEMS:
        n += 1
        if g != last:
            rows.append(f'<h2 id="g{g}">{GR[g][0]}<small>{GR[g][1]}</small></h2>'); last = g
        figs = ''.join(f'<figure><img src="{crop(a, b)[0]}" alt="{html.escape(c)}" width="{crop(a, b)[1]}"><figcaption>{html.escape(c)}</figcaption></figure>' for a, b, c in shots)
        rows.append(f'''<article data-n="{n}"><label class=chk><input type=checkbox data-n="{n}"><span class=n>{n}</span><b>{html.escape(t)}</b></label>
<p class=bef>{html.escape(bef)}</p><p class=vor><span>Vorschlag</span>{html.escape(vor)}</p><div class=figs>{figs}</div></article>''')
    page = open(os.path.join(os.path.dirname(__file__), 'feinschliff_vorlage.html'), encoding='utf-8').read()
    open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(page.replace('<!--ITEMS-->', '\n'.join(rows)).replace('{{N}}', str(n)))
    print('Punkte:', n)

if __name__ == '__main__':
    build()
