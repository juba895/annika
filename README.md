# Fotografie-Website

Eine kleine Website mit HTML, CSS und JavaScript – ohne Framework und ohne CMS.

## Inhalte ändern

Texte, Kategorien und die maßgeblichen Bildpfade stehen in [`content/site.json`](content/site.json). Die `index.html` enthält die lokalen Bilder zusätzlich als sichtbare HTML-Vorschau; beim Laden werden sie mit den Werten aus der JSON-Datei abgeglichen. Die JSON-Datei lässt sich mit einem Texteditor bearbeiten. Achte beim Ändern auf die Anführungszeichen und Kommas der JSON-Syntax.

Lege eigene Fotos in `images/` ab und trage den jeweiligen Pfad bei `image` ein, zum Beispiel `images/hochzeit-01.jpg`. Ein leerer Bildpfad zeigt stattdessen einen gestalteten Platzhalter. Das Logo und die aktuell verwendeten Fotos sind ebenfalls lokal in `images/` gespeichert.

Die Instagram-Profiladresse und die eingebetteten Beitragslinks stehen ebenfalls in `content/site.json`. Die Beiträge werden über das offizielle Instagram-Embed geladen. Dafür wird beim Seitenaufruf eine Verbindung zu Instagram hergestellt; Browser- oder Tracking-Schutz kann Einbettungen blockieren. Die Auswahl ist fest und aktualisiert sich nicht automatisch. Für andere oder neuere Beiträge müssen die URLs dort aktualisiert werden. Die horizontalen Karten lassen sich mit den seitlichen Pfeilen oder per Wisch-/Scrollgeste durchblättern; ihre Kartenflächen sind gleich hoch.

## Lokal ansehen

Öffne im Projektordner ein Terminal und starte einen lokalen Webserver, zum Beispiel:

```sh
python3 -m http.server 8000
```

Rufe dann `http://localhost:8000` im Browser auf. Ein Server ist nötig, damit der Browser die separate Inhaltsdatei laden kann.

## Projektstruktur

- `index.html` – Seitenstruktur
- `css/style.css` – Gestaltung und responsive Layouts
- `js/main.js` – lädt Inhalte aus der JSON-Datei
- `content/site.json` – bearbeitbare Website-Inhalte
- `images/` – eigene Fotos
