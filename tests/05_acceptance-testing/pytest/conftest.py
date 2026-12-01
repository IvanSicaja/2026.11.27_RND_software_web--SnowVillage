"""Gemeinsame Hilfen (Fixtures) für alle pytest-Tests."""
import os

import pytest
import requests
from bs4 import BeautifulSoup

BASE_URL = os.environ.get("BASE_URL", "http://localhost:3000").rstrip("/")


@pytest.fixture(scope="session")
def base_url():
    """Adresse der laufenden Website. Prüft vorab, ob sie erreichbar ist."""
    try:
        requests.get(f"{BASE_URL}/healthz", timeout=5).raise_for_status()
    except requests.RequestException as err:
        pytest.exit(f"Website nicht erreichbar unter {BASE_URL} – zuerst starten (start_server.py). {err}", returncode=2)
    return BASE_URL


@pytest.fixture
def get(base_url):
    """Ruft eine Seite ab: get("/galerie") -> (Antwort, BeautifulSoup-Dokument)."""
    def _get(path):
        res = requests.get(base_url + path, timeout=10, allow_redirects=False)
        return res, BeautifulSoup(res.text, "html.parser")
    return _get
