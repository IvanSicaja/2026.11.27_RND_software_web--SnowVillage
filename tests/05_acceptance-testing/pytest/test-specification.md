# Testspezifikation – pytest (HTTP-Ebene)

Testobjekt: Website unter `BASE_URL` · Testdaten: feste Wetterdaten (`../test-data`) · Ebene: HTTP-Antwort + HTML, ohne Browser

| Test Case ID | Requirement | Testschritte (Act) | Expected Result (Assert) |
|---|---|---|---|
| PYT-01 | REQ-01 | GET `/` | Status 200 · `<title>` enthält „Steinbach“ · genau 1 `<h1>` = „Willkommen in Steinbach“ |
| PYT-02 | REQ-02 | GET `/`, Links in `#hauptnavigation` lesen, jeden Link abrufen | 6 Links in der Reihenfolge Entdecken, 360°, Galerie, Videos, Aktuelles, Anreise & Kontakt · jede Seite: Status 200 + `<h1>` |
| PYT-03 | REQ-03 | GET `/`, Sprachliste lesen; Link „English“ abrufen | 8 Sprachen in Eigenbezeichnung · Link = `/en` · `/en`: Status 200, `<html lang="en">`, Menü enthält „Gallery“ |
| PYT-04 | REQ-04 | GET `/`, Karussell lesen | 5 Elemente `[data-slide]` · Knopf `[data-carousel-toggle]` heisst „Diashow anhalten“ |
| PYT-05 | REQ-05 | GET `/api/wetter`; GET `/` | `today` mit Min./Max. · `forecast` = 7 Tage, je Min. ≤ Max. · Startseite enthält die Wettertabelle |
| PYT-06 | REQ-06 | GET `/ausflugsziele` | 4 Kategorien (Wandern, Laufen, Velo, Aussicht & Sehenswertes) · 14 Einträge · jeder mit Link „In Google Maps öffnen“ auf google.com/maps · Kartenbereich vorhanden |
| PYT-07 | REQ-07 | GET `/panorama` | 4 Ansichten Winter, Frühling, Sommer, Herbst · genau eine vorausgewählt |
| PYT-08 | REQ-08 | GET `/galerie` | 12 Bilder · Grossansicht (`<dialog>`) mit Knopf „Schliessen“ vorhanden |
| PYT-09 | REQ-09 | GET `/blog`, Link „Saisonstart am 12. Dezember“ abrufen | 4 Beiträge · Beitrag: Status 200, `<h1>` = Titel |
| PYT-10 | REQ-10 | GET `/gibt-es-nicht` | Status 404 · `<h1>` „Diese Seite gibt es nicht.“ · Link „Zur Startseite“ → `/` |
