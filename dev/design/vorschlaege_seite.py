# Baut aus dev/out/vorschlaege/<name>_vorher|nachher.png die Auswahlseite dev/out/vorschlaege/index.html (Bilder eingebettet).
import base64, io, os, html
from PIL import Image
D = os.path.join(os.path.dirname(__file__), '..', 'out', 'vorschlaege')

def img(n):
    im = Image.open(os.path.join(D, n + '.png')).convert('RGB'); im = im.resize((585, round(im.height * 585 / im.width)))
    b = io.BytesIO(); im.save(b, 'JPEG', quality=80); return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()

V = [
 ('rundenkarte', 'Lobby: Rundenkarte statt wischbarer Chips',
  'Die Einstellungen stehen als Chips in einer Leiste, die man wischen muss. Ping, Aufgaben, Boni und Balancing sieht man erst danach.',
  'Sechs Kacheln auf einen Blick, je mit Wert. Ein Punkt markiert, was von Hand geändert wurde. Darunter der Balancing-Stand und „Mehr“. Mitspieler sehen dieselbe Karte, nur zum Lesen. Kostet etwa 60 px Karte.'),
 ('einladen', 'Einladen mit QR-Code',
  'Der Code steht klein oben, Kopieren geht nur über ein Symbol. Beim Treffen draußen tippt jeder den Code ab.',
  'Der Code oben wird zum Knopf „Einladen“. Er öffnet ein Blatt mit QR-Code, großem Code, „Link teilen“ und „Kopieren“. Die Kamera öffnet den Link direkt. Den QR-Code erzeugt die App selbst, ohne Netz.'),
 ('ergebnis', 'Ergebnis: wer überlebt hat, auf einen Blick',
  'Oben ein Kasten mit drei Zahlen, darunter ein grauer Balken „1 von 6 Wegen da“ und vier gleich schwere Knöpfe.',
  'Die Spielerformen stehen im Mittelpunkt: Freie leuchten, Gefangene sind blass mit Fangzeit, darunter die Hunter. Die Zahlen werden zur ruhigen Zeile, die Statistik zeigt einen Fortschritt. Knöpfe gestaffelt: Replay, dann Lobby und Alle Spieler, Speichern und Verlassen als Links. Kopfgeld und Zombie bekommen dasselbe mit Teams bzw. Horde.'),
 ('anzeige', 'Spielanzeige: Zone verständlich, nichts doppelt',
  '„500 m 2:37“ in der Zonen-Zelle erklärt sich nicht. Der Ping-Countdown steht oben und noch einmal im Dock.',
  'Oben „−55 m in 2:37“. Die Dock-Zeile zeigt, was sonst nirgends steht: offene Aufgaben und bereite Boni (Hunter: Fänge und Wartezeit, Kopfgeld: Platz).'),
 ('blickwinkel', 'Replay: Blickwinkel als eine Auswahl',
  'Unter dem Kopf liegt eine zweite Leiste mit allen Teams, rechts abgeschnitten, und sie verdeckt Karte.',
  'Eine Pille „Alle“ im Kopf öffnet die Auswahl als Blatt, mit Fangzahl je Team. Oben wird Karte frei. Am PC bleibt die Leiste, dort ist Platz.'),
]
REST = [
 ('Replay: eine Zeitleiste statt zwei', 'Übersicht und Lupe zu einer Leiste zusammenlegen, die man mit zwei Fingern zoomt. Spart Höhe, ist aber ein größerer Umbau der Lupe.'),
 ('Kopfgeld: Rangliste im Dock', 'Statt „Platz 1 · Die Füchse: 0“ eine kleine Reihe mit allen Teams und Fängen in Teamfarbe.'),
 ('Lobby für Mitspieler: „Bereit“', 'Statt „Warte auf Anna“ ein Bereit-Knopf, damit der Host sieht, wer startklar ist. Braucht ein neues DB-Feld.'),
 ('Zuschauer-Blatt ohne Legende', 'Den Erklärsatz („Aufgabe, Bonus, gefüllt = erledigt“) durch selbsterklärende Symbole mit Häkchen ersetzen.'),
 ('Dauer-Blatt', 'Kacheln und darunter derselbe Wert noch einmal als Regler. Den Regler nur unter „Andere Dauer“ zeigen.'),
 ('Startbildschirm', 'Ruhig und klar, braucht nichts. Möglich wäre ein kleiner Markenmoment, zum Beispiel eine Zone um deinen Punkt.'),
 ('Bewusst nicht angefasst', 'Briefing (Dossier-Stil), Fang-Alarm, Festsetzen und Spielstart wirken schon wie aus einem Guss.'),
]

def build():
    rows = []
    for i, (n, t, now, vor) in enumerate(V, 1):
        a, b = img(n + '_vorher'), img(n + '_nachher')
        rows.append(f'''<article data-n="{i}"><label class=chk><input type=checkbox data-n="{i}"><span class=n>{i}</span><b>{html.escape(t)}</b></label>
<p class=bef><span>Jetzt</span>{html.escape(now)}</p><p class=vor><span>Vorschlag</span>{html.escape(vor)}</p>
<div class=tg role=tablist><button role=tab class=on data-v=b>Vorschlag</button><button role=tab data-v=a>Jetzt</button></div>
<div class=pair><figure class=a><img src="{a}" alt="Jetzt: {html.escape(t)}"><figcaption>Jetzt</figcaption></figure><figure class=b><img src="{b}" alt="Vorschlag: {html.escape(t)}"><figcaption>Vorschlag</figcaption></figure></div></article>''')
    rest = ''.join(f'<li><b>{html.escape(t)}</b><span>{html.escape(x)}</span></li>' for t, x in REST)
    page = open(os.path.join(os.path.dirname(__file__), 'vorschlaege_vorlage.html'), encoding='utf-8').read()
    open(os.path.join(D, 'index.html'), 'w', encoding='utf-8').write(page.replace('<!--ITEMS-->', '\n'.join(rows)).replace('<!--REST-->', rest).replace('{{N}}', str(len(V))))
    print('ok', len(V))

if __name__ == '__main__':
    build()
