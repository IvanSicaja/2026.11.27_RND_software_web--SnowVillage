# 05 · Acceptance Testing (Abnahmetest)

**Frage:** Erfüllt die Website die **10 Anforderungen** des Kunden (`01_test-basis/MASTER_requirements.xlsx`)?
**Testbasis:** Anforderungen. **Art:** Black-Box (nur von aussen, wie ein Besucher).

Dieselben 10 Anforderungen werden mit **5 Werkzeugen** geprüft. Jedes Werkzeug hat seine **eigene Testspezifikation** und seinen **eigenen Code** – völlig unabhängig voneinander. So lernt man die Werkzeuge im direkten Vergleich kennen.

| Ordner | Werkzeug | Sprache | Wie getestet wird | Testfälle |
|---|---|---|---|---|
| [`pytest/`](pytest/) | **pytest** + requests | Python | HTTP-Ebene, **ohne Browser** – am schnellsten | PYT-01 … PYT-10 |
| [`playwright/`](playwright/) | **Playwright** | JavaScript | moderner Browser-Test, wartet automatisch | PW-01 … PW-10 |
| [`selenium/`](selenium/) | **Selenium WebDriver** + unittest | Python | klassischer Browser-Test (W3C-Standard) | SEL-01 … SEL-10 |
| [`robot-framework/`](robot-framework/) | **Robot Framework** + SeleniumLibrary | Schlüsselwörter | Tests lesen sich wie Sätze | RF-01 … RF-10 |
| [`gherkin/`](gherkin/) | **Gherkin** + behave | Deutsch (Gherkin) + Python | BDD: Szenarien auf Deutsch (Angenommen–Wenn–Dann) | BDD-01 … BDD-10 |

Gleiche Nummer = gleiche Anforderung: **PYT-05 = PW-05 = SEL-05 = RF-05 = BDD-05 = REQ-05**.

## Einmal installieren
```bash
# im Ordner tests/05_acceptance-testing
pip install -r pytest/requirements.txt -r selenium/requirements.txt -r robot-framework/requirements.txt -r gherkin/requirements.txt
python -m playwright install chromium          # Browser für Gherkin (Playwright für Python)
cd playwright && npm install && npx playwright install chromium && cd ..
```
Selenium und Robot Framework nutzen das installierte **Google Chrome**; den passenden Treiber lädt Selenium automatisch.

## Ausführen

**Alle 5 auf einmal** (startet und stoppt die Website selbst, Port 3100):
```bash
python run_all.py                     # oder im Ordner main/web: npm run test:acceptance
python run_all.py pytest gherkin      # nur ausgewählte
```

**Ein Werkzeug einzeln:** zuerst die Website starten, dann im jeweiligen Ordner den Befehl aus dessen README:
```bash
python start_server.py                # Website mit festen Wetterdaten auf http://localhost:3000 – offen lassen
```

## Einstellungen (Umgebungsvariablen, alle optional)
| Variable | Bedeutung | Standard |
|---|---|---|
| `BASE_URL` | Adresse der Website | `http://localhost:3000` |
| `HEADED=1` | Browserfenster sichtbar (zum Zuschauen) | unsichtbar (headless) |
| `CHROME_PATH` | eigener Chrome-Pfad | installiertes Chrome bzw. Playwright-Chromium |
| `CHROMEDRIVER` | eigener ChromeDriver (nur Selenium/Robot) | automatisch |

## Feste Testdaten
`test-data/open-meteo-response.json` – Wetter im Format von Open-Meteo. `start_server.py` übergibt die Datei per `WEATHER_FIXTURE` an den Server; so zeigt das Wetter bei jedem Test dasselbe (−4 °C, Schneefall, heute −8° / −1°). Ohne diese Variable holt die Website wie immer das echte Wetter.

## Aufbau jedes Tests – AAA
**Arrange** (Seite öffnen) → **Act** (klicken, wählen) → **Assert** (Ergebnis mit dem erwarteten Ergebnis vergleichen).
