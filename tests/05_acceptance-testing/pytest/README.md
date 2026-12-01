# pytest – Abnahmetests auf HTTP-Ebene

**Was ist pytest?** Das verbreitetste Test-Werkzeug für Python. Ein Test ist eine normale Funktion `test_…()` mit `assert`.
**Hier:** Die Website wird wie von einem Programm abgerufen (`requests`) und das HTML geprüft (`BeautifulSoup`) – **ohne Browser**, darum sehr schnell (< 1 s).
Grenze: JavaScript läuft nicht – Klicks und Animationen prüfen die Browser-Werkzeuge.

| Datei | Inhalt |
|---|---|
| `test-specification.md` | die 10 Testfälle PYT-01 … PYT-10 |
| `test_acceptance.py` | der Testcode (ein Test pro Anforderung) |
| `conftest.py` | gemeinsame Hilfen (**Fixtures**): Adresse der Website, Seite abrufen |
| `pytest.ini` | Einstellungen |
| `requirements.txt` | benötigte Pakete |

```bash
pip install -r requirements.txt
python ../start_server.py          # in einem zweiten Fenster, offen lassen
python -m pytest                   # alle Tests
python -m pytest -k pyt_05         # nur einen Test
```
