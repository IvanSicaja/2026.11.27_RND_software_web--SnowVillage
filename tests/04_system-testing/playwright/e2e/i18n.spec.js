// Mehrsprachigkeit im echten Browser: Sprachauswahl, Sprachwechsel, alle Sprachen fehlerfrei und barrierefrei.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { mockExternal } from './mocks.js';

const LANGS = [
  { code: 'bs', name: 'Bosanski', html: 'bs' },
  { code: 'de', name: 'Deutsch', html: 'de' },
  { code: 'en', name: 'English', html: 'en' },
  { code: 'zh', name: '中文', html: 'zh-CN' },
  { code: 'ru', name: 'Русский', html: 'ru' },
  { code: 'es', name: 'Español', html: 'es' },
  { code: 'fr', name: 'Français', html: 'fr' },
  { code: 'it', name: 'Italiano', html: 'it' },
];
const dict = (code) => JSON.parse(readFileSync(new URL(`../../../../main/web/locales/${code}.json`, import.meta.url), 'utf8'));
const url = (code, path = '/') => (code === 'de' ? path : path === '/' ? `/${code}` : `/${code}${path}`);

test.beforeEach(async ({ page }) => {
  await mockExternal(page);
});

function collectErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('response', (r) => r.status() >= 400 && r.url().startsWith('http://localhost') && errors.push(`${r.status()} ${r.url()}`));
  return errors;
}

test('Sprachauswahl oben rechts, links neben dem Menü-Knopf (Handy) bzw. ganz rechts (Computer)', async ({ page, isMobile }) => {
  for (const width of isMobile ? [320, 412] : [960, 1280, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const btn = page.locator('.lang-btn');
    await expect(btn).toBeVisible();
    await expect(btn).toHaveText(/DE/);
    const b = await btn.boundingBox();
    const header = await page.locator('.header-inner').boundingBox();
    const logo = await page.locator('.site-header .logo').boundingBox();
    // In der Kopfzeile, vertikal mittig, rechts vom Logo
    expect(Math.abs(b.y + b.height / 2 - (header.y + header.height / 2))).toBeLessThan(2);
    expect(b.x).toBeGreaterThan(logo.x + logo.width);
    const toggle = page.locator('[data-nav-toggle]');
    if (await toggle.isVisible()) {
      const tg = await toggle.boundingBox();
      expect(b.x + b.width).toBeLessThanOrEqual(tg.x); // links neben dem Menü-Knopf
      expect(tg.x - (b.x + b.width)).toBeLessThan(16); // direkt daneben
      expect(Math.abs(tg.x + tg.width - (header.x + header.width - parseFloat(await page.locator('.header-inner').evaluate((e) => getComputedStyle(e).paddingRight))))).toBeLessThan(2);
    } else {
      const nav = await page.locator('[data-nav]').boundingBox();
      expect(b.x).toBeGreaterThanOrEqual(nav.x + nav.width); // rechts vom Menü
      const pad = parseFloat(await page.locator('.header-inner').evaluate((e) => getComputedStyle(e).paddingRight));
      expect(Math.abs(b.x + b.width - (header.x + header.width - pad))).toBeLessThan(2); // ganz rechts
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  }
});

test('Sprachliste: 8 Sprachen in Eigenbezeichnung, aktuelle markiert, schliesst mit Esc und Klick daneben', async ({ page }) => {
  await page.goto('/galerie');
  const details = page.locator('[data-lang]');
  await page.locator('.lang-btn').click();
  await expect(details).toHaveAttribute('open', '');
  const links = page.locator('.lang-menu a');
  await expect(links).toHaveCount(8);
  expect((await links.locator('.lang-name').allTextContents())).toEqual(LANGS.map((l) => l.name));
  for (const l of LANGS) await expect(page.locator(`.lang-menu a[data-lang-link="${l.code}"]`)).toHaveAttribute('href', url(l.code, '/galerie'));
  await expect(page.locator('.lang-menu a[aria-current="true"]')).toHaveText(/Deutsch/);
  // Liste vollständig im Bild
  const menu = await page.locator('.lang-menu').boundingBox();
  const vw = await page.evaluate(() => window.innerWidth);
  expect(menu.x).toBeGreaterThanOrEqual(0);
  expect(menu.x + menu.width).toBeLessThanOrEqual(vw);
  await page.keyboard.press('Escape');
  await expect(details).not.toHaveAttribute('open', '');
  await expect(page.locator('.lang-btn')).toBeFocused();
  await page.locator('.lang-btn').click();
  await expect(details).toHaveAttribute('open', '');
  await page.mouse.click(8, (await page.evaluate(() => window.innerHeight)) - 8); // neben die Liste tippen
  await expect(details).not.toHaveAttribute('open', '');
});

test('Handy: Menü und Sprachauswahl sind nie gleichzeitig offen', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'nur Handy');
  await page.goto('/');
  const toggle = page.locator('[data-nav-toggle]');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.locator('.lang-btn').click();
  await expect(page.locator('[data-lang]')).toHaveAttribute('open', '');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('[data-lang]')).not.toHaveAttribute('open', '');
});

test('Sprache wechseln: Seite bleibt gleich, Menü und Links bleiben in der neuen Sprache', async ({ page, isMobile }) => {
  const errors = collectErrors(page);
  await page.goto('/galerie');
  await page.locator('.lang-btn').click();
  await page.locator('.lang-menu a[data-lang-link="en"]').click();
  await expect(page).toHaveURL(/\/en\/galerie$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('h1')).toHaveText('Pictures of Steinbach');
  await expect(page.locator('.lang-btn')).toHaveText(/EN/);
  // Über das Menü weiter – Sprache bleibt
  if (isMobile) await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'News' }).click();
  await expect(page).toHaveURL(/\/en\/blog$/);
  await page.getByRole('link', { name: 'Season opening on 12 December' }).click();
  await expect(page).toHaveURL(/\/en\/blog\/saisonstart$/);
  await expect(page.locator('.article-head .meta')).toContainText('1 November 2026');
  // Auf Chinesisch wechseln: gleicher Beitrag
  await page.locator('.lang-btn').click();
  await page.locator('.lang-menu a[data-lang-link="zh"]').click();
  await expect(page).toHaveURL(/\/zh\/blog\/saisonstart$/);
  await expect(page.locator('h1')).toHaveText('12 月 12 日雪季开幕');
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  // Zurück auf Deutsch: ohne Präfix
  await page.locator('.lang-btn').click();
  await page.locator('.lang-menu a[data-lang-link="de"]').click();
  await expect(page).toHaveURL(/localhost:\d+\/blog\/saisonstart$/);
  await expect(page.locator('h1')).toHaveText('Saisonstart am 12. Dezember');
  expect(errors).toEqual([]);
});

test('Sprachauswahl funktioniert auch ohne JavaScript', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await mockExternal(page);
  await page.goto('/info');
  await page.locator('.lang-btn').click();
  await page.locator('.lang-menu a[data-lang-link="fr"]').click();
  await expect(page).toHaveURL(/\/fr\/info$/);
  await expect(page.locator('h1')).toHaveText('Accès & contact');
  await ctx.close();
});

for (const l of LANGS) {
  test(`${l.name}: Startseite fehlerfrei, barrierefrei, ohne Überlauf; Wetter, Karussell und Menü übersetzt`, async ({ page, isMobile }) => {
    const errors = collectErrors(page);
    const d = dict(l.code);
    await page.goto(url(l.code));
    await expect(page.locator('html')).toHaveAttribute('lang', l.html);
    await expect(page.locator('h1')).toHaveCount(1);
    // Kopfzeile bleibt einzeilig (auch bei langen Menütexten)
    const headerH = await page.locator('.header-inner').evaluate((e) => e.getBoundingClientRect().height);
    const want = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header')));
    expect(Math.abs(headerH - want)).toBeLessThan(1);
    if (!isMobile) {
      const tops = await page.locator('[data-nav] a').evaluateAll((as) => as.map((a) => Math.round(a.getBoundingClientRect().top)));
      expect(new Set(tops).size).toBe(1);
    }
    // Wetter in der Sprache
    const card = page.locator('[data-weather]');
    await expect(card).toBeVisible();
    await expect(card.locator('[data-w-text]')).toHaveText(d['wx.73']);
    await expect(card.locator('tbody tr').nth(0).locator('.forecast-day')).toContainText(d['js.today']);
    await expect(card.locator('tbody tr').nth(1).locator('.forecast-desc')).toHaveText(d['wx.3']);
    await expect(card.locator('tbody tr').nth(0).locator('.forecast-precip')).toHaveText(d['js.snow'].replace('{n}', l.code === 'en' || l.code === 'zh' ? '8.2' : '8,2'));
    const dayName = await card.locator('tbody tr').nth(1).locator('.forecast-dayname-long').textContent();
    const expected = new Intl.DateTimeFormat({ bs: 'bs-BA', de: 'de-CH', en: 'en-GB', zh: 'zh-CN', ru: 'ru-RU', es: 'es-ES', fr: 'fr-FR', it: 'it-IT' }[l.code], { weekday: 'long', timeZone: 'UTC' }).format(new Date('2026-11-26T00:00:00Z'));
    expect(dayName.toLowerCase()).toBe(expected.toLowerCase());
    // Karussell-Knöpfe in der Sprache
    await expect(page.locator('[data-carousel-toggle]')).toHaveAttribute('aria-label', d['js.carouselPause']);
    await expect(page.locator('[data-carousel-sound]')).toHaveAttribute('aria-label', d['js.soundOff']);
    // Wetter-Chip im Bild
    await expect(page.locator('[data-weather-chip]')).toHaveAttribute('aria-label', new RegExp(d['wx.73']));
    // Lazy-Bilder laden, kein Überlauf, keine Fehler
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 700) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 25));
      }
    });
    await page.waitForLoadState('networkidle');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    const serious = axe.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
    expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

for (const l of LANGS.filter((x) => x.code !== 'de')) {
  test(`${l.name}: alle Unterseiten laden ohne Fehler und ohne Überlauf (auch 320 px)`, async ({ page, isMobile }) => {
    const errors = collectErrors(page);
    if (isMobile) await page.setViewportSize({ width: 320, height: 720 });
    for (const p of ['/ausflugsziele', '/panorama', '/galerie', '/videos', '/blog', '/blog/weihnachtssingen', '/dorfleben', '/info', '/impressum']) {
      await page.goto(url(l.code, p));
      await expect(page.locator('html')).toHaveAttribute('lang', l.html);
      await expect(page.locator('h1')).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), p).toBeLessThanOrEqual(0);
    }
    expect(errors).toEqual([]);
  });
}

test('Karte auf Englisch: Ebenen, Popup und Hinweise übersetzt, gespeicherte Ansicht sprachunabhängig', async ({ page, isMobile }) => {
  const errors = collectErrors(page);
  await page.goto('/en/ausflugsziele');
  const map = page.locator('[data-map]');
  await expect(map).toHaveAttribute('data-state', 'ready', { timeout: 15_000 });
  await expect(map).toHaveAttribute('data-base-layer', 'Satellit');
  await expect(map.locator('.leaflet-control-attribution')).toContainText('Imagery');
  const toggle = map.locator('.leaflet-control-layers-toggle');
  await expect(toggle).toHaveAttribute('title', 'Choose map view');
  const list = map.locator('.leaflet-control-layers-list');
  if (isMobile) await toggle.tap({ force: true });
  else await map.locator('.leaflet-control-layers').hover();
  await expect(list).toBeVisible();
  expect((await list.locator('label').allTextContents()).map((t) => t.trim())).toEqual(['Satellite', 'Satellite with labels', 'Map', 'Terrain']);
  await list.getByText('Terrain', { exact: true }).click();
  await expect(map).toHaveAttribute('data-base-layer', 'Gelände');
  // Gleiche Wahl gilt auch auf Deutsch
  await page.goto('/ausflugsziele');
  await expect(map).toHaveAttribute('data-state', 'ready', { timeout: 15_000 });
  await expect(map).toHaveAttribute('data-base-layer', 'Gelände');
  await page.goto('/en/ausflugsziele');
  await expect(map).toHaveAttribute('data-state', 'ready', { timeout: 15_000 });
  await expect(page.getByRole('button', { name: 'Hiking' })).toBeVisible();
  if (isMobile) await expect(map.locator('.map-activate')).toHaveText('Tap to move the map');
  await page.locator('[data-map-focus]').first().click();
  await expect(map.locator('.map-popup')).toContainText('Lake trail to the mountain lake');
  await expect(map.locator('.map-popup-link')).toHaveText('Start point in Google Maps');
  await expect(map.locator('.map-popup-meta')).toContainText('easy');
  expect(errors).toEqual([]);
});

test('Russisch: Panorama und Galerie mit übersetzten Texten', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/ru/panorama');
  await page.getByRole('button', { name: /Запустить панораму 360°/ }).click();
  await expect(page.locator('[data-pano-viewer]')).toHaveAttribute('data-state', 'ready', { timeout: 15_000 });
  await expect(page.locator('[data-pano-viewer]')).toHaveAttribute('aria-label', /Панорама 360°/);
  await page.goto('/ru/galerie');
  await page.locator('[data-gallery-item]').first().click();
  await expect(page.locator('[data-lightbox]')).toBeVisible();
  await expect(page.locator('[data-lightbox-caption]')).toContainText('Церковь зимой');
  await expect(page.getByRole('button', { name: 'Закрыть' })).toBeVisible();
  expect(errors).toEqual([]);
});
