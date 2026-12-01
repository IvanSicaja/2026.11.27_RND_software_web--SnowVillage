// Mehrsprachigkeit: Sprachdateien vollständig, Inhalte übersetzt, jede Seite in jeder Sprache korrekt.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, mkdtempSync, cpSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../../../main/web/src/app.js';
import { createContentStore, deepMerge } from '../../../main/web/src/content.js';
import { LANGS, splitLangPath, localePath, createTranslator, clientStrings } from '../../../main/web/src/i18n.js';
import { escapeHtml, raw as rawHtml } from '../../../main/web/src/html.js';

const DATA = new URL('../../../data', import.meta.url).pathname;
const LOCALES = new URL('../../../main/web/locales', import.meta.url).pathname;
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
const de = readJson(join(LOCALES, 'de.json'));
const OTHER = LANGS.filter((l) => l.code !== 'de');
const placeholders = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

let server;
let base;
before(async () => {
  const weatherFetch = async () => ({ ok: true, json: async () => ({ current: { temperature_2m: -3, apparent_temperature: -7, weather_code: 73, wind_speed_10m: 9, is_day: 1 }, daily: {} }) });
  server = createApp({ siteUrl: 'https://steinbach.example', weatherFetch }).listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());
const get = (path) => fetch(base + path, { redirect: 'manual' });

/* ---------- Sprachdateien ---------- */
test('Genau 8 Sprachen in der gewünschten Reihenfolge', () => {
  assert.deepEqual(LANGS.map((l) => l.code), ['bs', 'de', 'en', 'zh', 'ru', 'es', 'fr', 'it']);
  assert.deepEqual(LANGS.map((l) => l.name), ['Bosanski', 'Deutsch', 'English', '中文', 'Русский', 'Español', 'Français', 'Italiano']);
});

for (const l of LANGS) {
  test(`Oberflächentexte ${l.code}: alle Schlüssel, nichts leer, gleiche Platzhalter`, () => {
    const d = readJson(join(LOCALES, `${l.code}.json`));
    assert.deepEqual(Object.keys(d).sort(), Object.keys(de).sort());
    for (const [k, v] of Object.entries(d)) {
      assert.equal(typeof v, 'string', k);
      assert.ok(v.trim().length > 0, `${k} ist leer`);
      assert.deepEqual(placeholders(v), placeholders(de[k]), `Platzhalter in ${k}`);
    }
  });
}

test('Übersetzer: Platzhalter, HTML-Bausteine, Rückfall auf Deutsch', () => {
  const t = createTranslator('en');
  assert.equal(t('hero.show', { i: 3 }), 'Show image 3');
  assert.equal(t('gibt.es.nicht'), 'gibt.es.nicht');
  assert.equal(t.html('imp.creditsText', { link: rawHtml('<a href="#">U</a>') }).value, 'Photos from <a href="#">U</a> (Unsplash licence):');
  assert.equal(t.html('imp.creditsText', { link: '<b>' }).value, 'Photos from &lt;b&gt; (Unsplash licence):'); // Text wird escaped
  const s = clientStrings('fr');
  assert.equal(s['wx.73'], 'Neige');
  assert.ok(Object.keys(s).every((k) => /^(js|wx|tile)\./.test(k)));
});

test('Adressen: Präfix lösen und setzen', () => {
  assert.deepEqual(splitLangPath('/en/galerie'), { lang: 'en', path: '/galerie' });
  assert.deepEqual(splitLangPath('/zh'), { lang: 'zh', path: '/' });
  assert.deepEqual(splitLangPath('/galerie'), { lang: 'de', path: '/galerie' });
  assert.deepEqual(splitLangPath('/de/galerie'), { lang: 'de', path: '/de/galerie' }); // Deutsch hat kein Präfix
  assert.deepEqual(splitLangPath('/english'), { lang: 'de', path: '/english' });
  assert.equal(localePath('en', '/'), '/en');
  assert.equal(localePath('ru', '/blog/saisonstart'), '/ru/blog/saisonstart');
  assert.equal(localePath('de', '/info'), '/info');
  assert.equal(localePath('fr', 'https://example.com/x'), 'https://example.com/x');
});

test('deepMerge: Listen pro Eintrag, fehlende Texte bleiben, Typen werden nicht vertauscht', () => {
  const a = { x: 'de', list: [{ t: 'a', src: 1 }, { t: 'b', src: 2 }], n: 5 };
  const r = deepMerge(a, { x: 'en', list: [{ t: 'A' }], n: 'falsch' });
  assert.deepEqual(r, { x: 'en', list: [{ t: 'A', src: 1 }, { t: 'b', src: 2 }], n: 5 });
});

/* ---------- Inhalte ---------- */
const store = createContentStore(DATA);
const TEXT_PATHS = {
  site: ['tagline', 'description', 'hero.eyebrow', 'hero.title', 'hero.text', 'intro.title', 'intro.text', 'intro.weatherTitle', 'contact.organisation', 'contact.country', 'village.title', 'village.text'],
  siteLists: { 'hero.slides': ['alt'], facts: ['label'], arrival: ['title', 'text'], 'village.items': ['title', 'text', 'alt'], 'contact.hours': [null] },
  mediaLists: { panoramas: ['text'], gallery: ['alt', 'caption'], videos: ['title', 'text'], places: ['title', 'distance', 'kind', 'text'] },
};
const raw = Object.fromEntries(OTHER.map((l) => [l.code, readJson(join(DATA, 'translations', `${l.code}.json`))]));
const at = (obj, path) => path.split('.').reduce((o, k) => o?.[k], obj);

for (const l of OTHER) {
  test(`Inhalte ${l.code}: alle Texte übersetzt (Seite, Medien, Karte, Artikel)`, () => {
    const loc = store.localized(l.code);
    for (const p of TEXT_PATHS.site) assert.notEqual(at(loc.site, p), at(store.site, p), `site.${p}`);
    for (const [p, keys] of Object.entries(TEXT_PATHS.siteLists)) {
      at(store.site, p).forEach((item, i) => {
        for (const k of keys) {
          const orig = k ? item[k] : item;
          const tr = k ? at(loc.site, p)[i][k] : at(loc.site, p)[i];
          // gleich wie im Original nur, wenn die Übersetzungsdatei es ausdrücklich so festlegt (z. B. Eigenname "FC Steinbach")
          const explicit = k ? at(raw[l.code].site, p)?.[i]?.[k] : at(raw[l.code].site, p)?.[i];
          assert.ok(tr && (tr !== orig || explicit === orig), `site.${p}[${i}].${k}`);
        }
      });
    }
    for (const [p, keys] of Object.entries(TEXT_PATHS.mediaLists)) {
      store.media[p].forEach((item, i) => {
        for (const k of keys) assert.ok(loc.media[p][i][k] && (loc.media[p][i][k] !== item[k] || k === 'title'), `media.${p}[${i}].${k}`);
        // Bilder, Koordinaten usw. bleiben gleich
        for (const k of ['src', 'image', 'preview', 'youtubeId', 'lat', 'lon', 'id', 'w', 'h']) assert.deepEqual(loc.media[p][i][k], item[k]);
      });
    }
    assert.equal(loc.mapItems.length, store.mapItems.length);
    loc.mapItems.forEach((m, i) => {
      assert.notEqual(m.name, store.mapItems[i].name, `Karte: ${store.mapItems[i].name}`);
      assert.notEqual(m.description, store.mapItems[i].description);
      assert.deepEqual(m.coords, store.mapItems[i].coords);
    });
    assert.equal(loc.articles.length, store.articles.length);
    loc.articles.forEach((a, i) => {
      const o = store.articles[i];
      assert.ok(a.translated, `Artikel ${o.slug} ohne Übersetzung`);
      assert.equal(a.slug, o.slug);
      assert.equal(a.date.getTime(), o.date.getTime());
      assert.equal(a.image, o.image);
      for (const k of ['title', 'excerpt', 'html']) assert.ok(a[k] && a[k] !== o[k], `${o.slug}.${k}`);
      assert.ok(a.category, `${o.slug}.category`); // kann gleich sein (z. B. "Tradition")
    });
  });
}

test('Übersetzte Artikel: interne Links bekommen das Sprach-Präfix', () => {
  const a = store.article('neues-panorama', 'en');
  assert.match(a.html, /href="\/en\/panorama"/);
  assert.match(store.article('neues-panorama', 'de').html, /href="\/panorama"/);
});

test('Fehlende Übersetzung fällt auf Deutsch zurück (kein Fehler)', () => {
  const dir = mkdtempSync(join(tmpdir(), 'steinbach-i18n-'));
  cpSync(DATA, dir, { recursive: true });
  writeFileSync(join(dir, 'translations', 'it.json'), '{ "site": { "tagline": "Solo questo" } }');
  for (const f of readdirSync(join(dir, 'articles'))) if (f.endsWith('.it.md')) writeFileSync(join(dir, 'articles', f), 'kaputt ohne Front-Matter');
  const s = createContentStore(dir);
  const it = s.localized('it');
  assert.equal(it.site.tagline, 'Solo questo');
  assert.equal(it.site.intro.title, s.site.intro.title);
  assert.equal(it.mapItems[0].name, s.mapItems[0].name);
  assert.equal(it.articles.length, s.articles.length);
});

/* ---------- Seiten in allen Sprachen ---------- */
const PAGES = ['/', '/ausflugsziele', '/panorama', '/galerie', '/videos', '/blog', '/blog/saisonstart', '/dorfleben', '/info', '/impressum'];
const ASSET = /^\/(css|js|fonts|vendor|images|audio|panoramen|favicon|api)/;

// Deutsche Texte, die in einer übersetzten Seite nicht mehr vorkommen dürfen
function germanLeftovers(lang) {
  const own = readJson(join(LOCALES, `${lang}.json`));
  const ui = Object.entries(de).filter(([k, v]) => !/^(wx|tile)\./.test(k) && v.length >= 6 && own[k] !== v).map(([, v]) => v.split(/\{\w+\}/)[0].trim()).filter((v) => v.length >= 6);
  const content = [store.site.tagline, store.site.hero.title, store.site.intro.text, store.site.village.text, ...store.media.places.map((p) => p.text), ...store.mapItems.map((m) => m.description), ...store.articles.map((a) => a.excerpt)];
  return [...new Set([...ui, ...content])];
}

for (const l of LANGS) {
  test(`Alle Seiten auf ${l.name}: Sprache, Links, Sprachauswahl, keine deutschen Reste`, async () => {
    const t = createTranslator(l.code);
    const leftovers = l.code === 'de' ? [] : germanLeftovers(l.code);
    for (const page of PAGES) {
      const url = localePath(l.code, page);
      const res = await get(url);
      assert.equal(res.status, 200, url);
      assert.equal(res.headers.get('content-language'), l.htmlLang);
      const body = await res.text();
      assert.match(body, new RegExp(`^<!doctype html><html lang="${l.htmlLang}"`), url);
      assert.ok(body.includes(`<link rel="canonical" href="https://steinbach.example${url}">`), `canonical ${url}`);
      assert.equal((body.match(/<link rel="alternate" hreflang=/g) || []).length, 9, `hreflang ${url}`);
      assert.equal((body.match(/<h1[\s>]/g) || []).length, 1);
      assert.ok(!/undefined|\[object Object\]|NaN|>\s*(nav|js|home|weather)\.[a-zA-Z]+\s*</.test(body), `Platzhalter in ${url}`);
      // Menü in der richtigen Sprache
      assert.ok(body.includes(`>${escapeHtml(t('nav.gallery'))}</a>`), `Menü ${url}`);
      // Alle internen Seiten-Links bleiben in der Sprache
      const withoutSwitcher = body.replace(/<ul class="lang-menu"[\s\S]*?<\/ul>/, '');
      for (const [, href] of withoutSwitcher.matchAll(/<a\b[^>]*\shref="(\/[^"]*)"/g)) {
        if (ASSET.test(href)) continue;
        if (l.code === 'de') assert.ok(!/^\/(bs|en|zh|ru|es|fr|it)(\/|$)/.test(href), `${url}: Link ${href}`);
        else assert.ok(href === `/${l.code}` || href.startsWith(`/${l.code}/`), `${url}: Link ${href}`);
      }
      // Sprachauswahl: 8 Links auf dieselbe Seite, aktuelle Sprache markiert
      const links = [...body.matchAll(/<a href="([^"]+)" hreflang="[^"]+" lang="[^"]+" data-lang-link="(\w+)"( aria-current="true")?>/g)];
      assert.equal(links.length, 8, `Sprachauswahl ${url}`);
      for (const [, href, code, current] of links) {
        assert.equal(href, localePath(code, page));
        assert.equal(Boolean(current), code === l.code);
      }
      for (const g of leftovers) assert.ok(!body.includes(escapeHtml(g)), `${url}: deutscher Text "${g}"`);
    }
  });
}

test('Sprachadressen: /en/ leitet auf /en um, unbekannte Sprache und Seite = 404 in der Sprache', async () => {
  let res = await get('/en/');
  assert.equal(res.status, 301);
  assert.equal(res.headers.get('location'), '/en');
  res = await get('/fr/galerie/');
  assert.equal(res.status, 301);
  assert.equal(res.headers.get('location'), '/fr/galerie');
  res = await get('/xx/galerie');
  assert.equal(res.status, 404);
  res = await get('/ru/gibt-es-nicht');
  assert.equal(res.status, 404);
  const body = await res.text();
  assert.match(body, /<html lang="ru"/);
  assert.ok(body.includes('Такой страницы нет.'));
  res = await get('/zh/blog/gibt-es-nicht');
  assert.equal(res.status, 404);
});

test('RSS-Feed und Sitemap pro Sprache', async () => {
  const feed = await (await get('/es/blog/feed.xml')).text();
  assert.match(feed, /<language>es<\/language>/);
  assert.match(feed, /<link>https:\/\/steinbach\.example\/es\/blog\/saisonstart<\/link>/);
  assert.match(feed, /Inicio de temporada/);
  const map = await (await get('/sitemap.xml')).text();
  for (const l of LANGS) assert.ok(map.includes(`<loc>https://steinbach.example${localePath(l.code, '/galerie')}</loc>`), l.code);
  assert.ok(map.includes('hreflang="zh-CN"'));
});

test('Karte: Kategorien, Routen, Schwierigkeit und Kartenansichten übersetzt', async () => {
  const body = await (await get('/it/ausflugsziele')).text();
  const data = JSON.parse(body.match(/<script type="application\/json" data-map-data>([\s\S]*?)<\/script>/)[1]);
  assert.deepEqual(data.categories.map((c) => c.label), ['Escursioni', 'Corsa', 'Bici', 'Panorami e attrazioni']);
  assert.equal(data.items[0].name, 'Sentiero del lago alpino');
  assert.equal(data.items[0].difficulty, 'facile');
  assert.equal(data.dec, ',');
  assert.deepEqual(data.tiles.map((x) => [x.name, x.label]), [['Satellit', 'Satellite'], ['Satellit mit Beschriftung', 'Satellite con nomi'], ['Karte', 'Mappa'], ['Gelände', 'Rilievo']]);
  assert.match(body, /hl=it&amp;output=embed/);
});

test('Browser-Texte sind pro Sprache eingebettet', async () => {
  const body = await (await get('/zh')).text();
  const json = JSON.parse(body.match(/<script type="application\/json" id="i18n">([\s\S]*?)<\/script>/)[1]);
  assert.equal(json.lang, 'zh');
  assert.equal(json.locale, 'zh-CN');
  assert.equal(json.s['js.today'], '今天');
  assert.equal(json.s['wx.0'], '晴');
});

test('CSS-Klassen der Orte bleiben gleich (aus dem Original)', async () => {
  const body = await (await get('/ru/ausflugsziele')).text();
  for (const c of ['wasser', 'stein', 'holz', 'metall']) assert.ok(body.includes(`tag--${c}"`), c);
});
