# 01 · Test Basis – Anforderungen und manuelle Testfälle

Hier fängt jeder Test an. Zwei Excel-Dateien, die zusammengehören:

| Datei | Inhalt |
|---|---|
| **MASTER_requirements.xlsx** | Die 10 Anforderungen (**Requirements**) als User Story mit **Acceptance Criteria**, Priorität (MoSCoW) und Status. |
| **MASTER_test-specification.xlsx** | 10 manuelle **Test Cases** (je einer pro Anforderung) · **Traceability Matrix** · **Test Execution Summary** (rechnet automatisch) · **Defects** (Fehlerberichte). |

## Manuell testen in 5 Schritten
1. Website mit festen Testdaten starten: `python tests/05_acceptance-testing/start_server.py` → http://localhost:3000
2. `MASTER_test-specification.xlsx` öffnen, Blatt **Test Cases**.
3. Pro Zeile: **Preconditions** herstellen, **Test Steps** ausführen, **Actual Result** eintragen.
4. **Status** wählen: Passed · Failed · Blocked · Not Run – plus Tester und Datum.
5. Bei *Failed*: Fehler im Blatt **Defects** erfassen und die Defect-ID beim Testfall eintragen.

Gelb = Felder zum Ausfüllen. Die Zusammenfassung (Fortschritt, Erfolgsquote, offene Fehler) aktualisiert sich selbst.

## Die 10 Anforderungen
| ID | Anforderung | Priorität |
|---|---|---|
| REQ-01 | Startseite | Must |
| REQ-02 | Hauptmenü (6 Einträge) | Must |
| REQ-03 | Sprachauswahl (8 Sprachen) | Must |
| REQ-04 | Bildkarussell (5 Bilder, anhalten) | Should |
| REQ-05 | Wetter heute + 7 Tage | Must |
| REQ-06 | Karte mit 14 Routen + Google Maps | Should |
| REQ-07 | 360°-Panorama (4 Jahreszeiten) | Should |
| REQ-08 | Galerie mit Grossansicht | Should |
| REQ-09 | Blog (4 Beiträge) | Must |
| REQ-10 | Fehlerseite 404 | Must |

## Neue Anforderung hinzufügen
Neue Zeile in `MASTER_requirements.xlsx` (nächste ID, z. B. REQ-11) → passenden Testfall TC-11 in `MASTER_test-specification.xlsx` → Zeile in der Traceability Matrix → automatisierte Tests mit gleicher Nummer (PYT-11, PW-11 …).

`build_master_files.py` erzeugt beide Dateien neu aus einer gemeinsamen Quelle (nur nötig, wenn man sie komplett neu aufbauen will – überschreibt Ihre Einträge!).
