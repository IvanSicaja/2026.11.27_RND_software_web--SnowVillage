# Glossar – die wichtigsten Begriffe

> Offizielle Begriffe nach **ISTQB® Glossary** (englisch) mit kurzer deutscher Erklärung. Fett = am wichtigsten.

## Grundbegriffe

| Begriff | Bedeutung |
|---|---|
| **Test Basis** | Alles, woraus Tests abgeleitet werden – hier: `MASTER_requirements.xlsx`. |
| **Requirement** | Anforderung: was die Software können muss (z. B. REQ-05 Wetter). |
| **Acceptance Criteria** | Prüfbare Bedingungen, wann eine Anforderung erfüllt ist. |
| Test Condition | Ein prüfbarer Aspekt einer Anforderung („Wettertabelle hat 8 Zeilen“). |
| **Test Case** | Testfall: Vorbedingung + Schritte + Testdaten + **Expected Result**. |
| Test Procedure / Test Script | Reihenfolge der Schritte – manuell (Excel) oder automatisch (Code). |
| Test Suite | Sammlung von Testfällen (z. B. alle Robot-Tests). |
| Test Data | Eingaben und Daten für den Test (z. B. feste Wetterdaten). |
| **Expected Result** / **Actual Result** | Was passieren soll / was tatsächlich passiert. Unterschied = Abweichung. |
| Test Oracle | Quelle des erwarteten Ergebnisses (hier: die Abnahmekriterien). |
| **Error → Defect → Failure** | Menschlicher Irrtum → Fehler im Code (Bug) → sichtbarer Ausfall beim Ausführen. |
| Root Cause | Eigentliche Ursache eines Fehlers. |
| **Verification** / **Validation** | „Richtig gebaut?“ (gegen Spezifikation) / „Das Richtige gebaut?“ (gegen Kundenbedarf). |
| Static Testing | Prüfen ohne Ausführen (Review der Anforderungen, Code lesen). |
| Dynamic Testing | Prüfen durch Ausführen der Software (alle Tests in 02–05). |
| **Traceability** | Rückverfolgbarkeit: Anforderung ↔ Testfall ↔ Fehler (gleiche Nummer). |
| Test Coverage | Abdeckung: wie viel (z. B. wie viele Anforderungen) getestet ist. |
| Test Environment | Rechner, Browser, Server und Daten, in denen getestet wird. |
| Test Double (Mock, Stub) | Ersatz für einen echten Dienst (z. B. Wetterdienst) im Test. |

## V-Modell und Teststufen (Test Levels)

| Begriff | Bedeutung |
|---|---|
| **V-Model** | Sequenzielles Modell: jeder Entwicklungsstufe links steht eine Teststufe rechts gegenüber. |
| **Component Testing** (Unit Testing) | Einzelne Funktionen isoliert prüfen → `02_component-testing`. |
| **Integration Testing** | Zusammenspiel von Komponenten/Schnittstellen → `03_integration-testing`. |
| **System Testing** | Das ganze System gegen die Spezifikation → `04_system-testing`. |
| **Acceptance Testing** | Abnahme gegen die Anforderungen, oft mit dem Kunden → `05_acceptance-testing`. |
| UAT (User Acceptance Testing) | Abnahme durch echte Benutzer. |
| Entry / Exit Criteria | Wann eine Teststufe beginnen darf / wann sie fertig ist. |

## Testarten (Test Types)

| Begriff | Bedeutung |
|---|---|
| **Functional Testing** | Prüft, *was* das System tut (Funktionen). |
| **Non-functional Testing** | Prüft, *wie gut* (Ladezeit, Barrierefreiheit, Sicherheit, Bedienbarkeit). |
| Black-Box Testing | Testen ohne Blick in den Code (nur Ein-/Ausgaben). |
| White-Box Testing | Testen mit Kenntnis des Codes (Pfade, Zweige). |
| **Confirmation Testing** (Re-Testing) | Nach einer Fehlerbehebung: ist der Fehler wirklich weg? |
| **Regression Testing** | Nach jeder Änderung: geht noch alles, was vorher ging? |
| Smoke Test | Kurzer Grundtest: startet es überhaupt? (z. B. `/healthz`) |
| Exploratory Testing | Freies, erfahrungsbasiertes Testen ohne festes Skript. |

## Testverfahren (Test Techniques)

| Begriff | Bedeutung |
|---|---|
| Equivalence Partitioning | Eingaben in Gruppen teilen, aus jeder Gruppe einen Wert testen. |
| Boundary Value Analysis | Grenzwerte testen (genau 7 Tage, nicht 6 oder 8). |
| Decision Table Testing | Kombinationen von Bedingungen in einer Tabelle. |
| State Transition Testing | Zustände und Übergänge (Diashow läuft ↔ angehalten). |

## Agile, Scrum, Kanban

| Begriff | Bedeutung |
|---|---|
| **Agile** | Iterativ in kurzen Zyklen entwickeln, früh Feedback, Änderungen willkommen. |
| Whole-Team Approach | Qualität ist Aufgabe des ganzen Teams, nicht nur der Tester. |
| **Shift Left** | So früh wie möglich testen (schon Anforderungen prüfen). |
| **Scrum** | Agiles Rahmenwerk mit festen Rollen, Ereignissen und Artefakten. |
| Product Owner | Verantwortet *was* gebaut wird; pflegt das Product Backlog. |
| Scrum Master | Sorgt dafür, dass Scrum funktioniert; beseitigt Hindernisse. |
| Developers | Bauen und testen das Produkt (inkl. Tester). |
| **Sprint** | Fester Zeitraum (1–4 Wochen), an dessen Ende ein nutzbares **Increment** steht. |
| Product Backlog / Sprint Backlog | Geordnete Liste aller Anforderungen / Auswahl für den aktuellen Sprint. |
| **User Story** | Anforderung aus Nutzersicht: „Als … möchte ich …, damit …“ (Spalte in MASTER_requirements). |
| Daily Scrum · Sprint Planning · Sprint Review · Sprint Retrospective | Tägliche Abstimmung · Planung · Vorführung des Ergebnisses · Verbesserung der Arbeitsweise. |
| **Definition of Ready / Definition of Done** | Wann eine Story bereit zur Umsetzung ist / wann sie wirklich fertig ist (inkl. Tests). |
| **Kanban** | Arbeit als Karten auf einem Board (To Do → In Progress → Test → Done), Fluss statt Sprints. |
| WIP Limit | Höchstzahl gleichzeitig begonnener Aufgaben pro Spalte. |
| Lead Time / Cycle Time | Zeit vom Auftrag bis fertig / vom Arbeitsbeginn bis fertig. |
| **Test Pyramid** | Viele schnelle Komponententests unten, wenige langsame UI-Tests oben. |
| Testing Quadrants | 4 Felder: technik- vs. fachlich orientiert × team-unterstützend vs. produkt-kritisierend. |
| **TDD · BDD · ATDD** | Test zuerst schreiben (Test-Driven) · Verhalten in Alltagssprache, z. B. Gherkin (Behavior-Driven) · Abnahmetests zuerst (Acceptance Test-Driven). |
| CI/CD | Continuous Integration / Delivery: bei jeder Änderung automatisch bauen und testen. |

## Fehlermanagement (Defect Management)

| Begriff | Bedeutung |
|---|---|
| **Defect Report** | Fehlerbericht – Vorlage: [defect-report-template.md](defect-report-template.md), Blatt „Defects“. |
| Severity | Schwere der Auswirkung: Critical · Major · Minor · Trivial. |
| Priority | Dringlichkeit der Behebung (vom Product Owner festgelegt). |
| Defect Lifecycle | New → Open → Fixed → Retest → Closed (oder Rejected). |
