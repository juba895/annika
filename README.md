# Fotografie-Website

Eine kleine Website mit HTML, CSS und JavaScript – ohne Framework und ohne CMS.

## Inhalte ändern

Texte, Kategorien und Bildpfade stehen in [`content/site.json`](content/site.json). Die `index.html` enthält die lokalen Bilder zusätzlich als sichtbare HTML-Vorschau; beim Laden werden sie mit den Werten aus der JSON-Datei abgeglichen. Die JSON-Datei lässt sich mit einem Texteditor bearbeiten. Achte beim Ändern auf die Anführungszeichen und Kommas der JSON-Syntax.

Lege eigene Fotos in `images/` ab und trage den jeweiligen Pfad bei `image` ein, zum Beispiel `images/hochzeit-01.jpg`. Ein leerer Bildpfad zeigt stattdessen einen gestalteten Platzhalter. Das Logo und die aktuell verwendeten Fotos sind ebenfalls lokal in `images/` gespeichert.

Die Portfolio-Kategorien lassen sich wie der Instagram-Feed horizontal durchblättern. Die Pfeile, Scroll-/Wischgeste und Tastaturbedienung sind verfügbar. Jede Kategorie verweist in `content/site.json` nur auf ihren Galerie-Ordner. Die darin verwendeten Bilder stehen manuell in der `index.json` des jeweiligen Galerieordners. Beim Hinzufügen oder Entfernen eines Fotos muss auch diese Liste angepasst werden. Ein Klick auf das Vorschaubild öffnet die scrollbare Galerie; ihre Bilder werden erst beim Annähern an den sichtbaren Bereich nachgeladen. Einzelne Galeriebilder lassen sich anklicken und rahmenlos vergrößern. In der Einzelbild-Ansicht kann man per Wischgeste, Pfeiltasten oder Pfeilknöpfen zum nächsten Foto wechseln und danach an derselben Stelle in der Galerie fortfahren. Geschlossen wird die Galerie über das ×-Symbol, einen Klick neben den Dialog oder Escape.

Auf großen Bildschirmen zeigt eine Punktnavigation am rechten Rand die Kapitel an und führt direkt dorthin. Ihre Bezeichnungen und Zielabschnitte stehen in `content/site.json`; auf schmalen Displays wird sie ausgeblendet. Die mobile Hauptnavigation öffnet sich über den Menüknopf als seitliches Dialog-Menü. Es lässt sich über Schließen, Escape oder einen Navigationslink bedienen; die Beschriftungen stehen in `content/site.json`.

Der Instagram-Bereich ist ein eigenes, rahmenloses Carousel. Beitragslinks, Bildpfade und Alternativtexte stehen in `content/site.json`; die zugehörigen lokalen Fotos liegen in `images/instagram/`. Beim Hinzufügen eines Beitrags werden dort Bildpfad, Alternativtext und Instagram-Link ergänzt. Die Fotos aktualisieren sich nicht automatisch und laden beim Anzeigen nicht von Instagram. Instagram- und Facebook-Profil sind außerdem über beschriftete Icons im Footer erreichbar; die Facebook-Adresse und Screenreader-Beschriftungen stehen in `footerSocials`. Die Bilder lassen sich mit den seitlichen Pfeilen oder per Wisch-/Scrollgeste durchblättern.

Das Kontaktformular und die Empfängeradresse stehen in `content/site.json`. Name, Anlass und Nachricht sind Pflichtangaben; Wunschdatum, Wunschzeit, Ort, Personenzahl und „Wie hast du mich gefunden?“ sind optional. Eine E-Mail-Adresse für Rückfragen wird nicht abgefragt; falls eine Antwort gewünscht ist, muss sie in der Nachricht angegeben werden. Der Klartext-Entwurf hebt die Feldnamen in Großbuchstaben hervor und trennt die Nachricht optisch ab. Beim Absenden öffnet sich ein vorausgefüllter E-Mail-Entwurf im Mailprogramm; die absendende Person muss die E-Mail dort noch verschicken. Für automatischen Versand wäre ein zusätzlicher Formular-Dienst oder ein Backend nötig.

Die Impressum-Seite ist unter `impressum.html` erreichbar. Ihre Angaben und die eigenständig formulierten Kurztexte zu Haftung, Urheberrecht und Datenschutz liegen im Abschnitt `imprint` in `content/site.json`. Die Texte sind keine Rechtsberatung und sollten vor einer Veröffentlichung geprüft und an die tatsächlichen Abläufe und den Hosting-Anbieter angepasst werden. Auch die vollständige Geschäftsanschrift sollte ergänzt werden; die Referenzseite nennt nur Postleitzahl und Ort.

## Lokal ansehen

Öffne im Projektordner ein Terminal und starte einen lokalen Webserver, zum Beispiel:

```sh
python3 -m http.server 8000
```

Rufe dann `http://localhost:8000` im Browser auf. Ein Server ist nötig, damit der Browser die separate Inhaltsdatei laden kann.

## Projektstruktur

- `index.html` – Seitenstruktur
- `css/style.css` – Gestaltung und responsive Layouts
- `js/main.js` – lädt Inhalte aus der JSON-Datei und richtet die Website ein
- `js/instagram.js` – rendert das lokale Instagram-Foto-Carousel
- `content/site.json` – bearbeitbare Website-Inhalte
- `images/` – eigene Fotos
- `images/instagram/` – Fotos für das manuell gepflegte Instagram-Carousel
- `images/gallery/` – Portfolio-Fotos und manuell gepflegte `index.json`-Dateilisten
