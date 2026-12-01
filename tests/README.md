# Tests – hier starten

> Dieser Ordner ist so gebaut, dass man **ohne Vorwissen** versteht, wie Software getestet wird.
> Die Begriffe sind die offiziellen Begriffe des **ISTQB® Certified Tester Foundation Level** (englisch, weil international so verwendet).
> **20 % Grundlagen auf dieser Seite → 80 % Verständnis für alles andere.**

---

## 1. Was ist Testen? (in 3 Sätzen)

**Testen** heisst: prüfen, ob die Software tut, was sie soll (**Verification** – „bauen wir es richtig?“)
und ob sie tut, was der Kunde wirklich braucht (**Validation** – „bauen wir das Richtige?“).
Ein Mensch macht einen **Error** (Irrtum) → im Code entsteht ein **Defect** (Fehler, „Bug“) → beim Ausführen zeigt er sich als **Failure** (Ausfall).
Tests finden Failures; die Ursache (Defect) behebt dann die Entwicklung.

## 2. Die 7 Grundsätze des Testens (ISTQB)

| # | Grundsatz | Was das hier bedeutet |
|---|---|---|
| 1 | **Testing shows the presence, not the absence of defects** | Grüne Tests = keine *bekannten* Fehler, nicht „fehlerfrei“. |
| 2 | **Exhaustive testing is impossible** | Man testet nicht alles, sondern das Wichtigste → 10 Anforderungen nach Priorität. |
| 3 | **Early testing saves time and money** (Shift Left) | Anforderungen werden schon vor dem Code geprüft (in der Excel-Datei). |
| 4 | **Defects cluster together** | Wo ein Fehler ist, sind oft weitere → dort genauer testen. |
| 5 | **Tests wear out** (Pesticide Paradox) | Immer gleiche Tests finden irgendwann nichts Neues → Tests regelmässig erweitern. |
| 6 | **Testing is context dependent** | Eine Dorf-Website testet man anders als ein Flugzeug. |
| 7 | **Absence-of-defects fallacy** | Fehlerfrei nützt nichts, wenn der Kunde etwas anderes braucht. |

## 3. Das V-Modell = die Ordnerstruktur

Links wird **geplant und gebaut**, rechts wird **getestet**. Jede Stufe rechts prüft die Stufe links auf gleicher Höhe.

```
  ENTWICKLUNG (links)                                    TEST (rechts)

  Anforderungen (Requirements)  ─────────────────▶  05_acceptance-testing   Abnahmetest   „Ist es das, was der Kunde will?“
      Systementwurf (System Design)  ────────────▶  04_system-testing       Systemtest    „Funktioniert das ganze System?“
          Architektur (Architecture)  ───────────▶  03_integration-testing  Integrationstest „Arbeiten die Teile zusammen?“
              Komponenten (Component Design)  ───▶  02_component-testing    Komponententest „Funktioniert jedes Teil allein?“
                          ╲                       ╱
                           ╲──── Code (main/web) ╱
```

| Ordner | Inhalt | Wer / womit |
|---|---|---|
| [`00_test-management/`](00_test-management/) | **Test Plan**, Abschlussbericht (**Test Completion Report**), Fehlerbericht-Vorlage, **Glossar** (ISTQB, Agile, Scrum, Kanban) | Testmanager |
| [`01_test-basis/`](01_test-basis/) | **MASTER_requirements.xlsx** (10 Anforderungen) + **MASTER_test-specification.xlsx** (manuelle Testfälle) | alle – hier fängt jeder Test an |
| [`02_component-testing/`](02_component-testing/) | Einzelne Funktionen ohne Server (Node.js `node:test`) | Entwickler |
| [`03_integration-testing/`](03_integration-testing/) | Server + Inhalte + Sprachen zusammen (Node.js `node:test`) | Entwickler |
| [`04_system-testing/`](04_system-testing/) | Die ganze Website im echten Browser, Handy + Computer (Playwright, 212 Testläufe) | Tester |
| [`05_acceptance-testing/`](05_acceptance-testing/) | Die 10 Anforderungen mit **5 unabhängigen Werkzeugen**: pytest · Playwright · Selenium · Robot Framework · Gherkin | Tester + Kunde |

## 4. Der Testprozess in 7 Schritten (ISTQB)

1. **Test Planning** – Was, wie, womit, bis wann? → `00_test-management/test-plan.md`
2. **Test Monitoring & Control** – Läuft alles nach Plan? → Blatt „Test Execution Summary“ in der Excel-Datei
3. **Test Analysis** – *Was* testen wir? Aus der **Test Basis** (Anforderungen) werden **Test Conditions**.
4. **Test Design** – *Wie* testen wir? Daraus werden **Test Cases** mit erwartetem Ergebnis.
5. **Test Implementation** – Testdaten, Umgebung, Automatisierung vorbereiten.
6. **Test Execution** – Tests ausführen, **Actual Result** mit **Expected Result** vergleichen, Fehler melden.
7. **Test Completion** – Abschlussbericht schreiben, Lehren ziehen → `00_test-management/test-completion-report.md`

## 5. Alles ausführen

Einmal vorbereiten: Node.js 20+ und Python 3.10+ installieren, dann im Ordner `main/web` → `npm install`.

| Was | Befehl (im Ordner `main/web`) | Dauer |
|---|---|---|
| Komponententests | `npm run test:component` | ~2 s |
| Integrationstests | `npm run test:integration` | ~5 s |
| Systemtests (Browser) | `npm run test:system` | ~5 min |
| Abnahmetests (alle 5 Werkzeuge) | `npm run test:acceptance` | ~1 min |
| Alles ausser Abnahme | `npm test` | ~5 min |

Für die Abnahmetests vorher einmal die Python-Pakete installieren (siehe [`05_acceptance-testing/README.md`](05_acceptance-testing/README.md)).
**Manuell testen:** `python tests/05_acceptance-testing/start_server.py` starten und die Excel-Datei `01_test-basis/MASTER_test-specification.xlsx` abarbeiten.

## 6. Rückverfolgbarkeit (Traceability) – der rote Faden

Jede Anforderung hat eine ID. Jeder Test trägt dieselbe Nummer – so sieht man sofort, was geprüft ist:

```
REQ-05 (Wetter)  →  TC-05 (manuell)  ·  PYT-05 (pytest)  ·  PW-05 (Playwright)  ·  SEL-05 (Selenium)  ·  RF-05 (Robot)  ·  BDD-05 (Gherkin)
```

Die vollständige Tabelle steht im Blatt **Traceability Matrix** der Datei `MASTER_test-specification.xlsx`.
