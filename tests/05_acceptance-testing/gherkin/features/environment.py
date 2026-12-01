"""Vorbereitung für behave: ein Browser für alle Szenarien, eine neue Seite pro Szenario.
Optional: BASE_URL, HEADED=1 (Fenster zeigen), CHROME_PATH (eigener Chrome statt Playwright-Chromium)."""
import os

from playwright.sync_api import sync_playwright


def before_all(context):
    context.base_url = os.environ.get("BASE_URL", "http://localhost:3000").rstrip("/")
    context.pw = sync_playwright().start()
    context.browser = context.pw.chromium.launch(
        headless=not os.environ.get("HEADED"),
        executable_path=os.environ.get("CHROME_PATH") or None,
    )


def before_scenario(context, scenario):
    context.page = context.browser.new_page(viewport={"width": 1280, "height": 900}, locale="de-CH")
    context.page.set_default_timeout(10_000)
    context.response = None


def after_scenario(context, scenario):
    context.page.close()


def after_all(context):
    context.browser.close()
    context.pw.stop()
