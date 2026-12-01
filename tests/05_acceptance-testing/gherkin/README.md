# Gherkin – verhaltensgetriebene Abnahmetests (BDD) mit behave

**Was ist Gherkin?** Eine Sprache, in der man Tests als **Szenarien in Alltagssprache** schreibt – hier auf Deutsch:
`Angenommen` (Given, Ausgangslage) → `Wenn` (When, Aktion) → `Dann` (Then, erwartetes Ergebnis).
Kunde, Tester und Entwickler lesen dieselbe Datei (**BDD – Behavior-Driven Development**).
**behave** führt die Szenarien aus; jeder Satz ist mit Python-Code verbunden, der den Browser über **Playwright für Python** steuert.

| Datei | Inhalt |
|---|---|
| `test-specification.md` | die 10 Szenarien BDD-01 … BDD-10 |
| `features/acceptance.feature` | **die Szenarien** (auf Deutsch, für alle lesbar) |
| `features/steps/steps.py` | Schrittdefinitionen: Satz → Python-Code |
| `features/environment.py` | Browser starten / beenden |
| `behave.ini` | Einstellungen (Sprache Deutsch) |

```bash
pip install -r requirements.txt
python -m playwright install chromium          # einmal: Browser herunterladen
python ../start_server.py                      # in einem zweiten Fenster, offen lassen
behave                                         # alle Szenarien
behave --tags=REQ-05                           # nur eine Anforderung
```
Neues Szenario? Einfach in `acceptance.feature` schreiben. Benutzt es nur vorhandene Sätze, ist **kein neuer Code** nötig.
