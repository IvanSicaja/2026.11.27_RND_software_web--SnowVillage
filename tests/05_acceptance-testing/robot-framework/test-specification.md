# Testspezifikation – Robot Framework + SeleniumLibrary

Testobjekt: Website unter `BASE_URL` · Browser: Chrome headless, 1280×900 · Testdaten: feste Wetterdaten · Tags: `REQ-01` … `REQ-10`

| Test Case ID | Requirement | Schlüsselwörter (Act) | Expected Result (Assert) |
|---|---|---|---|
| RF-01 | REQ-01 | HTTP Status Sollte Sein · Seite Öffnen `/` | 200 · Titel enthält „Steinbach“ · genau 1 `h1` = „Willkommen in Steinbach“ |
| RF-02 | REQ-02 | Texte Aller Elemente · FOR jeder Eintrag: Click Link | Liste = 6 Menüeinträge · jede Zielseite hat `h1` und Status 200 |
| RF-03 | REQ-03 | Click Element `.lang-btn` · Click Element English | 8 Sprachen · Adresse `/en` · `lang="en"` · Link „Gallery“ im Menü |
| RF-04 | REQ-04 | Sicher Klicken Pause-Knopf | 5 Bilder · Knopf vorher „Diashow anhalten“, nachher „Diashow starten“ |
| RF-05 | REQ-05 | Anzahl Vorschautage · Seite Öffnen `/` | Schnittstelle: 7 Tage mit Min./Max. · Tabelle 8 Zeilen · Zeile „Heute“ |
| RF-06 | REQ-06 | Seite Öffnen `/ausflugsziele` · Karte ins Bild holen | 4 Kategorien · 14 Einträge · 14 Google-Maps-Links · Karte `data-state="ready"` |
| RF-07 | REQ-07 | Sicher Klicken Winter, dann Sommer | 4 Ansichten vorhanden · jeweils genau die gewählte `aria-pressed="true"` |
| RF-08 | REQ-08 | Sicher Klicken Bild · Sicher Klicken Schliessen | 12 Bilder · `dialog[open]` erscheint · und verschwindet wieder |
| RF-09 | REQ-09 | Click Link „Saisonstart am 12. Dezember“ | 4 Beiträge · Adresse `/blog/saisonstart` · `h1` = Titel |
| RF-10 | REQ-10 | HTTP Status Sollte Sein · Click Link „Zur Startseite“ | 404 · `h1` „Diese Seite gibt es nicht.“ · Startseite erscheint |
