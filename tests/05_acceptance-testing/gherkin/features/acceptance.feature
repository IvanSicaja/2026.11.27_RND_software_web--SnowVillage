# language: de
# Abnahmetests in Gherkin (BDD). Jedes Szenario = ein Testfall aus test-specification.md (BDD-01 … BDD-10)
# = eine Anforderung (REQ-01 … REQ-10). Schlüsselwörter: Angenommen (Given) – Wenn (When) – Dann (Then) – Und (And).

Funktionalität: Website des Skidorfs Steinbach
  Als Besucher möchte ich alle Hauptfunktionen der Website nutzen können.

  @REQ-01 @BDD-01
  Szenario: Startseite öffnen
    Wenn ich die Seite "/" öffne
    Dann ist der HTTP-Status 200
    Und enthält der Seitentitel "Steinbach"
    Und gibt es genau 1 Elemente "h1"
    Und lautet die Hauptüberschrift "Willkommen in Steinbach"

  @REQ-02 @BDD-02
  Szenario: Alle Einträge des Hauptmenüs öffnen
    Angenommen ich bin auf der Seite "/"
    Dann zeigt das Hauptmenü die Einträge "Entdecken | 360° | Galerie | Videos | Aktuelles | Anreise & Kontakt"
    Und öffnet jeder Menüeintrag eine Seite mit Hauptüberschrift

  @REQ-03 @BDD-03
  Szenario: Sprache auf Englisch wechseln
    Angenommen ich bin auf der Seite "/"
    Wenn ich die Sprachauswahl öffne
    Dann werden die Sprachen "Bosanski | Deutsch | English | 中文 | Русский | Español | Français | Italiano" angeboten
    Wenn ich die Sprache "English" wähle
    Dann ist die Adresse "/en"
    Und ist die Seitensprache "en"
    Und enthält das Hauptmenü den Eintrag "Gallery"

  @REQ-04 @BDD-04
  Szenario: Diashow im Startbild anhalten
    Angenommen ich bin auf der Seite "/"
    Dann gibt es genau 5 Elemente "[data-carousel] [data-slide]"
    Und heisst der Knopf "[data-carousel-toggle]" "Diashow anhalten"
    Wenn ich auf "[data-carousel-toggle]" klicke
    Dann heisst der Knopf "[data-carousel-toggle]" "Diashow starten"

  @REQ-05 @BDD-05
  Szenario: Wetter für heute und die nächsten 7 Tage
    Dann liefert die Wetter-Schnittstelle 7 Vorschautage mit Min. und Max.
    Angenommen ich bin auf der Seite "/"
    Dann gibt es genau 8 Elemente "[data-w-forecast] tbody tr"
    Und enthält "[data-w-forecast] tbody tr.is-today .forecast-day" den Text "Heute"

  @REQ-06 @BDD-06
  Szenario: Karte mit Routen und Google-Maps-Links
    Angenommen ich bin auf der Seite "/ausflugsziele"
    Dann zeigt die Karte die Kategorien "Wandern | Laufen | Velo | Aussicht & Sehenswertes"
    Und gibt es genau 14 Elemente "[data-route-list] .route-item"
    Und gibt es genau 14 Elemente "[data-route-list] .route-item a[href^='https://www.google.com/maps']"
    Und wird die interaktive Karte geladen

  @REQ-07 @BDD-07
  Szenario: 360°-Ansicht einer Jahreszeit wählen
    Angenommen ich bin auf der Seite "/panorama"
    Dann gibt es die Jahreszeiten "Winter | Frühling | Sommer | Herbst"
    Wenn ich die Jahreszeit "Winter" wähle
    Dann ist nur die Jahreszeit "Winter" gewählt
    Wenn ich die Jahreszeit "Sommer" wähle
    Dann ist nur die Jahreszeit "Sommer" gewählt

  @REQ-08 @BDD-08
  Szenario: Galerie-Bild gross ansehen und schliessen
    Angenommen ich bin auf der Seite "/galerie"
    Dann gibt es genau 12 Elemente "[data-gallery-item]"
    Wenn ich auf "[data-gallery-item]" klicke
    Dann ist die Grossansicht geöffnet
    Wenn ich auf "[data-lightbox-close]" klicke
    Dann ist die Grossansicht geschlossen

  @REQ-09 @BDD-09
  Szenario: Blog-Beitrag öffnen
    Angenommen ich bin auf der Seite "/blog"
    Dann gibt es genau 4 Elemente ".article-card"
    Wenn ich auf den Link "Saisonstart am 12. Dezember" klicke
    Dann ist die Adresse "/blog/saisonstart"
    Und lautet die Hauptüberschrift "Saisonstart am 12. Dezember"

  @REQ-10 @BDD-10
  Szenario: Unbekannte Adresse zeigt die Fehlerseite
    Wenn ich die Seite "/gibt-es-nicht" öffne
    Dann ist der HTTP-Status 404
    Und lautet die Hauptüberschrift "Diese Seite gibt es nicht."
    Wenn ich auf den Link "Zur Startseite" klicke
    Dann ist die Adresse "/"
