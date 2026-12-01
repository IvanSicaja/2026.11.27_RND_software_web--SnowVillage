# 04 · System Testing (Systemtest)

**Frage:** Funktioniert die *ganze Website* im echten Browser – auf Handy und Computer?
**Testbasis:** Systementwurf. **Wer:** Tester. **Art:** funktional und nicht-funktional (Layout, Barrierefreiheit, Ladezeit).

| Datei | Prüft |
|---|---|
| `playwright/e2e/site.spec.js` | Jede Seite, Menü, Karussell mit Naturklang, Wetter (Handy-Tabelle / Computer-Spalten), Karte, 360°, Galerie, Videos, Layout bei 320–2560 px, Barrierefreiheit (axe, WCAG 2.1 AA), ohne JavaScript, Sicherheit |
| `playwright/e2e/i18n.spec.js` | Sprachauswahl (Position, Bedienung, ohne JavaScript), alle 8 Sprachen fehlerfrei und barrierefrei |
| `playwright/e2e/mocks.js` | Ersetzt externe Dienste (Fotos, Kartenkacheln, YouTube, Wetter) durch lokale Daten – Tests laufen ohne Internet |
| `playwright/playwright.config.js` | 2 Geräte: Desktop Chrome + Pixel 7; startet den Server automatisch |

**Ausführen** (im Ordner `main/web`): `npm run test:system` (~5 Minuten, 212 Testläufe)
Fenster sehen: `npx playwright test -c ../../tests/04_system-testing/playwright/playwright.config.js --headed`
