# 02 · Component Testing (Komponententest, „Unit Test“)

**Frage:** Funktioniert jedes Teil *für sich allein* richtig?
**Testbasis:** Komponenten-Entwurf (Code in `main/web/src`). **Wer:** Entwickler. **Art:** White-Box, sehr schnell.

| Datei | Prüft |
|---|---|
| `node-test/content.test.js` | Blog-Artikel lesen (Front Matter, Adresse, Lesezeit), HTML-Escaping (Schutz vor Schadcode) |
| `node-test/map-weather.test.js` | Kartendaten, Routenlänge, KML/GPX-Import aus Google My Maps, Wetterdaten-Umwandlung und Zwischenspeicher |
| `node-test/fixtures/` | Testdaten (Beispiel-KML und -GPX) |

**Ausführen** (im Ordner `main/web`): `npm run test:component`
Werkzeug: der in Node.js eingebaute Test-Runner `node:test` – keine Installation nötig.
