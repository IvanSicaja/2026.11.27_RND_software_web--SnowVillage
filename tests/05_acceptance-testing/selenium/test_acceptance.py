"""
Abnahmetests mit Selenium WebDriver (echter Chrome-Browser) und Pythons eingebautem unittest.
Jeder Test = ein Testfall aus test-specification.md (SEL-01 … SEL-10) = eine Anforderung (REQ-01 … REQ-10).

Start:  python -m unittest -v test_acceptance.py
Einstellungen (optional, als Umgebungsvariablen):
    BASE_URL      Adresse der Website           (Standard: http://localhost:3000)
    HEADED=1      Browserfenster sichtbar zeigen (Standard: unsichtbar/headless)
    CHROME_PATH   eigener Chrome-Pfad            (Standard: installiertes Chrome)
    CHROMEDRIVER  eigener ChromeDriver-Pfad      (Standard: Selenium lädt ihn automatisch)
"""
import os
import unittest
import urllib.request

from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

BASE_URL = os.environ.get("BASE_URL", "http://localhost:3000").rstrip("/")
MENU = ["Entdecken", "360°", "Galerie", "Videos", "Aktuelles", "Anreise & Kontakt"]
LANGUAGES = ["Bosanski", "Deutsch", "English", "中文", "Русский", "Español", "Français", "Italiano"]


def http_status(path):
    """HTTP-Statuscode einer Adresse (Selenium selbst kennt keine Statuscodes)."""
    try:
        with urllib.request.urlopen(BASE_URL + path, timeout=10) as res:
            return res.status
    except urllib.error.HTTPError as err:
        return err.code


class AcceptanceTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        options = webdriver.ChromeOptions()
        if not os.environ.get("HEADED"):
            options.add_argument("--headless=new")
        options.add_argument("--window-size=1280,900")  # Computer-Ansicht: Menü sichtbar
        options.add_argument("--lang=de-CH")
        # Für Linux-Container / CI (z. B. GitHub Actions, Docker): dort läuft Chrome oft als root und braucht diese Schalter.
        # Auf einem normalen Windows-/Mac-PC schaden sie nicht.
        options.add_argument("--no-sandbox")
        options.add_argument("--disable-dev-shm-usage")
        if os.environ.get("CHROME_PATH"):
            options.binary_location = os.environ["CHROME_PATH"]
        service = Service(os.environ["CHROMEDRIVER"]) if os.environ.get("CHROMEDRIVER") else Service()
        cls.driver = webdriver.Chrome(options=options, service=service)
        cls.wait = WebDriverWait(cls.driver, 10)

    @classmethod
    def tearDownClass(cls):
        cls.driver.quit()

    # ---------- kleine Hilfen ----------
    def open(self, path):
        self.driver.get(BASE_URL + path)

    def find(self, css):
        return self.driver.find_element(By.CSS_SELECTOR, css)

    def find_all(self, css):
        return self.driver.find_elements(By.CSS_SELECTOR, css)

    def click(self, css):
        """Element sofort (ohne weiches Scrollen) in die Bildmitte holen, dann klicken."""
        self._click((By.CSS_SELECTOR, css))

    def click_link(self, text):
        """Link mit genau diesem Text sicher klicken (auch wenn er unterhalb des sichtbaren Bereichs liegt)."""
        self._click((By.LINK_TEXT, text))

    def _click(self, locator):
        # Die Website scrollt weich (CSS scroll-behavior: smooth). Ein normaler Klick kann deshalb ins Leere gehen,
        # wenn das Element knapp ausserhalb des Bildschirms liegt – darum zuerst sofort hinscrollen.
        element = self.wait.until(EC.presence_of_element_located(locator))
        self.driver.execute_script("arguments[0].scrollIntoView({block: 'center', behavior: 'instant'})", element)
        self.wait.until(EC.element_to_be_clickable(element)).click()

    def label(self, element):
        """Sichtbarer Text eines Knopfes ohne die Zahl im Zähler (.chip-count)."""
        return self.driver.execute_script(
            "const c = arguments[0].cloneNode(true); c.querySelector('.chip-count')?.remove(); return c.textContent.trim();", element)

    # ---------- Testfälle ----------
    def test_sel_01_startseite(self):
        """SEL-01 · REQ-01: Startseite mit Titel und genau einer Hauptüberschrift."""
        self.assertEqual(http_status("/"), 200)
        self.open("/")
        self.assertIn("Steinbach", self.driver.title)
        headings = self.find_all("h1")
        self.assertEqual(len(headings), 1)
        self.assertEqual(headings[0].text, "Willkommen in Steinbach")

    def test_sel_02_hauptmenue(self):
        """SEL-02 · REQ-02: 6 Menüeinträge; jeder öffnet eine Seite mit Überschrift."""
        self.open("/")
        texts = [a.text for a in self.find_all("#hauptnavigation a")]
        self.assertEqual(texts, MENU)
        for text in MENU:
            self.open("/")
            self.driver.find_element(By.LINK_TEXT, text).click()
            self.wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "main h1")))
            path = self.driver.current_url.replace(BASE_URL, "")
            self.assertEqual(http_status(path), 200, text)
            self.assertTrue(self.find("h1").text, text)

    def test_sel_03_sprachauswahl(self):
        """SEL-03 · REQ-03: 8 Sprachen; Wahl von English -> /en, lang="en", Menü „Gallery“."""
        self.open("/")
        self.click(".lang-btn")
        names = [n.text for n in self.find_all(".lang-menu .lang-name")]
        self.assertEqual(names, LANGUAGES)
        self.click('.lang-menu a[data-lang-link="en"]')
        self.wait.until(EC.url_to_be(BASE_URL + "/en"))
        self.assertEqual(self.find("html").get_attribute("lang"), "en")
        self.assertIn("Gallery", [a.text for a in self.find_all("#hauptnavigation a")])

    def test_sel_04_karussell(self):
        """SEL-04 · REQ-04: 5 Bilder; Klick auf Pause ändert den Knopf zu „Diashow starten“."""
        self.open("/")
        self.assertEqual(len(self.find_all("[data-carousel] [data-slide]")), 5)
        toggle = self.find("[data-carousel-toggle]")
        self.assertEqual(toggle.get_attribute("aria-label"), "Diashow anhalten")
        self.click("[data-carousel-toggle]")
        self.wait.until(EC.text_to_be_present_in_element_attribute((By.CSS_SELECTOR, "[data-carousel-toggle]"), "aria-label", "Diashow starten"))

    def test_sel_05_wetter(self):
        """SEL-05 · REQ-05: Wettertabelle mit 8 Zeilen (heute + 7 Tage), erste Zeile „Heute“ mit Min./Max."""
        self.open("/")
        self.wait.until(EC.visibility_of_element_located((By.CSS_SELECTOR, "[data-weather]")))
        rows = self.find_all("[data-w-forecast] tbody tr")
        self.assertEqual(len(rows), 8)
        self.assertIn("Heute", rows[0].find_element(By.CSS_SELECTOR, ".forecast-day").text)
        for row in rows:
            self.assertRegex(row.find_element(By.CSS_SELECTOR, ".forecast-min").get_attribute("textContent"), r"°$")
            self.assertRegex(row.find_element(By.CSS_SELECTOR, ".forecast-max").get_attribute("textContent"), r"°$")

    def test_sel_06_karte(self):
        """SEL-06 · REQ-06: 4 Kategorien, 14 Einträge mit Google-Maps-Link, Karte lädt."""
        self.open("/ausflugsziele")
        labels = [self.label(b) for b in self.find_all("[data-map-filter]")]
        self.assertEqual(labels, ["Wandern", "Laufen", "Velo", "Aussicht & Sehenswertes"])
        items = self.find_all("[data-route-list] .route-item")
        self.assertEqual(len(items), 14)
        for item in items:
            link = item.find_element(By.PARTIAL_LINK_TEXT, "In Google Maps öffnen")
            self.assertTrue(link.get_attribute("href").startswith("https://www.google.com/maps"))
        self.driver.execute_script("document.querySelector('[data-map]').scrollIntoView()")
        self.wait.until(EC.text_to_be_present_in_element_attribute((By.CSS_SELECTOR, "[data-map]"), "data-state", "ready"))

    def test_sel_07_panorama(self):
        """SEL-07 · REQ-07: 4 Jahreszeiten; nach Klick ist genau die gewählte markiert."""
        self.open("/panorama")
        titles = [c.get_attribute("data-title") for c in self.find_all("[data-pano-choice]")]
        self.assertEqual(titles, ["Winter", "Frühling", "Sommer", "Herbst"])
        for season in ("Winter", "Sommer"):
            self.click(f'[data-pano-choice][data-title="{season}"]')
            pressed = [c.get_attribute("data-title") for c in self.find_all('[data-pano-choice][aria-pressed="true"]')]
            self.assertEqual(pressed, [season])

    def test_sel_08_galerie(self):
        """SEL-08 · REQ-08: 12 Bilder; Klick öffnet die Grossansicht, „Schliessen“ schliesst sie."""
        self.open("/galerie")
        self.assertEqual(len(self.find_all("[data-gallery-item]")), 12)
        self.click("[data-gallery-item]")
        self.wait.until(lambda d: self.find("[data-lightbox]").get_attribute("open") is not None)
        self.click("[data-lightbox-close]")
        self.wait.until(lambda d: self.find("[data-lightbox]").get_attribute("open") is None)

    def test_sel_09_blog(self):
        """SEL-09 · REQ-09: 4 Beiträge; „Saisonstart am 12. Dezember“ öffnet den Beitrag."""
        self.open("/blog")
        self.assertEqual(len(self.find_all(".article-card")), 4)
        self.click_link("Saisonstart am 12. Dezember")
        self.wait.until(EC.url_to_be(BASE_URL + "/blog/saisonstart"))
        self.assertEqual(self.find("h1").text, "Saisonstart am 12. Dezember")

    def test_sel_10_fehlerseite(self):
        """SEL-10 · REQ-10: Unbekannte Adresse -> 404, Meldung, Link zur Startseite funktioniert."""
        self.assertEqual(http_status("/gibt-es-nicht"), 404)
        self.open("/gibt-es-nicht")
        self.assertEqual(self.find("h1").text, "Diese Seite gibt es nicht.")
        self.click_link("Zur Startseite")
        self.wait.until(EC.url_to_be(BASE_URL + "/"))
        self.assertEqual(self.find("h1").text, "Willkommen in Steinbach")


if __name__ == "__main__":
    unittest.main(verbosity=2)
