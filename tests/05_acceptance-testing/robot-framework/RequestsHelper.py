"""Kleine Robot-Framework-Bibliothek für Prüfungen ohne Browser (HTTP-Statuscode, Wetter-Schnittstelle).
Nutzt nur die Python-Standardbibliothek."""
import json
import urllib.error
import urllib.request

from robot.libraries.BuiltIn import BuiltIn


def _base_url():
    return BuiltIn().get_variable_value("${BASE_URL}").rstrip("/")


def _status(path):
    try:
        with urllib.request.urlopen(_base_url() + path, timeout=10) as res:
            return res.status
    except urllib.error.HTTPError as err:
        return err.code


def http_status_sollte_sein(pfad, erwartet):
    """Prüft den HTTP-Statuscode einer Adresse, z. B. ``HTTP Status Sollte Sein  /gibt-es-nicht  404``."""
    status = _status(pfad)
    if status != int(erwartet):
        raise AssertionError(f"{pfad}: HTTP {status}, erwartet {erwartet}")


def anzahl_vorschautage():
    """Anzahl der Vorschautage aus /api/wetter (ohne heute)."""
    with urllib.request.urlopen(_base_url() + "/api/wetter", timeout=10) as res:
        data = json.load(res)
    for day in data["forecast"]:
        if day["min"] is None or day["max"] is None:
            raise AssertionError(f"Min./Max. fehlt: {day}")
    return len(data["forecast"])
