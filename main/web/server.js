// Startet die Website:  npm start   (Port über PORT, Standard 3000)
import { readFileSync } from 'node:fs';
import { createApp } from './src/app.js';

const port = Number(process.env.PORT) || 3000;
const host = process.env.HOST || '0.0.0.0';

// Nur für Tests: WEATHER_FIXTURE=<Datei.json> liefert feste Wetterdaten (Open-Meteo-Format) statt des echten Wetterdienstes.
// Ohne diese Variable (Normalfall) fragt der Server wie immer Open-Meteo ab.
let weatherFetch;
if (process.env.WEATHER_FIXTURE) {
  const fixture = JSON.parse(readFileSync(process.env.WEATHER_FIXTURE, 'utf8'));
  weatherFetch = async () => ({ ok: true, status: 200, json: async () => fixture });
  console.log(`Testmodus: feste Wetterdaten aus ${process.env.WEATHER_FIXTURE}`);
}

const app = createApp({ weatherFetch });
const server = app.listen(port, host, () => {
  console.log(`Website läuft auf http://localhost:${port}`);
  app.locals.weather.get().catch(() => {}); // Wetter vorab laden
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5000).unref();
  });
}
