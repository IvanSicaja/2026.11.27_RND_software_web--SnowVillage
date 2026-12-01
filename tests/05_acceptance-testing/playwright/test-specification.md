# Testspezifikation – Playwright (Browser, JavaScript)

Testobjekt: Website unter `BASE_URL` · Browser: Chromium, 1280×900, Sprache de-CH · Testdaten: feste Wetterdaten

| Test Case ID | Requirement | Testschritte (Act) | Expected Result (Assert) |
|---|---|---|---|
| PW-01 | REQ-01 | `/` öffnen | Status 200 · Titel enthält „Steinbach“ · genau 1 `h1` = „Willkommen in Steinbach“ |
| PW-02 | REQ-02 | Menü „Hauptnavigation“ lesen; jeden Eintrag anklicken | 6 Einträge in richtiger Reihenfolge · jede Seite hat genau 1 `h1` und Status 200 |
| PW-03 | REQ-03 | Sprachknopf öffnen, „English“ wählen | 8 Sprachen angezeigt · URL endet auf `/en` · `lang="en"` · Menü „Main navigation“ zeigt „Gallery“ |
| PW-04 | REQ-04 | `/` öffnen, Knopf „Diashow anhalten“ klicken | 5 Bilder im Karussell · danach heisst der Knopf „Diashow starten“ |
| PW-05 | REQ-05 | `/api/wetter` abfragen; `/` öffnen | 7 Vorschautage, Min. ≤ Max. · Wettertabelle hat 8 Zeilen · erste Zeile „Heute“ |
| PW-06 | REQ-06 | `/ausflugsziele` öffnen, zur Karte scrollen | 4 Kategorien · 14 Einträge, jeder mit Google-Maps-Link · Karte meldet `data-state="ready"` |
| PW-07 | REQ-07 | `/panorama` öffnen, „Winter“, dann „Sommer“ klicken | 4 Ansichten in Reihenfolge · nach jedem Klick ist genau die gewählte markiert (`aria-pressed="true"`) |
| PW-08 | REQ-08 | `/galerie` öffnen, erstes Bild klicken, „Schliessen“ klicken | 12 Bilder · Grossansicht sichtbar · danach verborgen |
| PW-09 | REQ-09 | `/blog` öffnen, „Saisonstart am 12. Dezember“ klicken | 4 Beiträge · URL `/blog/saisonstart` · `h1` = Titel |
| PW-10 | REQ-10 | `/gibt-es-nicht` öffnen, „Zur Startseite“ klicken | Status 404 · `h1` „Diese Seite gibt es nicht.“ · danach Startseite |
