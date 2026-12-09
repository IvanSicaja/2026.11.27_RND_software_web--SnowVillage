# Test Plan – Steinbach Website (Version 2.1.1)

> Nach ISTQB / ISO/IEC/IEEE 29119-3, auf das Wesentliche gekürzt. Ein Testplan beantwortet: **Was** wird **wie**, **womit**, **von wem** und **bis wann** getestet – und **wann ist es gut genug?**

## 1. Testobjekt (Test Object)
Die Website im Ordner `main/web` (Node.js-Server + Browser-Oberfläche) in 8 Sprachen, auf Handy und Computer.

## 2. Testziele (Test Objectives)
1. Nachweisen, dass alle 10 Anforderungen (REQ-01 … REQ-10) erfüllt sind (**Validation**).
2. Fehler finden, bevor Besucher sie finden (**Verification**).
3. Sicherstellen, dass Änderungen nichts kaputt machen (**Regression Testing**).

## 3. Umfang (Scope)
| Im Umfang (In Scope) | Nicht im Umfang (Out of Scope) |
|---|---|
| Funktionen der 10 Anforderungen | Lasttests mit tausenden Besuchern (Performance Testing) |
| Alle Seiten in 8 Sprachen | Penetrationstests (Security Testing durch Spezialisten) |
| Handy (Pixel 7) und Computer (1280 px) | Andere Browser als Chrome/Chromium |
| Barrierefreiheit WCAG 2.1 AA (automatisch, axe) | Externe Dienste selbst (Google Maps, YouTube, Unsplash) |

## 4. Teststufen und Vorgehen (Test Levels & Test Approach)

| Teststufe (Test Level) | Testbasis | Testart (Test Type) | Werkzeug | Ordner |
|---|---|---|---|---|
| Component Testing | Code-Entwurf | funktional, White-Box | Node.js `node:test` | `02_component-testing` |
| Integration Testing | Architektur | funktional, Schnittstellen | Node.js `node:test` | `03_integration-testing` |
| System Testing | Systementwurf | funktional + nicht-funktional (Layout, Barrierefreiheit, Ladezeit) | Playwright | `04_system-testing` |
| Acceptance Testing | **Anforderungen** | funktional, Black-Box | manuell (Excel) + pytest, Playwright, Selenium, Robot Framework, Gherkin | `05_acceptance-testing` |

**Testverfahren (Test Techniques):** Equivalence Partitioning (z. B. bekannte vs. unbekannte Adresse → REQ-10), Boundary Value Analysis (heute + genau 7 Tage → REQ-05), State Transition Testing (Diashow läuft ↔ angehalten → REQ-04), Experience-based Testing (Exploratory Testing bei manuellen Tests).

**Risikobasiert (Risk-based Testing):** Priorität „Must“ wird zuerst und mit allen Werkzeugen getestet.

## 5. Eingangs- und Endekriterien (Entry & Exit Criteria)
In Scrum heissen sie **Definition of Ready** (bereit zum Testen) und **Definition of Done** (fertig).

| Entry Criteria (Definition of Ready) | Exit Criteria (Definition of Done) |
|---|---|
| Anforderung hat ID und prüfbare Abnahmekriterien | 100 % der Testfälle ausgeführt |
| Website startet (`/healthz` antwortet) | 100 % der Must-Anforderungen bestanden |
| Testdaten vorhanden (`test-data/open-meteo-response.json`) | 0 offene Fehler mit Schweregrad Critical oder Major |
| | Alle automatisierten Tests grün, Test Completion Report geschrieben |

## 6. Testumgebung (Test Environment)
- Node.js ≥ 20, Python ≥ 3.10, Chrome (aktuell)
- Server mit festen Wetterdaten: `python tests/05_acceptance-testing/start_server.py` (Port 3000)
- Externe Dienste werden in den Systemtests durch lokale Daten ersetzt (**Test Double / Mock**) – Tests laufen auch ohne Internet.

## 7. Rollen (Roles)
| Rolle | Aufgabe |
|---|---|
| Test Manager | Plan, Überwachung, Abschlussbericht |
| Tester | Testfälle entwerfen, ausführen, Fehler melden |
| Developer | Komponenten-/Integrationstests, Fehler beheben |
| Product Owner (Kunde) | Anforderungen und Abnahme |

## 8. Risiken (Product & Project Risks)
| Risiko | Gegenmassnahme |
|---|---|
| Wetterdienst nicht erreichbar → Tests schwanken | feste Testdaten (WEATHER_FIXTURE) |
| Fehlerhafte Übersetzung | automatischer Test: alle Texte vorhanden, keine deutschen Reste |
| Browser-Update ändert Darstellung | Systemtests bei jeder Änderung (Regression) |

## 9. Ergebnisse (Test Deliverables)
Test Plan (dieses Dokument) · MASTER_requirements.xlsx · MASTER_test-specification.xlsx · automatisierte Tests in 02–05 · Fehlerberichte (Blatt „Defects“) · [Test Completion Report](test-completion-report.md)
