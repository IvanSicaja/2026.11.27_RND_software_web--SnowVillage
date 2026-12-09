# Test Completion Report – Steinbach Website 2.1.1

> Abschlussbericht nach ISTQB (früher „Test Summary Report“): Was wurde getestet, mit welchem Ergebnis, und ist die Software freigabebereit?

| | |
|---|---|
| **Testobjekt** | Website `main/web`, Version 2.1.1 (8 Sprachen, Handy + Computer) |
| **Zeitraum** | 30.11.2026 (Version 2.1.0) · 08.12.2026 (Version 2.1.1) |
| **Testumgebung** | Linux, Node.js 22, Python 3.13, Google Chrome 158 (headless); frische Installation aus der ZIP-Datei |
| **Testbasis** | `01_test-basis/MASTER_requirements.xlsx` (REQ-01 … REQ-10) |

## 1. Ergebnis je Teststufe

Jede Stufe wurde **3-mal hintereinander** aus einer frischen Installation ausgeführt – alle 3 Durchläufe mit identischem Ergebnis:

| Teststufe (V-Modell) | Werkzeug | Testläufe | Passed | Failed |
|---|---|---|---|---|
| Component Testing | node:test | 21 | 21 | 0 |
| Integration Testing | node:test | 63 | 63 | 0 |
| System Testing | Playwright + axe (Desktop + Pixel 7) | 212 (29 gerätespezifisch übersprungen*) | 183 | 0 |
| Acceptance Testing | pytest | 10 | 10 | 0 |
| Acceptance Testing | Playwright | 10 | 10 | 0 |
| Acceptance Testing | Selenium | 10 | 10 | 0 |
| Acceptance Testing | Robot Framework | 10 | 10 | 0 |
| Acceptance Testing | Gherkin (behave) | 10 Szenarien / 51 Schritte | 10 | 0 |
| **Gesamt** | | **317 ausgeführt** | **317** | **0** |

\* *Übersprungen* heisst hier: ein Test gilt nur für Handy oder nur für Computer (z. B. „Handy-Menü“) und wird auf dem anderen Gerät bewusst nicht ausgeführt.

## 2. Anforderungsabdeckung (Requirements Coverage)

| Anforderung | Manuell | pytest | Playwright | Selenium | Robot | Gherkin | Status |
|---|---|---|---|---|---|---|---|
| REQ-01 Startseite | TC-01 | ✔ | ✔ | ✔ | ✔ | ✔ | **Verified** |
| REQ-02 Hauptmenü | TC-02 | ✔ | ✔ | ✔ | ✔ | ✔ | **Verified** |
| REQ-03 Sprachauswahl | TC-03 | ✔ | ✔ | ✔ | ✔ | ✔ | **Verified** |
| REQ-04 Bildkarussell | TC-04 | ✔ | ✔ | ✔ | ✔ | ✔ | **Verified** |
| REQ-05 Wetter | TC-05 | ✔ | ✔ | ✔ | ✔ | ✔ | **Verified** |
| REQ-06 Karte | TC-06 | ✔ | ✔ | ✔ | ✔ | ✔ | **Verified** |
| REQ-07 360°-Panorama | TC-07 | ✔ | ✔ | ✔ | ✔ | ✔ | **Verified** |
| REQ-08 Galerie | TC-08 | ✔ | ✔ | ✔ | ✔ | ✔ | **Verified** |
| REQ-09 Blog | TC-09 | ✔ | ✔ | ✔ | ✔ | ✔ | **Verified** |
| REQ-10 Fehlerseite | TC-10 | ✔ | ✔ | ✔ | ✔ | ✔ | **Verified** |

**Abdeckung: 10 von 10 Anforderungen (100 %)**, jede fünffach automatisiert. Die 10 manuellen Testfälle stehen bereit (Status „Not Run“, zur Ausführung durch das Testteam).

## 3. Wirksamkeit der Tests (Mutationsprobe)
Ein Test ist nur gut, wenn er Fehler auch **findet**. Deshalb wurde absichtlich ein Fehler eingebaut (Text der 404-Seite geändert):
**alle 5 Abnahme-Werkzeuge schlugen fehl – jeweils genau beim Testfall zu REQ-10.** Danach wurde der Originalzustand wiederhergestellt und erneut geprüft.

## 4. Fehler (Defects)
| Gefunden | Behoben | Offen |
|---|---|---|
| 0 Fehler in der Website | – | 0 |

**Version 2.1.1:** Mit Chrome 158 ist der sichtbare Bereich im unsichtbaren Modus (headless) kleiner. Dadurch lag ein Link knapp unter dem Bildrand, und SEL-09/RF-09 klickten wegen des weichen Scrollens ins Leere. Das war ein Fehler im **Testcode** (Klick ohne vorheriges Scrollen), nicht in der Website: Die Tests nutzen jetzt überall die Hilfe „sicher klicken“. Danach hat die Wiederholung (**Confirmation Testing**) bestanden, und alle anderen Tests haben als **Regression Testing** erneut bestanden.

Beim Schreiben der Tests gab es nur Fehler im *Testcode selbst* (z. B. Klick während weichem Scrollen bei Selenium) – sie wurden sofort behoben und betreffen die Website nicht.

## 5. Abweichungen vom Test Plan
- Nicht getestet (Out of Scope, siehe Test Plan): Lasttests, Penetrationstests, andere Browser als Chrome.
- Externe Dienste (Fotos, Karten, YouTube, Wetter) wurden in den Tests durch lokale Daten ersetzt.

## 6. Bewertung gegen die Endekriterien (Exit Criteria)
| Kriterium | Erfüllt |
|---|---|
| 100 % der Testfälle ausgeführt (automatisiert) | ✔ |
| 100 % der Must-Anforderungen bestanden | ✔ |
| 0 offene Fehler Critical/Major | ✔ |
| Alle automatisierten Tests grün (3 Durchläufe) | ✔ |

**Empfehlung: Freigabe (Release) von Version 2.1.1.** Nächster Schritt: manuelle Testfälle TC-01 … TC-10 ausführen (Exploratory Testing einplanen).
