# Defect Report – Vorlage

> Ein guter Fehlerbericht lässt den Fehler **nachstellen**, ohne dass man nachfragen muss.
> Erfassen Sie Fehler im Blatt **„Defects“** der Datei `01_test-basis/MASTER_test-specification.xlsx` – oder kopieren Sie diese Vorlage.

| Feld | Inhalt | Beispiel |
|---|---|---|
| **Defect ID** | eindeutige Nummer | DEF-001 |
| **Test Case ID** | Testfall, der den Fehler gefunden hat | TC-08 |
| **Title** | kurz und konkret: *was* passiert *wo* | Grossansicht schliesst nicht mit Esc |
| **Steps to Reproduce** | nummerierte Schritte ab einem klaren Startzustand | 1. /galerie öffnen 2. erstes Bild anklicken 3. Esc drücken |
| **Expected Result** | laut Anforderung / Testfall | Grossansicht schliesst |
| **Actual Result** | was tatsächlich passiert | Grossansicht bleibt offen |
| **Severity** | Critical · Major · Minor · Trivial | Minor |
| **Priority** | High · Medium · Low (legt der Product Owner fest) | Medium |
| **Environment** | Betriebssystem, Browser + Version, Bildschirm, Sprache | Windows 11, Chrome 131, 1920×1080, Deutsch |
| **Attachments** | Bildschirmfoto, Video, Log | screenshot.png |
| **Status** | New → Open → Fixed → Retest → Closed / Rejected | New |
| **Reported by / Date** | wer, wann | Max Muster, 30.11.2026 |

**Schweregrad (Severity) – Faustregel**
- **Critical:** Website startet nicht / Daten gehen verloren / keine Umgehung möglich.
- **Major:** wichtige Funktion (Must-Anforderung) geht nicht.
- **Minor:** Funktion geht, aber umständlich oder fehlerhaft dargestellt.
- **Trivial:** Schönheitsfehler (Tippfehler, 1 px verschoben).

**Nach der Behebung:** Testfall erneut ausführen (**Confirmation Testing**), dann die anderen Tests laufen lassen (**Regression Testing**). Erst dann Status **Closed**.
