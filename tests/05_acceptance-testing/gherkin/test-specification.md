# Testspezifikation – Gherkin (behave + Playwright für Python)

Testobjekt: Website unter `BASE_URL` · Browser: Chromium, 1280×900, de-CH · Testdaten: feste Wetterdaten
Die ausführbare Spezifikation steht in `features/acceptance.feature`; Tags `@REQ-xx @BDD-xx` verbinden sie mit den Anforderungen.

| Test Case ID | Requirement | Szenario | Angenommen / Wenn | Dann (Expected Result) |
|---|---|---|---|---|
| BDD-01 | REQ-01 | Startseite öffnen | Seite `/` öffnen | Status 200 · Titel „Steinbach“ · 1 `h1` „Willkommen in Steinbach“ |
| BDD-02 | REQ-02 | Alle Menüeinträge öffnen | auf `/` | 6 Einträge in Reihenfolge · jede Seite mit Hauptüberschrift |
| BDD-03 | REQ-03 | Sprache auf Englisch wechseln | Sprachauswahl öffnen, „English“ wählen | 8 Sprachen · Adresse `/en` · Sprache `en` · Menü „Gallery“ |
| BDD-04 | REQ-04 | Diashow anhalten | auf Pause-Knopf klicken | 5 Bilder · Knopf „Diashow anhalten“ → „Diashow starten“ |
| BDD-05 | REQ-05 | Wetter heute + 7 Tage | Schnittstelle abfragen, `/` öffnen | 7 Vorschautage mit Min./Max. · 8 Tabellenzeilen · „Heute“ |
| BDD-06 | REQ-06 | Karte mit Routen | `/ausflugsziele` öffnen | 4 Kategorien · 14 Einträge · 14 Google-Maps-Links · Karte geladen |
| BDD-07 | REQ-07 | 360°-Jahreszeit wählen | „Winter“, dann „Sommer“ wählen | 4 Jahreszeiten · jeweils nur die gewählte markiert |
| BDD-08 | REQ-08 | Galerie-Bild gross ansehen | Bild klicken, „Schliessen“ klicken | 12 Bilder · Grossansicht geöffnet · geschlossen |
| BDD-09 | REQ-09 | Blog-Beitrag öffnen | Link „Saisonstart am 12. Dezember“ klicken | 4 Beiträge · Adresse `/blog/saisonstart` · Überschrift = Titel |
| BDD-10 | REQ-10 | Unbekannte Adresse | `/gibt-es-nicht` öffnen, „Zur Startseite“ klicken | Status 404 · „Diese Seite gibt es nicht.“ · Adresse `/` |
