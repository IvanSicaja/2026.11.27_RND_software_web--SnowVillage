# Robot Framework – schlüsselwortgetriebene Abnahmetests

**Was ist Robot Framework?** Ein Test-Werkzeug, bei dem Tests aus **Schlüsselwörtern** (Keywords) bestehen – sie lesen sich fast wie Sätze und sind auch für Nicht-Programmierer verständlich. Den Browser steuert die **SeleniumLibrary**.

| Datei | Inhalt |
|---|---|
| `test-specification.md` | die 10 Testfälle RF-01 … RF-10 |
| `acceptance.robot` | Tests: *Settings* (Bibliotheken) · *Variables* · *Test Cases* · *Keywords* (eigene Schlüsselwörter) |
| `RequestsHelper.py` | 2 eigene Schlüsselwörter ohne Browser: HTTP-Status, Wetter-Schnittstelle |
| `requirements.txt` | benötigte Pakete |

```bash
pip install -r requirements.txt
python ../start_server.py                      # in einem zweiten Fenster, offen lassen
robot --outputdir results acceptance.robot     # alle Tests
robot --outputdir results --include REQ-05 acceptance.robot     # nur eine Anforderung
robot --outputdir results --variable HEADED:True acceptance.robot   # Browser sehen
```
Danach `results/report.html` im Browser öffnen – übersichtlicher Bericht mit jedem Schritt.
