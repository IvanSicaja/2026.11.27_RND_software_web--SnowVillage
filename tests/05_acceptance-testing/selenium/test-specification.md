# Testspezifikation – Selenium WebDriver (Browser, Python)

Testobjekt: Website unter `BASE_URL` · Browser: Chrome headless, 1280×900 · Testdaten: feste Wetterdaten
Hinweis: WebDriver kennt keine HTTP-Statuscodes – diese werden zusätzlich mit `urllib` abgefragt.

| Test Case ID | Requirement | Testschritte (Act) | Expected Result (Assert) |
|---|---|---|---|
| SEL-01 | REQ-01 | Status von `/` abfragen; `/` öffnen | 200 · Titel enthält „Steinbach“ · genau 1 `h1` = „Willkommen in Steinbach“ |
| SEL-02 | REQ-02 | Menütexte lesen; jeden Eintrag per Linktext anklicken | 6 Einträge in richtiger Reihenfolge · jede Zielseite: Status 200 + Überschrift |
| SEL-03 | REQ-03 | Sprachknopf klicken, Liste lesen, „English“ klicken | 8 Sprachen · URL = `/en` · `lang="en"` · Menü enthält „Gallery“ |
| SEL-04 | REQ-04 | `/` öffnen, Pause-Knopf klicken | 5 Bilder · Knopf vorher „Diashow anhalten“, nachher „Diashow starten“ |
| SEL-05 | REQ-05 | `/` öffnen, auf Wetterkarte warten | Wettertabelle mit 8 Zeilen · erste Zeile „Heute“ · jede Zeile hat Min.- und Max.-Wert in ° |
| SEL-06 | REQ-06 | `/ausflugsziele` öffnen, zur Karte scrollen | 4 Kategorien · 14 Einträge mit Google-Maps-Link · Karte `data-state="ready"` |
| SEL-07 | REQ-07 | `/panorama` öffnen, „Winter“, dann „Sommer“ klicken | 4 Ansichten · nach jedem Klick genau die gewählte markiert |
| SEL-08 | REQ-08 | `/galerie` öffnen, erstes Bild klicken, „Schliessen“ klicken | 12 Bilder · `<dialog>` geöffnet · danach geschlossen |
| SEL-09 | REQ-09 | `/blog` öffnen, Linktext „Saisonstart am 12. Dezember“ klicken | 4 Beiträge · URL `/blog/saisonstart` · `h1` = Titel |
| SEL-10 | REQ-10 | Status von `/gibt-es-nicht` abfragen, Seite öffnen, „Zur Startseite“ klicken | 404 · `h1` „Diese Seite gibt es nicht.“ · danach Startseite |
