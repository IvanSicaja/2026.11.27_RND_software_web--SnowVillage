"""Schrittdefinitionen (Step Definitions): verbinden die deutschen Gherkin-Sätze mit Playwright-Code.
Ein Satz kann in vielen Szenarien wiederverwendet werden."""
import json
import urllib.request

from behave import given, then, when
from playwright.sync_api import expect


def split(liste):
    return [x.strip() for x in liste.split("|")]


# ---------- Angenommen / Wenn ----------
@given('ich bin auf der Seite "{pfad}"')
@when('ich die Seite "{pfad}" öffne')
def step_open(context, pfad):
    context.response = context.page.goto(context.base_url + pfad)


@when('ich auf "{selektor}" klicke')
def step_click(context, selektor):
    context.page.locator(selektor).first.click()


@when('ich auf den Link "{text}" klicke')
def step_click_link(context, text):
    context.page.get_by_role("link", name=text, exact=True).first.click()


@when("ich die Sprachauswahl öffne")
def step_open_lang(context):
    context.page.locator(".lang-btn").click()


@when('ich die Sprache "{name}" wähle')
def step_choose_lang(context, name):
    context.page.locator(".lang-menu a", has_text=name).click()


@when('ich die Jahreszeit "{name}" wähle')
def step_choose_season(context, name):
    context.page.locator(f'[data-pano-choice][data-title="{name}"]').click()


# ---------- Dann ----------
@then("ist der HTTP-Status {status:d}")
def step_status(context, status):
    assert context.response.status == status, f"HTTP {context.response.status}, erwartet {status}"


@then('enthält der Seitentitel "{text}"')
def step_title(context, text):
    assert text in context.page.title(), context.page.title()


@then('gibt es genau {anzahl:d} Elemente "{selektor}"')
def step_count(context, anzahl, selektor):
    expect(context.page.locator(selektor)).to_have_count(anzahl)


@then('lautet die Hauptüberschrift "{text}"')
def step_h1(context, text):
    expect(context.page.locator("h1")).to_have_text(text)


@then('zeigt das Hauptmenü die Einträge "{liste}"')
def step_menu(context, liste):
    expect(context.page.locator("#hauptnavigation a")).to_have_text(split(liste))


@then("öffnet jeder Menüeintrag eine Seite mit Hauptüberschrift")
def step_menu_each(context):
    hrefs = context.page.locator("#hauptnavigation a").evaluate_all("as => as.map(a => a.getAttribute('href'))")
    for href in hrefs:
        response = context.page.goto(context.base_url + href)
        assert response.status == 200, href
        expect(context.page.locator("main h1")).to_have_count(1)


@then('werden die Sprachen "{liste}" angeboten')
def step_langs(context, liste):
    expect(context.page.locator(".lang-menu .lang-name")).to_have_text(split(liste))


@then('ist die Adresse "{pfad}"')
def step_url(context, pfad):
    context.page.wait_for_url(context.base_url + pfad)


@then('ist die Seitensprache "{code}"')
def step_lang(context, code):
    expect(context.page.locator("html")).to_have_attribute("lang", code)


@then('enthält das Hauptmenü den Eintrag "{text}"')
def step_menu_has(context, text):
    expect(context.page.locator("#hauptnavigation").get_by_role("link", name=text, exact=True)).to_be_visible()


@then('heisst der Knopf "{selektor}" "{name}"')
def step_button_name(context, selektor, name):
    expect(context.page.locator(selektor)).to_have_attribute("aria-label", name)


@then("liefert die Wetter-Schnittstelle {anzahl:d} Vorschautage mit Min. und Max.")
def step_weather_api(context, anzahl):
    with urllib.request.urlopen(context.base_url + "/api/wetter", timeout=10) as res:
        data = json.load(res)
    assert len(data["forecast"]) == anzahl, len(data["forecast"])
    assert all(d["min"] is not None and d["max"] is not None for d in data["forecast"])


@then('enthält "{selektor}" den Text "{text}"')
def step_contains(context, selektor, text):
    expect(context.page.locator(selektor)).to_contain_text(text)


@then('zeigt die Karte die Kategorien "{liste}"')
def step_categories(context, liste):
    labels = context.page.locator("[data-map-filter]").evaluate_all(
        "bs => bs.map(b => { const c = b.cloneNode(true); c.querySelector('.chip-count')?.remove(); return c.textContent.trim(); })")
    assert labels == split(liste), labels


@then("wird die interaktive Karte geladen")
def step_map(context):
    context.page.locator("[data-map]").scroll_into_view_if_needed()
    expect(context.page.locator("[data-map]")).to_have_attribute("data-state", "ready")


@then('gibt es die Jahreszeiten "{liste}"')
def step_seasons(context, liste):
    titles = context.page.locator("[data-pano-choice]").evaluate_all("bs => bs.map(b => b.dataset.title)")
    assert titles == split(liste), titles


@then('ist nur die Jahreszeit "{name}" gewählt')
def step_season_selected(context, name):
    expect(context.page.locator('[data-pano-choice][aria-pressed="true"]')).to_have_count(1)
    expect(context.page.locator(f'[data-pano-choice][data-title="{name}"]')).to_have_attribute("aria-pressed", "true")


@then("ist die Grossansicht geöffnet")
def step_lightbox_open(context):
    expect(context.page.locator("dialog[data-lightbox]")).to_have_attribute("open", "")


@then("ist die Grossansicht geschlossen")
def step_lightbox_closed(context):
    expect(context.page.locator("dialog[data-lightbox]")).not_to_have_attribute("open", "")
