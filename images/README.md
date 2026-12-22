# Eigene Fotos

Lege hier deine eigenen Bilder ab. Trage anschließend den relativen Pfad in `content/site.json` ein, zum Beispiel:

```json
"image": "images/hochzeit-01.jpg"
```

Galeriefotos liegen jeweils in einem eigenen Unterordner unter `gallery/`, zum Beispiel `gallery/hochzeiten/`. In `content/site.json` wird nur dieser Ordner eingetragen. Welche Bilder in der Galerie erscheinen, steht in der `index.json` im jeweiligen Ordner.

Die `index.json` wird von Hand gepflegt. Trage dort nur den Dateinamen ein, nicht den Ordnerpfad. Die Reihenfolge in `files` bestimmt die Reihenfolge in der Galerie:

```json
{
  "files": [
    "hochzeit-01.jpg",
    "hochzeit-02.jpg"
  ]
}
```

Wenn du ein Foto hinzufügst, lege es im Galerieordner ab und ergänze den Dateinamen in `files`. Beim Löschen eines Fotos entferne auch den entsprechenden Eintrag. Unterstützte Formate sind JPG, JPEG, PNG, WebP und AVIF.

Bitte verwende nur Bilder, für die du die nötigen Nutzungsrechte hast.
