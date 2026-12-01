# Playwright – Abnahmetests im Browser (JavaScript)

**Was ist Playwright?** Modernes Werkzeug von Microsoft für Browser-Tests. Es **wartet automatisch**, bis Elemente bereit sind – dadurch sehr stabile Tests. Elemente findet man wie ein Mensch: über Rolle und Namen (`getByRole('link', { name: 'Galerie' })`).

| Datei | Inhalt |
|---|---|
| `test-specification.md` | die 10 Testfälle PW-01 … PW-10 |
| `tests/acceptance.spec.js` | der Testcode |
| `playwright.config.js` | Einstellungen (Adresse, Browser, Bildschirmgrösse 1280×900) |
| `package.json` | eigenes Projekt – unabhängig von der Website und den Systemtests |

```bash
npm install
npx playwright install chromium    # einmal: Browser herunterladen
python ../start_server.py          # in einem zweiten Fenster, offen lassen
npm test                           # alle Tests
npm run test:headed                # Browser dabei sehen
npm run report                     # HTML-Bericht öffnen (results/html)
```
Bei einem Fehler speichert Playwright Bildschirmfoto und Trace in `results/`.
