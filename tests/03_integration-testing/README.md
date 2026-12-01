# 03 · Integration Testing (Integrationstest)

**Frage:** Arbeiten die Teile *zusammen* richtig – Server, Inhalte, Sprachen, Wetter-Schnittstelle?
**Testbasis:** Architektur. **Wer:** Entwickler. **Art:** Schnittstellen über echte HTTP-Anfragen, ohne Browser.

| Datei | Prüft |
|---|---|
| `node-test/server.test.js` | Alle Seiten und Adressen, Sicherheits-Header, Wetter-Schnittstelle (auch bei Ausfall), Sitemap, RSS, 404 |
| `node-test/i18n.test.js` | 8 Sprachen: alle Texte vorhanden, jede Seite in jeder Sprache, keine deutschen Reste, Links bleiben in der Sprache |

**Ausführen** (im Ordner `main/web`): `npm run test:integration`
Der Server wird im Test selbst gestartet (zufälliger Port), der Wetterdienst durch feste Daten ersetzt (**Test Double**).
