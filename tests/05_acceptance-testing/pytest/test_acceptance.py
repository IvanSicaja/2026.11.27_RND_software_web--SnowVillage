"""
Abnahmetests mit pytest – HTTP-Ebene (ohne Browser).
Jeder Test = ein Testfall aus test-specification.md (PYT-01 … PYT-10) = eine Anforderung (REQ-01 … REQ-10).
Aufbau jedes Tests: Arrange (vorbereiten) – Act (ausführen) – Assert (prüfen).
"""
import requests

MENU = ["Entdecken", "360°", "Galerie", "Videos", "Aktuelles", "Anreise & Kontakt"]
LANGUAGES = ["Bosanski", "Deutsch", "English", "中文", "Русский", "Español", "Français", "Italiano"]


def test_pyt_01_startseite(get):
    """PYT-01 · REQ-01: Startseite antwortet, Titel und genau eine Hauptüberschrift stimmen."""
    res, page = get("/")
    assert res.status_code == 200
    assert "Steinbach" in page.title.string
    h1 = page.find_all("h1")
    assert len(h1) == 1
    assert h1[0].get_text(strip=True) == "Willkommen in Steinbach"


def test_pyt_02_hauptmenue(get):
    """PYT-02 · REQ-02: 6 Menüeinträge, jeder führt zu einer Seite mit Überschrift."""
    _, page = get("/")
    links = page.select("#hauptnavigation a")
    assert [a.get_text(strip=True) for a in links] == MENU
    for a in links:
        res, sub = get(a["href"])
        assert res.status_code == 200, a["href"]
        assert sub.find("h1") is not None, a["href"]


def test_pyt_03_sprachauswahl(get):
    """PYT-03 · REQ-03: 8 Sprachen angeboten; /en ist Englisch mit Menüpunkt „Gallery“."""
    _, page = get("/")
    names = [a.get_text(strip=True) for a in page.select(".lang-menu .lang-name")]
    assert names == LANGUAGES
    english = page.select_one('.lang-menu a[data-lang-link="en"]')["href"]
    assert english == "/en"
    res, en = get(english)
    assert res.status_code == 200
    assert en.html["lang"] == "en"
    assert "Gallery" in [a.get_text(strip=True) for a in en.select("#hauptnavigation a")]


def test_pyt_04_karussell(get):
    """PYT-04 · REQ-04: Startbild mit 5 Bildern und Knopf „Diashow anhalten“."""
    _, page = get("/")
    assert len(page.select("[data-carousel] [data-slide]")) == 5
    assert page.select_one("[data-carousel-toggle]")["aria-label"] == "Diashow anhalten"


def test_pyt_05_wetter(base_url, get):
    """PYT-05 · REQ-05: Wetter-Schnittstelle liefert heute + 7 Tage mit Min./Max.; Startseite hat die Wettertabelle."""
    data = requests.get(f"{base_url}/api/wetter", timeout=10).json()
    assert data["today"]["min"] is not None and data["today"]["max"] is not None
    assert len(data["forecast"]) == 7
    for day in data["forecast"]:
        assert day["min"] <= day["max"], day
    _, page = get("/")
    assert page.select_one("[data-weather] table[data-w-forecast]") is not None


def test_pyt_06_karte(get):
    """PYT-06 · REQ-06: 4 Kategorien, 14 Einträge, jeder mit Google-Maps-Link, Kartenbereich vorhanden."""
    _, page = get("/ausflugsziele")
    filters = [b.get_text(" ", strip=True).rsplit(" ", 1)[0] for b in page.select("[data-map-filter]")]
    assert filters == ["Wandern", "Laufen", "Velo", "Aussicht & Sehenswertes"]
    items = page.select("[data-route-list] .route-item")
    assert len(items) == 14
    for item in items:
        link = next((a for a in item.find_all("a") if "In Google Maps öffnen" in a.get_text()), None)
        assert link and link["href"].startswith("https://www.google.com/maps"), item.get_text(" ", strip=True)[:40]
    assert page.select_one("[data-map] [data-map-canvas]") is not None


def test_pyt_07_panorama(get):
    """PYT-07 · REQ-07: 4 Jahreszeiten wählbar, genau eine ist vorausgewählt."""
    _, page = get("/panorama")
    choices = page.select("[data-pano-choice]")
    assert [c["data-title"] for c in choices] == ["Winter", "Frühling", "Sommer", "Herbst"]
    assert [c["aria-pressed"] for c in choices].count("true") == 1


def test_pyt_08_galerie(get):
    """PYT-08 · REQ-08: 12 Bilder, Grossansicht (Lightbox) mit Schliessen-Knopf ist vorhanden."""
    _, page = get("/galerie")
    assert len(page.select("[data-gallery-item]")) == 12
    lightbox = page.select_one("dialog[data-lightbox]")
    assert lightbox is not None
    assert lightbox.select_one("[data-lightbox-close]")["aria-label"] == "Schliessen"


def test_pyt_09_blog(get):
    """PYT-09 · REQ-09: 4 Beiträge; „Saisonstart am 12. Dezember“ öffnet den Beitrag mit diesem Titel."""
    _, page = get("/blog")
    cards = page.select(".article-card h3 a")
    assert len(cards) == 4
    link = next(a for a in cards if a.get_text(strip=True) == "Saisonstart am 12. Dezember")
    res, article = get(link["href"])
    assert res.status_code == 200
    assert article.find("h1").get_text(strip=True) == "Saisonstart am 12. Dezember"


def test_pyt_10_fehlerseite(get):
    """PYT-10 · REQ-10: Unbekannte Adresse -> 404 mit Meldung und Link zur Startseite."""
    res, page = get("/gibt-es-nicht")
    assert res.status_code == 404
    assert page.find("h1").get_text(strip=True) == "Diese Seite gibt es nicht."
    home = page.find("a", string="Zur Startseite")
    assert home is not None and home["href"] == "/"
