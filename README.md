# karte.usem.drue

Portfolio für freie kartografische Arbeiten aus Zürich Wiedikon, online unter https://karte-usem-drue.ch.
Die Karten stammen von meinem gleichnamigen Instagram-Account: https://www.instagram.com/karte.usem.drue/

Gebaut mit HTML, CSS und JavaScript, ohne Abhängigkeiten.

## Struktur
* `index.html`: alle Inhalte, eine `<section class="map">` pro Karte
* `style.css`: Gestaltung, Farben und Schriften oben unter `:root`
* `script.js`: Intro, Einrasten beim Scrollen, Bilderkarussell und Popup
* `images/`: jedes Bild als WebP mit 800 und 1600 Pixel Breite (Seitenverhältnis 4:5)
* `fonts/`: Big Shoulders Display, frei lizenziert (siehe `OFL.txt`)

Das Intro läuft einmal pro Tab. Mit `#intro` am Ende der Adresse wird es immer gezeigt.

Nach Änderungen an `style.css` oder `script.js` in `index.html` die Nummer hinter `?v=` erhöhen, sonst zeigen Browser bis zu zehn Minuten oder länger die alte Fassung.
