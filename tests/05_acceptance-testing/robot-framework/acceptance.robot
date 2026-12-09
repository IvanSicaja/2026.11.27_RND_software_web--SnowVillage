*** Settings ***
Documentation     Abnahmetests mit Robot Framework + SeleniumLibrary (echter Chrome-Browser).
...               Jeder Testfall = ein Testfall aus test-specification.md (RF-01 … RF-10) = eine Anforderung (REQ-01 … REQ-10).
...               Start:  robot --outputdir results acceptance.robot
...               Optional:  --variable BASE_URL:http://localhost:3100   --variable HEADED:True
Library           SeleniumLibrary    timeout=10s    implicit_wait=0s
Library           Collections
Library           RequestsHelper.py
Suite Setup       Browser Öffnen
Suite Teardown    Close All Browsers
Test Tags         acceptance


*** Variables ***
${BASE_URL}       %{BASE_URL=http://localhost:3000}
${HEADED}         False
${CHROME_PATH}    %{CHROME_PATH=}
${CHROMEDRIVER}   %{CHROMEDRIVER=}
@{MENU}           Entdecken    360°    Galerie    Videos    Aktuelles    Anreise & Kontakt
@{SPRACHEN}       Bosanski    Deutsch    English    中文    Русский    Español    Français    Italiano
@{KATEGORIEN}     Wandern    Laufen    Velo    Aussicht & Sehenswertes
@{JAHRESZEITEN}   Winter    Frühling    Sommer    Herbst


*** Test Cases ***
RF-01 Startseite (REQ-01)
    [Documentation]    Startseite antwortet, Titel enthält „Steinbach“, genau eine Hauptüberschrift.
    [Tags]    REQ-01
    HTTP Status Sollte Sein    /    200
    Seite Öffnen    /
    ${titel}=    Get Title
    Should Contain    ${titel}    Steinbach
    Page Should Contain Element    css:h1    limit=1
    Element Text Should Be    css:h1    Willkommen in Steinbach

RF-02 Hauptmenü (REQ-02)
    [Documentation]    6 Menüeinträge; jeder öffnet eine Seite mit Überschrift.
    [Tags]    REQ-02
    Seite Öffnen    /
    ${texte}=    Texte Aller Elemente    css:#hauptnavigation a
    Lists Should Be Equal    ${texte}    ${MENU}
    FOR    ${eintrag}    IN    @{MENU}
        Seite Öffnen    /
        Click Link    ${eintrag}
        Wait Until Page Contains Element    css:main h1
        ${pfad}=    Aktueller Pfad
        HTTP Status Sollte Sein    ${pfad}    200
    END

RF-03 Sprachauswahl (REQ-03)
    [Documentation]    8 Sprachen; nach Wahl von „English“: Adresse /en, lang="en", Menü „Gallery“.
    [Tags]    REQ-03
    Seite Öffnen    /
    Click Element    css:.lang-btn
    ${namen}=    Texte Aller Elemente    css:.lang-menu .lang-name
    Lists Should Be Equal    ${namen}    ${SPRACHEN}
    Click Element    css:.lang-menu a[data-lang-link="en"]
    Wait Until Location Is    ${BASE_URL}/en
    Element Attribute Value Should Be    css:html    lang    en
    Page Should Contain Element    xpath://nav[@id="hauptnavigation"]//a[normalize-space()="Gallery"]

RF-04 Bildkarussell (REQ-04)
    [Documentation]    5 Bilder; Klick auf Pause ändert den Knopf zu „Diashow starten“.
    [Tags]    REQ-04
    Seite Öffnen    /
    Page Should Contain Element    css:[data-carousel] [data-slide]    limit=5
    Element Attribute Value Should Be    css:[data-carousel-toggle]    aria-label    Diashow anhalten
    Sicher Klicken    css:[data-carousel-toggle]
    Wait Until Page Contains Element    css:[data-carousel-toggle][aria-label="Diashow starten"]

RF-05 Wetter heute und 7 Tage (REQ-05)
    [Documentation]    Wettertabelle mit 8 Zeilen, erste Zeile „Heute“; Schnittstelle liefert 7 Folgetage.
    [Tags]    REQ-05
    ${tage}=    Anzahl Vorschautage
    Should Be Equal As Integers    ${tage}    7
    Seite Öffnen    /
    Wait Until Element Is Visible    css:[data-weather]
    Page Should Contain Element    css:[data-w-forecast] tbody tr    limit=8
    Element Should Contain    css:[data-w-forecast] tbody tr.is-today .forecast-day    Heute

RF-06 Karte mit Routen (REQ-06)
    [Documentation]    4 Kategorien, 14 Einträge mit Google-Maps-Link, interaktive Karte lädt.
    [Tags]    REQ-06
    Seite Öffnen    /ausflugsziele
    ${kategorien}=    Execute Javascript
    ...    return [...document.querySelectorAll('[data-map-filter]')].map(b => { const c = b.cloneNode(true); c.querySelector('.chip-count')?.remove(); return c.textContent.trim(); });
    Lists Should Be Equal    ${kategorien}    ${KATEGORIEN}
    Page Should Contain Element    css:[data-route-list] .route-item    limit=14
    Page Should Contain Element    css:[data-route-list] .route-item a[href^="https://www.google.com/maps"]    limit=14
    Execute Javascript    document.querySelector('[data-map]').scrollIntoView()
    Wait Until Page Contains Element    css:[data-map][data-state="ready"]

RF-07 360°-Panorama (REQ-07)
    [Documentation]    4 Jahreszeiten; nach Klick ist genau die gewählte markiert.
    [Tags]    REQ-07
    Seite Öffnen    /panorama
    FOR    ${jahreszeit}    IN    @{JAHRESZEITEN}
        Page Should Contain Element    css:[data-pano-choice][data-title="${jahreszeit}"]
    END
    FOR    ${jahreszeit}    IN    Winter    Sommer
        Sicher Klicken    css:[data-pano-choice][data-title="${jahreszeit}"]
        Page Should Contain Element    css:[data-pano-choice][aria-pressed="true"]    limit=1
        Element Attribute Value Should Be    css:[data-pano-choice][data-title="${jahreszeit}"]    aria-pressed    true
    END

RF-08 Galerie mit Grossansicht (REQ-08)
    [Documentation]    12 Bilder; Klick öffnet die Grossansicht, „Schliessen“ schliesst sie.
    [Tags]    REQ-08
    Seite Öffnen    /galerie
    Page Should Contain Element    css:[data-gallery-item]    limit=12
    Sicher Klicken    css:[data-gallery-item]
    Wait Until Page Contains Element    css:dialog[data-lightbox][open]
    Sicher Klicken    css:[data-lightbox-close]
    Wait Until Page Does Not Contain Element    css:dialog[data-lightbox][open]

RF-09 Blog (REQ-09)
    [Documentation]    4 Beiträge; „Saisonstart am 12. Dezember“ öffnet den Beitrag.
    [Tags]    REQ-09
    Seite Öffnen    /blog
    Page Should Contain Element    css:.article-card    limit=4
    Sicher Klicken    link:Saisonstart am 12. Dezember
    Wait Until Location Is    ${BASE_URL}/blog/saisonstart
    Element Text Should Be    css:h1    Saisonstart am 12. Dezember

RF-10 Fehlerseite 404 (REQ-10)
    [Documentation]    Unbekannte Adresse: HTTP 404, Meldung, Link „Zur Startseite“ funktioniert.
    [Tags]    REQ-10
    HTTP Status Sollte Sein    /gibt-es-nicht    404
    Seite Öffnen    /gibt-es-nicht
    Element Text Should Be    css:h1    Diese Seite gibt es nicht.
    Sicher Klicken    link:Zur Startseite
    Wait Until Location Is    ${BASE_URL}/
    Element Text Should Be    css:h1    Willkommen in Steinbach


*** Keywords ***
Browser Öffnen
    [Documentation]    Chrome in Computer-Grösse (1280×900) öffnen, standardmässig unsichtbar (headless).
    ${options}=    Evaluate    selenium.webdriver.ChromeOptions()    modules=selenium.webdriver
    IF    not ${HEADED}    Call Method    ${options}    add_argument    --headless\=new
    Call Method    ${options}    add_argument    --window-size\=1280,900
    # Für Linux-Container / CI (Chrome als root); auf einem normalen PC ohne Wirkung
    Call Method    ${options}    add_argument    --no-sandbox
    Call Method    ${options}    add_argument    --disable-dev-shm-usage
    IF    '${CHROME_PATH}' != ''    Evaluate    setattr($options, 'binary_location', $CHROME_PATH)
    IF    '${CHROMEDRIVER}' != ''
        Open Browser    about:blank    chrome    options=${options}    executable_path=${CHROMEDRIVER}
    ELSE
        Open Browser    about:blank    chrome    options=${options}
    END

Seite Öffnen
    [Arguments]    ${pfad}
    Go To    ${BASE_URL}${pfad}

Sicher Klicken
    [Documentation]    Element sofort in die Bildmitte holen (ohne weiches Scrollen) und klicken.
    [Arguments]    ${locator}
    Wait Until Page Contains Element    ${locator}
    ${element}=    Get WebElement    ${locator}
    Execute Javascript    arguments[0].scrollIntoView({block: 'center', behavior: 'instant'})    ARGUMENTS    ${element}
    Wait Until Element Is Enabled    ${locator}
    Click Element    ${locator}

Texte Aller Elemente
    [Arguments]    ${locator}
    ${elemente}=    Get WebElements    ${locator}
    ${texte}=    Create List
    FOR    ${e}    IN    @{elemente}
        ${t}=    Get Text    ${e}
        Append To List    ${texte}    ${t}
    END
    RETURN    ${texte}

Aktueller Pfad
    ${url}=    Get Location
    ${pfad}=    Evaluate    $url.replace($BASE_URL, '') or '/'
    RETURN    ${pfad}
