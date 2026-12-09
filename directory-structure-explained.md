# Ordnerstruktur – was liegt wo?

```
2026.11.03_GitHub_PRJ_steinbach-website_SmartCodeACADEMY_Official/
│
│
├── .gitignore                                      # Dateien, die Git ignoriert (node_modules, Test-Ergebnisse, .env)
│
├── README.md                                       # Projektübersicht: Starten, Inhalte ändern, Testen
│
├── directory-structure-explained.md                # Diese Datei – erklärt jeden Ordner
│
├── draft_requirements_python-3.11.9.txt            # Python-Pakete für Hilfsskripte (Pillow); die Website selbst braucht nur Node.js
│
├── git_light.txt                                   # Die wichtigsten Git-Befehle für dieses Projekt
│
├── assets/                                         # Projekt-Ressourcen, die nicht direkt von der Website geladen werden (Quellen, Vorlagen)
│   │
│   ├── 01_media/                                   # Medien
│   │   │
│   │   ├── 01_icons                                # Logo / Favicon als Quelldatei (logo.svg)
│   │   ├── 02_figures                              # Screenshots (Handy, Wetter, 360°) + Übersicht der vier Jahreszeiten
│   │   ├── 03_sounds                               # Beschreibung der 5 Naturklänge + Spektrogramme (Dateien: main/web/public/audio)
│   │   ├── 04_videos                               # Eigene Rohvideos vor dem Hochladen auf YouTube (aktuell leer)
│   │   └── 05_ads                                  # Werbematerial: Teilen-Vorschaubild für Social Media (1200×630)
│   └── 02_3d-modeling                              # 3D-Modelle (aktuell leer)
│
├── bills                                           # Rechnungen: Domain, Hosting, Fotograf usw. (aktuell leer)
│
├── copyright                                       # Lizenzen von Drittanbietern, Bildnachweis (bildnachweis.md)
│
├── data                                            # INHALTE DER WEBSITE – hier wird bearbeitet, ohne zu programmieren
│   ├── site.json                                   #   Dorfname, Koordinaten, Karussell-Bilder, Texte, Dorfleben, Kontakt, Karten-Einstellungen
│   ├── media.json                                  #   360°-Panoramen (4 Jahreszeiten), Galerie, Videos, Ausflugsziele
│   ├── karte.geojson                               #   Routen (Wandern, Laufen, Velo) + Aussichtspunkte → "npm run karte" aus Google My Maps
│   ├── articles/                                   #   Blog-Artikel als Markdown (.md) – Übersetzungen: gleicher Name + .en.md, .zh.md …
│   ├── translations/                               #   Übersetzte Inhalte je Sprache: bs, en, zh, ru, es, fr, it (.json)
│   └── fotos/                                      #   Eigene Original-Fotos (galerie/, orte/, blog/) → "npm run bilder"
│
├── docs/                                           # Dokumentation
│   │
│   └── 01_skills-used/                             # Verwendete Technologien
│       │
│       └── skills.txt                              # Liste aller Technologien und Fähigkeiten
│
├── main                                            # QUELLCODE – ein Unterordner pro Plattform/Sprache
│   │
│   ├── python                                      # PC-Anwendung in Python (in diesem Projekt leer – nur Web)
│   ├── csharp                                      # PC-Anwendung in C# (in diesem Projekt leer – nur Web)
│   └── web                                         # WEBSITE (Node.js) – die ganze Anwendung dieses Projekts
│       ├── server.js                               #   Einstiegspunkt – startet die Website ("npm start")
│       ├── package.json                            #   Node.js-Pakete und Befehle (start, test:component … test:acceptance)
│       ├── src/                                    #   Server: Seiten-Vorlagen, Inhalte, Sprachen (i18n.js), Karte, Wetter, KML-Import
│       ├── locales/                                #   Oberflächentexte in 8 Sprachen (Menü, Knöpfe, Wetter …)
│       ├── public/                                 #   Ausgelieferte Dateien: CSS, JavaScript, Bilder, Panoramen, audio/ (Naturklänge)
│       └── scripts/                                #   Hilfsskripte: Karte importieren, Fotos umwandeln, 360° rendern, Naturklänge erzeugen
│
├── models/                                         # KI-Modelle (in diesem Projekt nicht verwendet)
│   │
│   ├── 01_downloaded                               # Heruntergeladene Modelle (leer)
│   └── 02_trained                                  # Selbst trainierte Modelle (leer)
│
├── notebooks                                       # Jupyter-Notebooks (aktuell leer)
│
├── publish                                         # FERTIGE VERSIONEN zum Veröffentlichen – gleiche Aufteilung wie main/
│   ├── python-windows                              # Windows-Version der Python-Anwendung (in diesem Projekt leer)
│   ├── csharp-windows                              # Windows-Version der C#-Anwendung (in diesem Projekt leer)
│   └── web                                         # Freigegebene Website-Versionen (z. B. ZIP für den Server)
│
├── tests                                           # TESTS nach dem V-Modell (ISTQB) – Einstieg: tests/README.md
│   ├── README.md                                   #   20 % Grundlagen: 7 Grundsätze, V-Modell, Testprozess, alle Befehle
│   ├── 00_test-management/                         #   Test Plan, Test Completion Report, Defect-Report-Vorlage, Glossar (ISTQB/Agile/Scrum/Kanban)
│   ├── 01_test-basis/                              #   MASTER_requirements.xlsx (10 Anforderungen) + MASTER_test-specification.xlsx (manuell)
│   ├── 02_component-testing/node-test/             #   Komponententests (node:test) + fixtures/ (KML, GPX)
│   ├── 03_integration-testing/node-test/           #   Integrationstests: Server, Seiten, 8 Sprachen (node:test)
│   ├── 04_system-testing/playwright/               #   Systemtests im Browser, Handy + Computer, Barrierefreiheit (Playwright + axe)
│   ├── 05_acceptance-testing/                      #   Abnahmetests REQ-01…10, jedes Werkzeug unabhängig mit eigener Testspezifikation:
│   │   ├── pytest/                                 #     HTTP-Ebene ohne Browser (Python)
│   │   ├── playwright/                             #     Browser, JavaScript (eigenes npm-Projekt)
│   │   ├── selenium/                               #     Browser, Python + unittest
│   │   ├── robot-framework/                        #     Browser, Schlüsselwörter (SeleniumLibrary)
│   │   ├── gherkin/                                #     BDD-Szenarien auf Deutsch (behave + Playwright für Python)
│   │   ├── test-data/                              #     feste Wetterdaten für reproduzierbare Tests
│   │   ├── start_server.py                         #     Website mit Testdaten starten (für manuelle Tests / einzelne Werkzeuge)
│   │   └── run_all.py                              #     alle 5 Werkzeuge nacheinander ausführen
│   └── package.json                                #   Markiert die Node-Tests als ES-Module (Pakete kommen aus main/web/)
│
└── viz/                                            # Visualisierungen
    │
    ├── 01_mind-maps                                # Mind-Map der Website-Struktur (Mermaid, .mmd)
    └── 02_tableau                                  # Tableau-Arbeitsmappen (leer)
```

## Wo ändere ich was?

| Ich möchte … | Datei / Ordner |
|---|---|
| Koordinaten des Dorfes (Wetter + Karte) | `data/site.json` → `location` |
| Die 5 Bilder im Karussell ändern | `data/site.json` → `hero.slides` |
| Kartenansichten (Satellit, Karte, Gelände) | `data/site.json` → `map.tiles` (erste = Standard) |
| Routen & Aussichtspunkte ändern | Google My Maps → KML → in `main/web/`: `npm run karte -- datei.kml` |
| Texte, Kontakt, Öffnungszeiten ändern | `data/site.json` |
| Bilder, Videos, Panoramen, Ausflugsziele ändern | `data/media.json` |
| Einen Blog-Artikel schreiben | neue `.md`-Datei in `data/articles/` |
| Einen Artikel übersetzen | gleiche Datei mit Sprachkürzel, z. B. `…-saisonstart.fr.md` |
| Inhalte übersetzen | `data/translations/<sprache>.json` |
| Neue Anforderung testen | `tests/01_test-basis/MASTER_requirements.xlsx` + Testfall in `MASTER_test-specification.xlsx` |
| Manuell testen | `python tests/05_acceptance-testing/start_server.py` + Blatt „Test Cases“ |
| Menü-/Knopftexte einer Sprache | `main/web/locales/<sprache>.json` |
| Eigene Fotos einbauen | `data/fotos/…` → in `main/web/` `npm run bilder` |
| Naturklang eines Bildes ändern | `data/site.json` → `hero.slides[…].sound` / `soundLabel` |
| Dorfleben-Einträge | `data/site.json` → `village.items` (Startseite zeigt 3, `/dorfleben` alle) |
| Bildausschnitt im Karussell (Hoch-/Querformat) | `data/site.json` → `hero.slides[…].fokus` / `srcHochformat` |
| Die 5 Bilder / Text im Startbild | `data/site.json` → `hero.slides`, `intro.title` (Überschrift im Bild) |
| Eigenes 360°-Foto einbauen | JPG nach `main/web/public/images/panorama/` + Eintrag in `data/media.json` |
| Farben, Abstände, Ecken ändern | `main/web/public/css/style.css` (oben, Abschnitt `:root`) |
| Seitenaufbau ändern | `main/web/src/views.js` |
