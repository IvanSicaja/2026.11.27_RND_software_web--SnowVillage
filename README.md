# Steinbach – Website für ein Skidorf

Minimalistisch, schnell, barrierefrei und **mobile first**. Schwarz-Weiss mit ruhigen Naturtönen (Schnee, Stein, Wasser, Holz, Metall), abgerundete Ecken, automatischer Dunkelmodus.

**Enthalten:** Bilder-Karussell mit Zoom und Naturklängen · Live-Temperatur mit 7-Tage-Vorschau · 360° in vier Jahreszeiten · Karte mit Wander-, Lauf- und Velorouten und Aussichtspunkten · Dorfleben & Tradition · Ausflugsziele · 360°-Panoramen · Galerie mit Vollbild · YouTube-Videos · Blog · Anreise & Kontakt · Impressum mit Bildnachweis · Sitemap · RSS-Feed

<img src="assets/01_media/02_figures/screenshot_handy_startseite.png" width="260" alt="Startseite auf dem Handy"> <img src="assets/01_media/02_figures/screenshot_handy_wetter-7-tage.png" width="260" alt="Wetter mit 7-Tage-Vorschau">

![360° in vier Jahreszeiten](assets/01_media/02_figures/360-jahreszeiten-uebersicht.jpg)

Welcher Ordner wofür ist: siehe [directory-structure-explained.md](directory-structure-explained.md).

**Aufbau nach Plattform:** Quellcode liegt in `main/`, fertige Versionen in `publish/` – jeweils ein Unterordner pro Plattform.
Dieses Projekt ist eine reine Website: alles liegt in `main/web/` (bzw. `publish/web/`); `main/python`, `main/csharp`,
`publish/python-windows` und `publish/csharp-windows` bleiben für PC-Anwendungen anderer Projekte leer.

```
main/                 publish/
├── python/  (leer)   ├── python-windows/  (leer)
├── csharp/  (leer)   ├── csharp-windows/  (leer)
└── web/     ← App    └── web/             ← freigegebene Website-Versionen
```

## Starten

Voraussetzung: Node.js 20 oder neuer. Alle Befehle im Ordner **`main/web/`** ausführen:

```bash
cd main/web
npm install
npm start          # http://localhost:3000
npm run dev        # mit automatischem Neustart bei Änderungen
```

Für den Live-Betrieb:

```bash
NODE_ENV=production PORT=3000 SITE_URL=https://www.ihr-dorf.ch npm start
```

`SITE_URL` ist für Sitemap, Teilen-Vorschau (Open Graph) und Suchmaschinen wichtig.

## Inhalte ändern – ohne Programmieren

Alles steht im Ordner `data/`:

| Datei | Inhalt |
|---|---|
| `data/site.json` | Dorfname, **Koordinaten (für Wetter & Karte)**, Karussell-Bilder, Texte, Zahlen, Dorfleben, Kontakt, Anreise |
| `data/media.json` | 360°-Panoramen, Galerie, Videos, Ausflugsziele |
| `data/karte.geojson` | Routen (Wandern, Laufen, Velo) und Aussichtspunkte für die Karte |
| `data/articles/*.md` | Blog-Beiträge (Übersetzungen: `*.en.md`, `*.zh.md` …) |
| `data/translations/<sprache>.json` | Übersetzte Texte für Seite, Medien und Karte |

## 8 Sprachen

Oben rechts – links neben dem Menü-Knopf, am Computer ganz rechts nach dem Menü – wählt man die Sprache:
**Bosanski, Deutsch, English, 中文, Русский, Español, Français, Italiano.** Die Auswahl sitzt auf Handy und Computer an derselben Stelle
und funktioniert auch ohne JavaScript.

- **Adressen:** Deutsch ohne Präfix (`/galerie`), alle anderen mit Sprachkürzel (`/en/galerie`, `/zh/galerie` …).
  Beim Wechsel bleibt man auf derselben Seite; alle Links bleiben in der gewählten Sprache. Keine Cookies.
- **Suchmaschinen:** `hreflang`-Verweise auf jeder Seite, Sitemap mit allen Sprachen, RSS-Feed pro Sprache (`/fr/blog/feed.xml`).
- **Wo stehen die Texte?**
  | Was | Datei |
  |---|---|
  | Menü, Knöpfe, Überschriften, Hinweise, Wettertexte | `main/web/locales/<sprache>.json` (alle 8 Dateien haben dieselben Schlüssel) |
  | Inhalte (Startbild, Dorfleben, Galerie, Orte, Anreise …) | `data/translations/<sprache>.json` – gleiche Struktur wie `site.json` / `media.json`, nur die Texte |
  | Routen auf der Karte | `data/translations/<sprache>.json` → `map` → deutscher Routenname als Schlüssel |
  | Blog-Beitrag | gleicher Dateiname + Kürzel, z. B. `2026-11-01-saisonstart.en.md` (Datum, Bild und Adresse übernimmt er vom deutschen Beitrag) |
- Fehlt eine Übersetzung, erscheint automatisch der deutsche Text – nichts geht kaputt. Ein Test meldet aber jede fehlende Übersetzung.
- Wochentage und Datum zeigt der Browser in der jeweiligen Sprache (Bosnisch notfalls mit den gleichlautenden kroatischen Namen).

### Zuerst: Koordinaten des Dorfes eintragen

In Google Maps mit der rechten Maustaste auf den Dorfplatz klicken → die erste Zeile (z. B. `46.60012, 8.20034`) anklicken, sie wird kopiert.
In `data/site.json` unter `location` eintragen:

```json
"location": { "lat": 46.60012, "lon": 8.20034, "label": "Steinbach" }
```

Danach zeigen **Temperatur** und **Karte** automatisch den richtigen Ort.

## Ein Layout für alle Bildschirme

Die Website sieht auf Handy, Tablet und Computer gleich aus (Handy-Layout als Vorlage). Einziger Unterschied:
**Karussell und 360°** sind auf dem Handy im **Hochformat 9:16**, ab 768 px Breite (oder Handy quer) im **Querformat 16:9**.
Das Karussell ist immer so breit wie alle anderen Abschnitte (gleicher Rand); ist der Bildschirm niedriger als das Bild,
wird es oben/unten etwas zugeschnitten. Das Wetter nutzt am Computer die ganze Breite (heute oben, 7 Tage als Spalten), am Handy bleibt es eine Tabelle.

**Brauche ich zwei Fotos pro Bild?** Nein. Für Unsplash-Fotos wird automatisch der passende Ausschnitt erzeugt
(intelligenter Zuschnitt auf den interessantesten Bildteil). Für eigene Fotos in `data/site.json` → `hero.slides`:
- `"fokus": "40% 50%"` – der wichtigste Bildpunkt (waagrecht, senkrecht) bleibt beim Zuschnitt sichtbar
- `"srcHochformat": "…"` – optional ein eigenes Hochformat-Foto fürs Handy (z. B. vom Handy aufgenommen)

## Startbild: Karussell mit Naturklängen

- 5 Bilder wechseln alle 6 Sekunden und **zoomen langsam hinein**. Der Balken des aktuellen Bildes füllt sich wie ein
  Ladebalken; ist er voll, kommt das nächste Bild. Die Diashow läuft weiter, auch wenn die Maus über dem Bild ist –
  anhalten mit dem Pause-Knopf (bzw. automatisch beim Runterscrollen).
- **Auf allen Bildschirmen gleich (Handy-Layout):** Im Bild stehen nur Wetter, Fotonachweis und „Willkommen in Steinbach“ –
  die Knöpfe *Entdecken* / *360° ansehen* und die Steuerleiste liegen **unter dem Bild**, damit das ganze Foto sichtbar ist.
- Eine **grosse Steuerleiste** (ganze Breite auf dem Handy, ~60 % der Bildbreite am Computer):
  Pause/Start, ein Balken pro Bild zum Antippen (zeigt auch den Fortschritt) und der **Lautsprecher-Knopf**.
- Jedes Bild hat einen **eigenen Naturklang** (Kirchenglocken & Vögel, Bergwind & Ski, Bergsee, Kaminfeuer, Meer & Möwen).
  **Ton ist standardmässig an.** Browser erlauben Ton erst nach der ersten Berührung der Seite – darum startet der Klang
  spätestens beim ersten Tippen/Klicken irgendwo auf der Seite (vorher steht unter der Leiste „Zum Anhören des Naturklangs einmal tippen“).
  Der Name des Klangs wird nicht angezeigt.
  Wer den Ton ausschaltet, bei dem bleibt er aus (im Browser gemerkt). Beim Bildwechsel wird weich übergeblendet.
- **Ruhe beim Lesen:** Scrollt man nach unten (Startbild nicht mehr sichtbar), pausieren Diashow und Klang weich.
  Zurück oben geht beides genau dort weiter, wo es angehalten hat. Ebenso, wenn der Browser-Tab im Hintergrund ist.
  Details: `assets/01_media/03_sounds/naturklaenge.md`.

## Wischbare Reihen

Ausflugsziele, 360°-Ansichten und Aktuelles: **eine Reihe mit 4 Karten, danach „Alle ansehen“**; Dorfleben & Tradition:
**3 Karten + „Alle ansehen“**. Sichtbar sind auf dem Tablet **2½**, am Computer **3½** Karten – die halbe Karte und der
Pfeil rechts zeigen, dass es weitergeht (die 360°-Reihe bleibt wie bisher).
Die **Galerie** ist ein Mosaik: am Computer links und rechts je 3 Querformate, in der Mitte 2 Hochformate; auf dem Handy
ein ruhiges 2-Spalten-Raster. Bei den **Videos** stehen 2 Videos und daneben „Alle Videos“. Oben rechts steht zusätzlich
der Link zur Übersicht. Die Reihen stehen auf allen Bildschirmen **in einer Linie**
zum seitlichen Scrollen (Wischen, Trackpad, Shift+Mausrad, Pfeiltasten oder die runden Blätter-Knöpfe am Computer). Am Ende jeder Reihe führt die Karte **„Alle ansehen“** (mit Foto im Hintergrund) zur Übersichtsseite
(`/ausflugsziele`, `/dorfleben`, `/panorama`, `/blog`). Seitliches Scrollen löst nie die „Zurück“-Geste des Browsers aus
und lässt die Seite nicht springen.

## Karte mit Routen – direkt aus Google Maps

**Kartenansicht:** Standard ist das **Satellitenbild** (Wald, Seen, Dächer – wie ein echtes Luftbild).
Über das **Ebenen-Symbol oben rechts** in der Karte wählen Besucher: *Satellit*, *Satellit mit Beschriftung*
(Strassen und Ortsnamen), *Karte* oder *Gelände*. Die Wahl wird im Browser gemerkt.
Satellitenbilder: Esri World Imagery (ohne Schlüssel nutzbar, Quellenangabe in der Karte). Für eine offizielle,
kommerzielle Website empfiehlt Esri ein kostenloses Konto auf der ArcGIS Location Platform. Die Reihenfolge und die
Ansichten stehen in `data/site.json` → `map.tiles` (die erste ist der Standard).

Die Website hat eine eigene, schnelle Karte mit vier Kategorien, die Besucher ein- und ausblenden können:
**Wandern · Laufen · Velo · Aussicht & Sehenswertes**. Jede Route hat einen Knopf „In Google Maps öffnen“ –
damit startet auf dem Handy direkt die Navigation zum Startpunkt.

Ein Google-API-Schlüssel ist **nicht nötig** und es entstehen **keine Kosten**.

### So kommen die Routen aus Google in die Website

1. **[Google My Maps](https://www.google.com/maps/d/) öffnen** → „Neue Karte erstellen“.
2. **Vier Ebenen anlegen** und genau so benennen: `Wandern`, `Laufen`, `Velo`, `Aussicht`
   (auch „Wanderwege“, „Bike“, „Sehenswürdigkeiten“ usw. werden erkannt).
3. In jeder Ebene **Linien zeichnen** (Routen) bzw. **Markierungen setzen** (Aussichtspunkte, Kirche, Fussballplatz …).
   Name und Beschreibung eintragen – sie erscheinen später in der Website.
   *Tipp:* Fertige Touren aus Komoot, Strava oder Garmin lassen sich als GPX in eine Ebene importieren.
4. Menü **⋮ → „In KML/KMZ exportieren“** → Häkchen bei **„Als KML-Datei exportieren (statt KMZ)“** → Download.
5. Im Ordner `main/web/`:

   ```bash
   npm run karte -- C:\Users\Name\Downloads\Steinbach.kml
   ```

   Fertig – Seite neu laden. Die alte Karte wird automatisch als `data/karte.backup.geojson` gesichert.

Einzelne GPS-Touren direkt hinzufügen:

```bash
npm run karte -- morgenrunde.gpx --kategorie laufen --hinzufuegen
```

### Google Maps direkt in der Website

Über der Karte gibt es den Umschalter **„Unsere Karte / Google Maps“**. „Google Maps“ zeigt sofort das Dorf in
Google Maps (Satellit) – ohne Schlüssel, ohne Kosten. Mit `"defaultView": "google"` in `data/site.json` → `map`
erscheint Google Maps zuerst.

### Eigene Routen in Google Maps zeigen (optional)

In Google My Maps: **Teilen** → „Jeder mit dem Link kann ansehen“. In der Adresse steht `mid=XXXXXXXX`.
Diese Zeichen in `data/site.json` unter `map.googleMyMapsId` eintragen. Der Umschalter „Google Maps“ zeigt dann
diese Karte mit allen eigenen Routen und Punkten.

## Wetter: heute und die nächsten 7 Tage

Oben links im Startbild steht die aktuelle Temperatur. Im Bereich unter den Zahlen zeigt die Wetterkarte
Temperatur, Wetter, gefühlte Temperatur und Wind – und darunter eine **klare Tabelle für heute und die nächsten 7 Tage**:
Tag + Datum, Wetter (Symbol, Text, Niederschlag oder Neuschnee in cm), **Min.** und **Max.**

Die Daten kommen von [Open-Meteo](https://open-meteo.com) für die Koordinaten in `data/site.json`.
Der Server fragt höchstens alle 10 Minuten ab und speichert das Ergebnis – die Website bleibt schnell, auch bei vielen Besuchern.
Fällt der Wetterdienst aus, wird der Wetterbereich einfach ausgeblendet.

**Am Computer (ab 960 px)** nutzt die Wetterkarte die ganze Breite: oben das aktuelle Wetter mit Kennzahlen nebeneinander,
darunter **heute** gross über die ganze Zeile und die **nächsten 7 Tage als 7 Spalten** (Wochentag, Datum, Wetter, Min./Max.).
Auf Handy und Tablet bleibt die Tabelle mit einer Zeile pro Tag.

> Open-Meteo ist für nicht-kommerzielle Nutzung kostenlos. Für eine offizielle Tourismus-Website ggf. ein günstiges [API-Abo](https://open-meteo.com/en/pricing) prüfen.

### Neuen Blog-Artikel schreiben

Neue Datei in `data/articles/` anlegen, z. B. `2026-12-20-weihnachtsmarkt.md`:

```markdown
---
title: Weihnachtsmarkt auf dem Dorfplatz
date: 2026-12-20
excerpt: Kurzer Text für die Übersicht.
image: /images/gallery/bild-04
category: Dorf
---

Hier steht der Text. **Fett**, Listen, [Links](/info) und ## Zwischentitel gehen alle.
```

Der Artikel erscheint sofort unter `/blog/weihnachtsmarkt` – kein Neustart nötig. Mit `draft: true` bleibt er unsichtbar.

### Fotos

Aktuell sind **Beispielfotos von Unsplash** eingebaut (Schnee, Bergsee, Holzhütten, Kirche, Advent, Akkordeon, Fussballplatz).
Sie werden direkt vom Unsplash-CDN in passender Grösse geladen. Ein Foto ersetzen: in `data/site.json` bzw. `data/media.json`
bei `src` / `image` eine andere Unsplash-Adresse (`https://images.unsplash.com/photo-…`) oder ein eigenes Foto eintragen.
Lädt ein Foto nicht, zeigt die Website automatisch ein Ersatzbild. Bildnachweis: `copyright/bildnachweis.md`.

Die **5 Bilder im Karussell** stehen in `data/site.json` unter `hero.slides`.

### Eigene Fotos

1. Fotos in `data/fotos/galerie`, `data/fotos/orte` oder `data/fotos/blog` legen
2. Im Ordner `main/web/`: `npm run bilder` – erzeugt automatisch schnelle WebP-Grössen
3. Den angezeigten Pfad (z. B. `/images/galerie-eigene/skilift`) in `data/media.json` eintragen

### 360° in vier Jahreszeiten

Der Rundblick zeigt denselben Ort in **Winter, Frühling, Sommer und Herbst**; beim Öffnen ist automatisch die aktuelle
Jahreszeit ausgewählt. Gewählt wird über Bildkarten; weitere 360°-Ansichten einfach in `data/media.json` → `panoramas`
ergänzen – sie erscheinen automatisch. Direktlink auf eine Ansicht: `/panorama?ansicht=sommer`. Die vier Panoramen sind **gerenderte Illustrationen** (keine Fotos), erzeugt mit
`main/web/scripts/panorama_jahreszeiten.py`. Sie sind Platzhalter, bis eigene 360°-Fotos vorhanden sind.

### Eigene 360°-Panoramen

Tipp: dasselbe 360°-Foto vom selben Standort viermal im Jahr aufnehmen und die vier Einträge in `data/media.json` → `panoramas` ersetzen.

Ein 360°-Foto im Format 2:1 (äquirektangular, so wie es die meisten 360°-Kameras und Handy-Apps speichern) als JPG nach `main/web/public/images/panorama/` kopieren und in `data/media.json` unter `panoramas` eintragen. Empfohlen: 6000 × 3000 Pixel, unter 8000 Pixel Breite (Handys).

### YouTube-Videos

In `data/media.json` unter `videos` die 11-stellige ID aus dem YouTube-Link eintragen
(`https://www.youtube.com/watch?v=`**`aqz-KE-bpKQ`**). Die Beispiel-Videos sind Platzhalter – bitte ersetzen.

## Technik

- **Node.js + Express 5**, serverseitig gerendert – kein Build-Schritt, sehr wenig JavaScript im Browser
- **Mobile first**: Grundgestaltung fürs Handy, grössere Bildschirme werden ergänzt
- **Leaflet** für die Karte (wird erst geladen, wenn man zur Karte scrollt), OpenStreetMap-Kartenbilder
- **Pannellum** für 360° (wird erst beim Klick geladen)
- Fotos über das **Unsplash-CDN** in AVIF/WebP, mit Ersatzbild bei Ausfall
- YouTube im **Datenschutzmodus** (`youtube-nocookie.com`), lädt erst beim Abspielen
- Schrift **Inter** vom eigenen Server, keine Cookies, kein Tracking
- Sicherheits-Header (CSP, Helmet), Gzip-Kompression, langes Caching mit Versionierung
- Funktioniert auch ohne JavaScript

Vollständige Liste: [docs/01_skills-used/skills.txt](docs/01_skills-used/skills.txt) · Lizenzen: [copyright/](copyright/third-party-licenses.md)

## Tests

Die Tests liegen in `tests/` und folgen dem **V-Modell nach ISTQB** – Einstieg für Einsteiger: [tests/README.md](tests/README.md).

| Ordner | Teststufe | Werkzeug |
|---|---|---|
| `tests/00_test-management` | Test Plan, Abschlussbericht, Glossar (ISTQB, Agile, Scrum, Kanban), Fehlerbericht-Vorlage | – |
| `tests/01_test-basis` | **MASTER_requirements.xlsx** (10 Anforderungen) + **MASTER_test-specification.xlsx** (manuelles Testen) | Excel |
| `tests/02_component-testing` | Komponententest | node:test |
| `tests/03_integration-testing` | Integrationstest | node:test |
| `tests/04_system-testing` | Systemtest (Handy + Computer) | Playwright + axe |
| `tests/05_acceptance-testing` | Abnahmetest der 10 Anforderungen, je unabhängig | pytest · Playwright · Selenium · Robot Framework · Gherkin |

```bash
cd main/web
npm test                    # Komponenten-, Integrations- und Systemtests
npm run test:component      # nur Komponententests
npm run test:integration    # nur Integrationstests
npm run test:system         # nur Systemtests (echte Browser)
npm run test:acceptance     # Abnahmetests mit allen 5 Werkzeugen (Python-Pakete siehe tests/05_acceptance-testing)
```

Für die Browser-Tests einmalig `npx playwright install chromium` ausführen (oder Google Chrome installiert haben).

Geprüft werden u. a.: **alle 8 Sprachen** (jede Seite in jeder Sprache, vollständige Übersetzungen, keine deutschen Reste, Sprachauswahl-Position auf Handy und Computer, Sprachwechsel bleibt auf derselben Seite, ohne JavaScript, Wetter/Karte/Karussell übersetzt, Barrierefreiheit pro Sprache), **Wetter am Computer** (heute über die ganze Zeile, 7 gleich breite Spalten bei 1024/1280/1920 px; Handy unverändert), **Startbild bei 11 Bildschirmgrössen von 320 bis 2560 px** (volle Breite, Überschrift im Bild), Ladebalken des Karussells, Galerie-Mosaik, Videos, Wetter zweispaltig, **Layout bei 390, 768, 1280 und 1920 px Breite** (eine Linie, max. 4 Karten + „Alle ansehen“), Bildformat 9:16/16:9 inkl. Drehen des Handys, Ton standardmässig an, **jeder Menüeintrag auf Handy und Desktop**, Zoom-in, Grösse der Steuerleiste, Pause beim Runterscrollen, Naturklänge (an/aus, Wechsel, Fehlerfall), wischbare Reihen mit „Alle ansehen“, Wettertabelle, alle Footer-Links, alle Seiten und Artikel, Aufbau des Startbilds, 7-Tage-Wetter, kaputte Bilder und Links, Barrierefreiheit (WCAG 2.1 AA), Handy-Menü, Karussell (automatisch, Punkte, Pause, Wischen), Wetter (inkl. Ausfall), Karte (Satellit als Standard, Ansicht wechseln und merken, Filter, Popups, Google-Links), KML/GPX-Import, 360°-Viewer, Lightbox, Video-Laden, Ersatzbilder, 404, Funktion ohne JavaScript, Sicherheits-Header, Ladezeit.
Externe Dienste (Fotos, Kartenbilder, Wetter, YouTube) werden in den Tests durch lokale Daten ersetzt – die Tests laufen auch ohne Internet.

## Platzhalter-Bilder neu erzeugen (optional, Python)

```bash
python -m pip install -r draft_requirements_python-3.11.9.txt
cd main/web
python scripts/panorama_jahreszeiten.py public/images/panorama   # 360° Winter/Frühling/Sommer/Herbst
python scripts/naturklaenge.py public/audio                       # Naturklänge (benötigt ffmpeg)
python scripts/platzhalter_bilder.py public/images               # übrige Platzhalter
```
