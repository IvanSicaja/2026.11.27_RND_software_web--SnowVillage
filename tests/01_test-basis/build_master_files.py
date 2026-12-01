"""
Erzeugt die beiden Master-Dateien der Testbasis (Test Basis):

    MASTER_requirements.xlsx         – die 10 Anforderungen (Requirements)
    MASTER_test-specification.xlsx   – manuelle Testfälle, Rückverfolgbarkeit, Ausführung, Fehler

Normalerweise arbeitet man direkt in den Excel-Dateien. Dieses Skript braucht man nur,
wenn man beide Dateien neu und garantiert passend zueinander erzeugen will:

    python build_master_files.py
"""
from pathlib import Path

from openpyxl import Workbook
from openpyxl.comments import Comment
from openpyxl.formatting.rule import CellIsRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

HERE = Path(__file__).parent
FONT = "Arial"

# --------------------------------------------------------------------------------------
# 1) ANFORDERUNGEN (Requirements) – User Story + Abnahmekriterien (Acceptance Criteria)
# --------------------------------------------------------------------------------------
REQUIREMENTS = [
    {
        "id": "REQ-01", "title": "Startseite",
        "story": "Als Besucher möchte ich die Startseite öffnen, damit ich sofort sehe, wo ich bin.",
        "criteria": "1. Adresse / antwortet mit HTTP 200.\n2. Der Seitentitel enthält „Steinbach“.\n3. Es gibt genau eine Hauptüberschrift (h1): „Willkommen in Steinbach“.",
        "priority": "Must", "level": "Acceptance",
    },
    {
        "id": "REQ-02", "title": "Hauptmenü",
        "story": "Als Besucher möchte ich über das Menü alle Hauptseiten erreichen, damit ich mich zurechtfinde.",
        "criteria": "1. Das Hauptmenü hat genau 6 Einträge: Entdecken, 360°, Galerie, Videos, Aktuelles, Anreise & Kontakt.\n2. Jeder Eintrag öffnet eine Seite mit HTTP 200 und einer Hauptüberschrift.",
        "priority": "Must", "level": "Acceptance",
    },
    {
        "id": "REQ-03", "title": "Sprachauswahl",
        "story": "Als ausländischer Gast möchte ich die Sprache wechseln, damit ich alles verstehe.",
        "criteria": "1. Oben rechts gibt es eine Sprachauswahl mit 8 Sprachen: Bosanski, Deutsch, English, 中文, Русский, Español, Français, Italiano.\n2. Nach Wahl von „English“ lautet die Adresse /en, die Seite ist als Englisch markiert (lang=\"en\") und das Menü zeigt „Gallery“.",
        "priority": "Must", "level": "Acceptance",
    },
    {
        "id": "REQ-04", "title": "Bildkarussell",
        "story": "Als Besucher möchte ich Bilder des Dorfes sehen und die Diashow anhalten können.",
        "criteria": "1. Das Startbild enthält genau 5 Bilder.\n2. Es gibt einen Knopf „Diashow anhalten“.\n3. Nach Klick heisst der Knopf „Diashow starten“.",
        "priority": "Should", "level": "Acceptance",
    },
    {
        "id": "REQ-05", "title": "Wetter heute + 7 Tage",
        "story": "Als Skifahrer möchte ich das Wetter für heute und die nächsten 7 Tage sehen, damit ich planen kann.",
        "criteria": "1. Die Wetter-Schnittstelle /api/wetter liefert die Werte für heute und genau 7 Folgetage, jeweils mit Min. und Max.\n2. Auf der Startseite zeigt die Wettertabelle 8 Zeilen (heute + 7 Tage), die erste Zeile heisst „Heute“.",
        "priority": "Must", "level": "Acceptance",
    },
    {
        "id": "REQ-06", "title": "Karte mit Routen",
        "story": "Als Wanderer möchte ich Routen auf einer Karte finden und in Google Maps öffnen.",
        "criteria": "1. Die Seite „Entdecken“ zeigt 4 Kategorien: Wandern, Laufen, Velo, Aussicht & Sehenswertes.\n2. Die Liste enthält 14 Routen und Orte, jede mit Link „In Google Maps öffnen“ (google.com/maps).\n3. Die interaktive Karte wird geladen.",
        "priority": "Should", "level": "Acceptance",
    },
    {
        "id": "REQ-07", "title": "360°-Panorama",
        "story": "Als Besucher möchte ich das Dorf in allen vier Jahreszeiten rundum ansehen.",
        "criteria": "1. Die Seite 360° bietet 4 Ansichten: Winter, Frühling, Sommer, Herbst.\n2. Nach Klick auf eine Ansicht ist genau diese als gewählt markiert.",
        "priority": "Should", "level": "Acceptance",
    },
    {
        "id": "REQ-08", "title": "Galerie mit Grossansicht",
        "story": "Als Besucher möchte ich Fotos gross ansehen.",
        "criteria": "1. Die Galerie zeigt 12 Bilder.\n2. Klick auf ein Bild öffnet die Grossansicht (Lightbox).\n3. „Schliessen“ schliesst die Grossansicht wieder.",
        "priority": "Should", "level": "Acceptance",
    },
    {
        "id": "REQ-09", "title": "Blog (Aktuelles)",
        "story": "Als Besucher möchte ich Neuigkeiten aus dem Dorf lesen.",
        "criteria": "1. Die Seite „Aktuelles“ listet 4 Beiträge.\n2. Klick auf „Saisonstart am 12. Dezember“ öffnet den Beitrag; seine Hauptüberschrift ist genau dieser Titel.",
        "priority": "Must", "level": "Acceptance",
    },
    {
        "id": "REQ-10", "title": "Fehlerseite 404",
        "story": "Als Besucher möchte ich bei einer falschen Adresse eine verständliche Meldung und einen Weg zurück.",
        "criteria": "1. Eine unbekannte Adresse antwortet mit HTTP 404.\n2. Die Seite zeigt „Diese Seite gibt es nicht.“ und einen Link „Zur Startseite“, der zur Startseite führt.",
        "priority": "Must", "level": "Acceptance",
    },
]

# --------------------------------------------------------------------------------------
# 2) MANUELLE TESTFÄLLE (Test Cases) – ein Testfall pro Anforderung
# --------------------------------------------------------------------------------------
PRE = "Website läuft (siehe tests/05_acceptance-testing/start_server.py) und ist im Browser unter http://localhost:3000 geöffnet. Bildschirmbreite: Computer (≥ 1280 px)."
TEST_CASES = [
    ("TC-01", "REQ-01", "Startseite öffnen", PRE,
     "1. http://localhost:3000/ aufrufen.\n2. Titel im Browser-Tab lesen.\n3. Grosse Überschrift im Startbild lesen.",
     "URL: /",
     "1. Seite lädt ohne Fehlermeldung.\n2. Tab-Titel enthält „Steinbach“.\n3. Überschrift lautet „Willkommen in Steinbach“ (und es gibt keine zweite h1)."),
    ("TC-02", "REQ-02", "Alle Menüeinträge öffnen", PRE,
     "1. Menü oben rechts ansehen und Einträge zählen.\n2. Jeden Eintrag nacheinander anklicken.\n3. Jeweils prüfen, ob eine Seite mit Überschrift erscheint.",
     "Menü: Entdecken, 360°, Galerie, Videos, Aktuelles, Anreise & Kontakt",
     "1. Genau 6 Einträge in dieser Reihenfolge.\n2./3. Jede Seite lädt und zeigt eine Hauptüberschrift; keine Fehlerseite."),
    ("TC-03", "REQ-03", "Sprache auf Englisch wechseln", PRE,
     "1. Oben rechts auf den Knopf mit Weltkugel „DE“ klicken.\n2. Sprachen in der Liste zählen.\n3. „English“ wählen.\n4. Adresse und Menü prüfen.",
     "Sprache: English",
     "2. 8 Sprachen: Bosanski, Deutsch, English, 中文, Русский, Español, Français, Italiano.\n4. Adresse endet auf /en, Menü zeigt „Gallery“, Knopf zeigt „EN“."),
    ("TC-04", "REQ-04", "Diashow anhalten", PRE,
     "1. Startseite öffnen.\n2. Punkte unter dem Startbild zählen.\n3. Knopf mit Pause-Symbol anklicken.\n4. Mit der Maus über den Knopf fahren bzw. Screenreader-Text prüfen.",
     "–",
     "2. 5 Punkte (= 5 Bilder).\n3. Bilder wechseln nicht mehr automatisch.\n4. Knopf heisst jetzt „Diashow starten“ (vorher „Diashow anhalten“)."),
    ("TC-05", "REQ-05", "Wetter für heute und 7 Tage", PRE + " Feste Testdaten: test-data/open-meteo-response.json.",
     "1. Startseite öffnen und zum Wetter scrollen.\n2. Zeilen/Spalten der Vorschau zählen.\n3. Erste Zeile und Min./Max. prüfen.\n4. http://localhost:3000/api/wetter aufrufen.",
     "Testdaten: −4 °C, Schneefall; heute −8° / −1°",
     "2. 8 Einträge (heute + 7 Tage).\n3. Erster Eintrag „Heute“, Min. −8°, Max. −1°.\n4. JSON mit „today“ und 7 Einträgen in „forecast“."),
    ("TC-06", "REQ-06", "Karte und Routen", PRE,
     "1. Menü „Entdecken“ öffnen.\n2. Kategorie-Knöpfe über der Karte lesen.\n3. Einträge der Routenliste zählen.\n4. Bei einem Eintrag „In Google Maps öffnen“ klicken.",
     "–",
     "2. Wandern, Laufen, Velo, Aussicht & Sehenswertes.\n3. 14 Einträge; die Karte ist sichtbar.\n4. Google Maps öffnet sich in einem neuen Tab mit dem Ziel."),
    ("TC-07", "REQ-07", "360°-Jahreszeit wählen", PRE,
     "1. Menü „360°“ öffnen.\n2. Ansichten unter dem Panorama zählen.\n3. „Sommer“ anklicken.",
     "Jahreszeit: Sommer",
     "2. 4 Ansichten: Winter, Frühling, Sommer, Herbst.\n3. „Sommer“ ist markiert, alle anderen nicht; das Panorama zeigt den Sommer."),
    ("TC-08", "REQ-08", "Galerie-Bild gross ansehen", PRE,
     "1. Menü „Galerie“ öffnen.\n2. Bilder zählen.\n3. Erstes Bild anklicken.\n4. Auf „Schliessen“ (X) klicken.",
     "–",
     "2. 12 Bilder.\n3. Bild erscheint gross über der Seite.\n4. Grossansicht ist geschlossen, die Galerie ist wieder sichtbar."),
    ("TC-09", "REQ-09", "Blog-Beitrag lesen", PRE,
     "1. Menü „Aktuelles“ öffnen.\n2. Beiträge zählen.\n3. „Saisonstart am 12. Dezember“ anklicken.",
     "Beitrag: Saisonstart am 12. Dezember",
     "2. 4 Beiträge.\n3. Der Beitrag öffnet sich (Adresse /blog/saisonstart) mit genau diesem Titel als Überschrift."),
    ("TC-10", "REQ-10", "Unbekannte Adresse", PRE,
     "1. http://localhost:3000/gibt-es-nicht aufrufen.\n2. Meldung lesen.\n3. Auf „Zur Startseite“ klicken.",
     "URL: /gibt-es-nicht",
     "1. Fehlerseite (HTTP 404, in den Entwicklertools sichtbar).\n2. „Diese Seite gibt es nicht.“\n3. Die Startseite öffnet sich."),
]

# Automatisierte Testfälle je Werkzeug: gleiche Nummer wie die Anforderung
TOOLS = [
    ("Manuell", "TC"),
    ("pytest", "PYT"),
    ("Playwright", "PW"),
    ("Selenium", "SEL"),
    ("Robot Framework", "RF"),
    ("Gherkin (behave)", "BDD"),
]

# --------------------------------------------------------------------------------------
# Formatierung
# --------------------------------------------------------------------------------------
INK = "1F2937"
HEAD_FILL = PatternFill("solid", fgColor=INK)
INPUT_FILL = PatternFill("solid", fgColor="FFF7D6")  # Felder zum Ausfüllen
EXAMPLE_FILL = PatternFill("solid", fgColor="EEF2F7")
THIN = Side(style="thin", color="C9CED6")
BOX = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)
WRAP = Alignment(wrap_text=True, vertical="top")


def head(ws, row, headers, widths):
    for i, (h, w) in enumerate(zip(headers, widths), start=1):
        c = ws.cell(row=row, column=i, value=h)
        c.font = Font(name=FONT, bold=True, color="FFFFFF", size=10)
        c.fill = HEAD_FILL
        c.alignment = Alignment(wrap_text=True, vertical="center")
        c.border = BOX
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.row_dimensions[row].height = 30
    ws.freeze_panes = ws.cell(row=row + 1, column=1)


def body(cell, fill=None, bold=False):
    cell.font = Font(name=FONT, size=10, bold=bold)
    cell.alignment = WRAP
    cell.border = BOX
    if fill:
        cell.fill = fill


def guide(ws, title, lines):
    ws.column_dimensions["A"].width = 110
    ws["A1"] = title
    ws["A1"].font = Font(name=FONT, bold=True, size=14)
    for i, line in enumerate(lines, start=3):
        c = ws.cell(row=i, column=1, value=line)
        c.font = Font(name=FONT, size=10, bold=line.endswith(":"))
        c.alignment = Alignment(wrap_text=True, vertical="top")


def lines_height(text, chars_per_line):
    rows = sum(max(1, -(-len(part) // chars_per_line)) for part in str(text).split("\n"))
    return max(18, 13.5 * rows)


# --------------------------------------------------------------------------------------
# MASTER_requirements.xlsx
# --------------------------------------------------------------------------------------
def build_requirements():
    wb = Workbook()
    g = wb.active
    g.title = "Anleitung"
    guide(g, "MASTER Requirements – Steinbach Website", [
        "Wozu?",
        "Diese Datei ist die Testbasis (Test Basis): Sie beschreibt, WAS die Website können muss. Jeder Test – manuell oder automatisiert – verweist auf eine Anforderungs-ID (REQ-01 … REQ-10).",
        "Spalten:",
        "Requirement ID – eindeutige Nummer, ändert sich nie.  ·  User Story – Wer will was und warum (Agile/Scrum).  ·  Acceptance Criteria – prüfbare Bedingungen; erfüllt = Anforderung abgenommen.",
        "Priority (MoSCoW) – Must / Should / Could / Won't.  ·  Test Level – auf welcher Stufe des V-Modells abgenommen wird.  ·  Status – Draft → Approved → Implemented → Verified.",
        "So arbeiten Sie damit:",
        "1. Neue Anforderung = neue Zeile mit nächster freier ID (REQ-11 …).  2. Abnahmekriterien so schreiben, dass man mit Ja/Nein prüfen kann.  3. In MASTER_test-specification.xlsx mindestens einen Testfall mit dieser ID anlegen.",
        "Gelb hinterlegt = Felder, die Sie pflegen (Status, Kommentar).",
    ])
    ws = wb.create_sheet("Requirements")
    headers = ["Requirement ID", "Title", "User Story", "Acceptance Criteria", "Priority (MoSCoW)", "Type", "Test Level", "Source", "Status", "Comment"]
    head(ws, 1, headers, [14, 22, 42, 70, 12, 12, 13, 18, 13, 26])
    status_dv = DataValidation(type="list", formula1='"Draft,Approved,Implemented,Verified,Rejected"', allow_blank=False)
    prio_dv = DataValidation(type="list", formula1='"Must,Should,Could,Won\'t"', allow_blank=False)
    ws.add_data_validation(status_dv)
    ws.add_data_validation(prio_dv)
    for r, req in enumerate(REQUIREMENTS, start=2):
        values = [req["id"], req["title"], req["story"], req["criteria"], req["priority"], "Functional", req["level"], "Auftraggeber (Kunde)", "Verified", ""]
        for c, v in enumerate(values, start=1):
            cell = ws.cell(row=r, column=c, value=v)
            body(cell, fill=INPUT_FILL if c in (9, 10) else None, bold=c == 1)
        ws.row_dimensions[r].height = lines_height(req["criteria"], 62)
        prio_dv.add(f"E{r}")
        status_dv.add(f"I{r}")
    ws.auto_filter.ref = f"A1:J{len(REQUIREMENTS) + 1}"
    ws["I1"].comment = Comment("Draft = Entwurf · Approved = freigegeben · Implemented = umgesetzt · Verified = durch Tests bestätigt", "Test Basis")
    wb.save(HERE / "MASTER_requirements.xlsx")


# --------------------------------------------------------------------------------------
# MASTER_test-specification.xlsx
# --------------------------------------------------------------------------------------
def build_test_specification():
    wb = Workbook()
    g = wb.active
    g.title = "Anleitung"
    guide(g, "MASTER Test Specification – manuelles Testen", [
        "Wozu?",
        "Hier stehen alle manuellen Testfälle (Test Cases). Jeder Testfall prüft eine Anforderung aus MASTER_requirements.xlsx.",
        "Manuell testen in 5 Schritten:",
        "1. Website starten:  python tests/05_acceptance-testing/start_server.py   (startet mit festen Wetterdaten auf http://localhost:3000).",
        "2. Blatt „Test Cases“: Vorbedingung (Precondition) herstellen, Testschritte (Test Steps) genau ausführen.",
        "3. Was Sie sehen, in „Actual Result“ eintragen. Mit „Expected Result“ vergleichen.",
        "4. „Status“ wählen: Passed (wie erwartet) · Failed (Abweichung) · Blocked (nicht ausführbar) · Not Run (noch offen). Tester und Datum eintragen.",
        "5. Bei „Failed“: im Blatt „Defects“ einen Fehlerbericht (Defect Report) anlegen und die Defect-ID beim Testfall eintragen.",
        "Weitere Blätter:",
        "Traceability Matrix – welche Anforderung von welchem Test (manuell und 5 Werkzeuge) geprüft wird.  ·  Test Execution Summary – zählt automatisch Passed/Failed/Blocked/Not Run.",
        "Gelb hinterlegt = Felder, die Sie beim Testen ausfüllen. Blau hinterlegt = Beispielzeile im Blatt „Defects“.",
    ])

    # Test Cases
    ws = wb.create_sheet("Test Cases")
    headers = ["Test Case ID", "Requirement ID", "Title", "Preconditions", "Test Steps", "Test Data", "Expected Result", "Actual Result", "Status", "Defect ID", "Tester", "Date"]
    head(ws, 1, headers, [11, 13, 24, 34, 46, 24, 46, 30, 11, 11, 13, 12])
    status_dv = DataValidation(type="list", formula1='"Not Run,Passed,Failed,Blocked"', allow_blank=False)
    ws.add_data_validation(status_dv)
    for r, (tc, req, title, pre, steps, data, expected) in enumerate(TEST_CASES, start=2):
        values = [tc, req, title, pre, steps, data, expected, "", "Not Run", "", "", None]
        for c, v in enumerate(values, start=1):
            body(ws.cell(row=r, column=c, value=v), fill=INPUT_FILL if c >= 8 else None, bold=c == 1)
        ws.cell(row=r, column=12).number_format = "DD.MM.YYYY"
        ws.row_dimensions[r].height = max(lines_height(steps, 42), lines_height(expected, 42), lines_height(pre, 30))
        status_dv.add(f"I{r}")
    last = len(TEST_CASES) + 1
    ws.auto_filter.ref = f"A1:L{last}"
    status_range = f"I2:I{last}"
    for text, color in (("Passed", "D9F2E3"), ("Failed", "F9D6D5"), ("Blocked", "FCE8C8")):
        ws.conditional_formatting.add(status_range, CellIsRule(operator="equal", formula=[f'"{text}"'], fill=PatternFill("solid", fgColor=color)))

    # Traceability Matrix
    tm = wb.create_sheet("Traceability Matrix")
    headers = ["Requirement ID", "Title"] + [name for name, _ in TOOLS] + ["Tests gesamt"]
    head(tm, 1, headers, [14, 24] + [17] * len(TOOLS) + [12])
    for r, req in enumerate(REQUIREMENTS, start=2):
        n = req["id"].split("-")[1]
        row = [req["id"], req["title"]] + [f"{prefix}-{n}" for _, prefix in TOOLS]
        for c, v in enumerate(row, start=1):
            body(tm.cell(row=r, column=c, value=v), bold=c == 1)
        total = tm.cell(row=r, column=len(row) + 1, value=f'=COUNTIF(C{r}:{get_column_letter(len(row))}{r},"?*")')
        body(total)
        total.alignment = Alignment(horizontal="center", vertical="top")
    tlast = len(REQUIREMENTS) + 1
    note = tm.cell(row=tlast + 2, column=1, value="Jede Zeile = eine Anforderung. Jede Zelle = Testfall-ID im jeweiligen Ordner (z. B. PYT-05 = tests/05_acceptance-testing/pytest, Testfall zu REQ-05). Leere Zelle = Lücke in der Testabdeckung.")
    note.font = Font(name=FONT, size=9, italic=True)
    tm.merge_cells(start_row=tlast + 2, start_column=1, end_row=tlast + 2, end_column=len(headers))

    # Test Execution Summary (Formeln)
    sm = wb.create_sheet("Test Execution Summary")
    head(sm, 1, ["Kennzahl (Metric)", "Wert"], [34, 14])
    rows = [
        ("Testfälle gesamt", f"=COUNTA('Test Cases'!A2:A{last})", "0"),
        ("Passed", f"=COUNTIF('Test Cases'!{status_range},\"Passed\")", "0"),
        ("Failed", f"=COUNTIF('Test Cases'!{status_range},\"Failed\")", "0"),
        ("Blocked", f"=COUNTIF('Test Cases'!{status_range},\"Blocked\")", "0"),
        ("Not Run", f"=COUNTIF('Test Cases'!{status_range},\"Not Run\")", "0"),
        ("Ausgeführt (Passed + Failed)", "=B3+B4", "0"),
        ("Fortschritt (ausgeführt / gesamt)", "=IF(B2=0,0,B7/B2)", "0.0%"),
        ("Erfolgsquote (Passed / ausgeführt)", "=IF(B7=0,0,B3/B7)", "0.0%"),
        ("Offene Fehler (Defects mit Status ≠ Closed)", "=COUNTIFS(Defects!A3:A200,\"?*\",Defects!H3:H200,\"<>Closed\")", "0"),
    ]
    for r, (label, formula, fmt) in enumerate(rows, start=2):
        body(sm.cell(row=r, column=1, value=label))
        v = sm.cell(row=r, column=2, value=formula)
        body(v, bold=True)
        v.number_format = fmt
    sm.cell(row=len(rows) + 3, column=1, value="Alle Werte werden automatisch aus den Blättern „Test Cases“ und „Defects“ berechnet.").font = Font(name=FONT, size=9, italic=True)
    sm.cell(row=len(rows) + 4, column=1, value="Hinweis: Die Beispielzeile in „Defects“ (DEF-000, Status Closed) zählt nicht als offener Fehler.").font = Font(name=FONT, size=9, italic=True)

    # Defects (Defect Report) – mit einer Beispielzeile
    df = wb.create_sheet("Defects")
    df["A1"] = "Fehlerberichte (Defect Reports) – eine Zeile pro gefundener Abweichung. Zeile 3 ist ein Beispiel."
    df["A1"].font = Font(name=FONT, size=9, italic=True)
    headers = ["Defect ID", "Test Case ID", "Title", "Steps to Reproduce", "Expected Result", "Actual Result", "Severity", "Status", "Environment", "Reported by", "Date"]
    for i, (h, w) in enumerate(zip(headers, [11, 12, 28, 40, 30, 30, 11, 11, 24, 14, 12]), start=1):
        c = df.cell(row=2, column=i, value=h)
        c.font = Font(name=FONT, bold=True, color="FFFFFF", size=10)
        c.fill = HEAD_FILL
        c.border = BOX
        c.alignment = Alignment(wrap_text=True, vertical="center")
        df.column_dimensions[get_column_letter(i)].width = w
    df.freeze_panes = "A3"
    example = ["DEF-000", "TC-08", "Beispiel: Grossansicht schliesst nicht mit Esc", "1. Galerie öffnen\n2. Erstes Bild anklicken\n3. Esc drücken",
               "Grossansicht schliesst", "Grossansicht bleibt offen", "Minor", "Closed", "Windows 11, Chrome 131, 1920×1080", "Max Muster", None]
    for c, v in enumerate(example, start=1):
        body(df.cell(row=3, column=c, value=v), fill=EXAMPLE_FILL)
    df.cell(row=3, column=11).value = "=DATE(2026,11,30)"
    df.cell(row=3, column=11).number_format = "DD.MM.YYYY"
    df.row_dimensions[3].height = 48
    sev = DataValidation(type="list", formula1='"Critical,Major,Minor,Trivial"')
    st = DataValidation(type="list", formula1='"New,Open,Fixed,Retest,Closed,Rejected"')
    df.add_data_validation(sev)
    df.add_data_validation(st)
    sev.add("G3:G200")
    st.add("H3:H200")
    for r in range(4, 24):
        for c in range(1, 12):
            body(df.cell(row=r, column=c), fill=INPUT_FILL)
        df.cell(row=r, column=11).number_format = "DD.MM.YYYY"

    wb.save(HERE / "MASTER_test-specification.xlsx")


if __name__ == "__main__":
    build_requirements()
    build_test_specification()
    print("MASTER_requirements.xlsx und MASTER_test-specification.xlsx erzeugt.")
