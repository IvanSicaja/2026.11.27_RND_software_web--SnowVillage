# Selenium – Abnahmetests im Browser (Python)

**Was ist Selenium?** Der Klassiker und W3C-Standard für Browser-Automatisierung (WebDriver), für fast jede Sprache und jeden Browser.
**Hier:** Selenium mit Pythons eingebautem Test-Werkzeug **unittest** – bewusst *ohne* pytest, damit dieser Ordner völlig unabhängig ist.
Wichtig bei Selenium: **explizit warten** (`WebDriverWait`), bis ein Element bereit ist.

| Datei | Inhalt |
|---|---|
| `test-specification.md` | die 10 Testfälle SEL-01 … SEL-10 |
| `test_acceptance.py` | der Testcode (Klasse `AcceptanceTests`, ein Test pro Anforderung) |
| `requirements.txt` | benötigtes Paket |

```bash
pip install -r requirements.txt     # Google Chrome muss installiert sein; den Treiber lädt Selenium selbst
python ../start_server.py           # in einem zweiten Fenster, offen lassen
python -m unittest -v test_acceptance.py
python -m unittest -v test_acceptance.AcceptanceTests.test_sel_05_wetter   # nur einen Test
```
Browser sehen: Umgebungsvariable `HEADED=1` setzen (PowerShell: `$env:HEADED=1`).
