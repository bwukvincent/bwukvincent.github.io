# Bewerbungsseite

Statische Seite ohne Build-Schritt. `index.html` im Browser öffnen genügt.

- `index.html`: Texte auf Deutsch
- `en/index.html`: dieselbe Seite auf Englisch, Textänderungen immer in beiden Dateien machen
- `en/vorschau.jpg` und `vorschau.jpg`: Bild für geteilte Links, je Sprache
- `style.css`: Gestaltung
- `seite.js`: Schnur, Szene beim Scrollen und das alte System zum Wegwischen
- `demo.js`: klickbare Demo, alle Daten sind erfunden (Texte stehen als `tx('Deutsch', 'English')` nebeneinander, ebenso in `seite.js`)
- `board.js`: kleine Nachbildung von Applicanvas
- `baustelle.webp`: Foto bei „Zu mir“, ohne Metadaten
- `beton.webp`: Betonstruktur im Hintergrund, selbst erzeugt
- `icons-LIZENZ.txt`: Lizenz der Icons (Bootstrap Icons, MIT), die Icons selbst stehen in `index.html`
- `fonts/`: Schrift Archivo (Lizenz liegt bei), lokal eingebunden

Die Seite lädt nichts von anderen Servern. Mit `noindex` in `index.html` bittet sie Suchmaschinen, sie nicht aufzunehmen. Wer gefunden werden will, löscht die Zeile.

Webseite und Demo wurden mit Claude programmiert.
