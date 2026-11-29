import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mockExternal, WEATHER } from './mocks.js';

const PAGES = ['/', '/ausflugsziele', '/panorama', '/galerie', '/videos', '/blog', '/dorfleben', '/blog/saisonstart', '/blog/weihnachtssingen', '/info', '/impressum'];

// Externe Dienste (Fotos, Karte, YouTube, Wetter) im Test durch lokale Daten ersetzen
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

for (const path of PAGES) {
  test(`${path}: lädt ohne Fehler, ohne horizontales Scrollen, barrierefrei`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto(path);
    await expect(page.locator('h1')).toHaveCount(1);
    // Alle Bilder laden (lazy Bilder durch Scrollen auslösen)
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 30));
      }
    });
    await page.waitForLoadState('networkidle');
    const broken = await page.evaluate(() =>
      [...document.images].filter((i) => i.currentSrc && i.complete && i.naturalWidth === 0).map((i) => i.currentSrc),
    );
    expect(broken, 'kaputte Bilder').toEqual([]);
    const fallbacks = await page.locator('img[data-fallback="done"]').count();
    expect(fallbacks, 'Ersatzbilder verwendet').toBe(0);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, 'horizontaler Überlauf').toBeLessThanOrEqual(0);

    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    const serious = axe.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
    expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('Navigation funktioniert (Desktop & Handy-Menü)', async ({ page, isMobile }) => {
  await page.goto('/');
  if (isMobile) {
    const toggle = page.getByRole('button', { name: 'Menü' });
    await expect(page.locator('[data-nav] a').first()).toBeHidden();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
  }
  await page.getByRole('navigation', { name: 'Hauptnavigation' }).getByRole('link', { name: 'Galerie' }).click();
  await expect(page).toHaveURL(/\/galerie$/);
  await expect(page.locator('[data-nav] a[href="/galerie"]')).toHaveAttribute('aria-current', 'page');
});

test('Skip-Link springt zum Inhalt', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Tastatur nur Desktop');
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Zum Inhalt springen' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#inhalt$/);
});

test('360°-Panorama startet, dreht und wechselt den Standort', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/panorama');
  const viewer = page.locator('[data-pano-viewer]');
  await page.getByRole('button', { name: /360° Rundblick starten/ }).click();
  await expect(viewer).toHaveAttribute('data-state', 'ready', { timeout: 15_000 });
  await expect(viewer.locator('canvas')).toBeVisible();
  await expect(page.locator('.pnlm-fullscreen-toggle-button')).toBeVisible();

  // Ziehen dreht die Ansicht
  const box = await viewer.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 - 200, box.y + box.height / 2, { steps: 8 });
  await page.mouse.up();

  await expect(page.locator('[data-pano-choice]')).toHaveCount(4);
  const other = page.locator('[data-pano-choice][aria-pressed="false"]').first();
  const season = (await other.textContent()).trim();
  const text = await other.getAttribute('data-text');
  await other.click();
  await expect(page.getByRole('button', { name: season })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-pano-caption]')).toHaveText(text);
  await expect(viewer).toHaveAttribute('data-state', 'ready', { timeout: 15_000 });
  await expect(viewer).toHaveAttribute('aria-label', new RegExp(season));
  expect(errors).toEqual([]);
});

test('Galerie: Lightbox mit Blättern, Tastatur und Schliessen', async ({ page, isMobile }) => {
  await page.goto('/galerie');
  const items = page.locator('[data-gallery-item]');
  const total = await items.count();
  expect(total).toBeGreaterThan(3);
  await items.first().click();
  const dialog = page.locator('[data-lightbox]');
  await expect(dialog).toBeVisible();
  const img = dialog.locator('[data-lightbox-img]');
  await expect.poll(() => img.evaluate((i) => i.complete && i.naturalWidth)).toBeGreaterThan(0);
  await expect(dialog.locator('[data-lightbox-count]')).toHaveText(`1 / ${total}`);

  await dialog.getByRole('button', { name: 'Nächstes Bild' }).click();
  await expect(dialog.locator('[data-lightbox-count]')).toHaveText(`2 / ${total}`);
  await dialog.getByRole('button', { name: 'Vorheriges Bild' }).click();
  await dialog.getByRole('button', { name: 'Vorheriges Bild' }).click();
  await expect(dialog.locator('[data-lightbox-count]')).toHaveText(`${total} / ${total}`);

  if (!isMobile) {
    await page.keyboard.press('ArrowRight');
    await expect(dialog.locator('[data-lightbox-count]')).toHaveText(`1 / ${total}`);
    await page.keyboard.press('Escape');
  } else {
    await dialog.getByRole('button', { name: 'Schliessen' }).click();
  }
  await expect(dialog).toBeHidden();
});

test('YouTube-Video wird erst beim Klick geladen', async ({ page }) => {
  await page.goto('/videos');
  await expect(page.locator('iframe')).toHaveCount(0);
  await page.getByRole('link', { name: /Video abspielen: Ein Wintertag/ }).click();
  const iframe = page.locator('iframe').first();
  await expect(iframe).toHaveAttribute('src', /^https:\/\/www\.youtube-nocookie\.com\/embed\/[\w-]{11}\?autoplay=1/);
  await expect(iframe).toHaveAttribute('title', 'Ein Wintertag in Steinbach');
  await expect(iframe).toHaveAttribute('allowfullscreen', '');
});

test('Blog: von der Liste zum Artikel und zurück', async ({ page }) => {
  await page.goto('/blog');
  const first = page.locator('.article-card h3 a').first();
  const title = await first.textContent();
  await first.click();
  await expect(page.locator('h1')).toHaveText(title.trim());
  await expect(page.locator('.prose')).not.toBeEmpty();
  await page.getByRole('link', { name: 'Alle Beiträge' }).first().click();
  await expect(page).toHaveURL(/\/blog$/);
});

test('Ganze Karte ist klickbar (Blog-Karte)', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('.article-card').first();
  await card.scrollIntoViewIfNeeded();
  const box = await card.boundingBox();
  await page.mouse.click(box.x + 20, box.y + 20); // Bildbereich, nicht der Titel
  await expect(page).toHaveURL(/\/blog\/[a-z0-9-]+$/);
});

test('404-Seite mit Weg zurück', async ({ page }) => {
  const res = await page.goto('/irgendwas');
  expect(res.status()).toBe(404);
  await page.getByRole('link', { name: 'Zur Startseite' }).click();
  await expect(page).toHaveURL(/\/$/);
});

test('Funktioniert auch ohne JavaScript', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('/videos');
  await expect(page.getByRole('link', { name: /Video abspielen/ }).first()).toHaveAttribute('href', /youtube\.com\/watch/);
  await page.goto('/galerie');
  await expect(page.locator('[data-gallery-item]').first()).toHaveAttribute('href', /(\.webp|images\.unsplash\.com\/photo-[\w-]+\?.*w=2000.*)$/);
  await ctx.close();
});

test('Ladezeit: Startseite schnell und leichtgewichtig', async ({ page }) => {
  await page.goto('/');
  const t = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const res = performance.getEntriesByType('resource');
    return {
      dcl: nav.domContentLoadedEventEnd,
      bytes: res.reduce((s, r) => s + (r.transferSize || 0), 0) + nav.transferSize,
    };
  });
  expect(t.dcl).toBeLessThan(1500);
  expect(t.bytes).toBeLessThan(1_000_000); // erste Ansicht unter 1 MB
  const lcp = await page.evaluate(
    () => new Promise((resolve) => new PerformanceObserver((l) => resolve(l.getEntries().at(-1).startTime)).observe({ type: 'largest-contentful-paint', buffered: true })),
  );
  expect(lcp).toBeLessThan(2500);
});

/* ---------- Neue Funktionen ---------- */

test('Hero-Karussell: 5 Bilder, Punkte, Pause und automatischer Wechsel', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  const slides = page.locator('[data-slide]');
  await expect(slides).toHaveCount(5);
  await expect(slides.nth(0)).toHaveClass(/is-active/);
  await expect(slides.nth(1)).toHaveAttribute('inert', '');

  // Automatischer Wechsel nach 6 Sekunden
  await page.mouse.move(0, 0);
  await page.clock.runFor(6500);
  await expect(slides.nth(1)).toHaveClass(/is-active/);
  await expect(slides.nth(0)).not.toHaveClass(/is-active/);

  // Punkt anklicken
  await page.getByRole('button', { name: 'Bild 4 anzeigen' }).click();
  await expect(slides.nth(3)).toHaveClass(/is-active/);
  await expect(page.getByRole('button', { name: 'Bild 4 anzeigen' })).toHaveAttribute('aria-current', 'true');

  // Pause: kein Wechsel mehr
  await page.getByRole('button', { name: 'Diashow anhalten' }).click();
  await expect(page.getByRole('button', { name: 'Diashow starten' })).toBeVisible();
  await page.locator('h2').first().click(); // Fokus aus dem Karussell nehmen
  await page.clock.runFor(20000);
  await expect(slides.nth(3)).toHaveClass(/is-active/);
});

test('Karussell: Wischen auf dem Handy', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'nur Handy');
  await page.goto('/');
  const box = await page.locator('[data-carousel]').boundingBox();
  const y = box.y + box.height / 3;
  await page.locator('[data-carousel]').dispatchEvent('touchstart', { touches: [{ identifier: 1, clientX: box.x + 300, clientY: y }] });
  await page.locator('[data-carousel]').dispatchEvent('touchend', { changedTouches: [{ identifier: 1, clientX: box.x + 60, clientY: y }] });
  await expect(page.locator('[data-slide]').nth(1)).toHaveClass(/is-active/);
});

test('Wetter: aktuelle Temperatur wird angezeigt', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('[data-weather]');
  await expect(card).toBeVisible();
  await expect(card.locator('[data-w-temp]')).toHaveText('−4°');
  await expect(card.locator('[data-w-text]')).toHaveText(WEATHER.text);
  await expect(card.locator('[data-w-range]')).toHaveText('−8° / −1°');
  await expect(card.locator('[data-w-wind]')).toHaveText('14 km/h');
  // Tabelle: heute + 7 Tage
  const table = card.locator('table[data-w-forecast]');
  await expect(table.locator('thead th')).toHaveText(['Tag', 'Wetter', 'Min.', 'Max.']);
  const rows = table.locator('tbody tr');
  await expect(rows).toHaveCount(8);
  await expect(rows.nth(0).locator('th')).toContainText('Heute');
  await expect(rows.nth(0).locator('.forecast-desc')).toHaveText('Schneefall');
  await expect(rows.nth(0).locator('.forecast-precip')).toHaveText('Neuschnee 8,2 cm');
  await expect(rows.nth(1).locator('th')).toContainText('Do');
  await expect(rows.nth(1).locator('th')).toContainText('26.11.');
  await expect(rows.nth(1).locator('.forecast-desc')).toHaveText('Bewölkt');
  await expect(rows.nth(1).locator('.forecast-precip')).toHaveText('Niederschlag 20 %');
  await expect(rows.nth(2).locator('.forecast-precip')).toHaveCount(0); // trocken → kein Hinweis
  await expect(rows.nth(4).locator('.forecast-min')).toHaveText('−11°');
  await expect(rows.nth(4).locator('.forecast-max')).toHaveText('−4°');
  await expect(rows.nth(7).locator('.forecast-max')).toHaveText('4°');
  await expect(card.locator('.forecast-bar')).toHaveCount(0); // keine unklaren Farbbalken mehr
});

test('Wetter: ohne Daten bleibt der Bereich unsichtbar, Seite funktioniert', async ({ page }) => {
  await page.unrouteAll({ behavior: 'ignoreErrors' });
  await mockExternal(page, { weather: null });
  const jsErrors = [];
  page.on('pageerror', (e) => jsErrors.push(e.message));
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('[data-weather]')).toBeHidden();
  await expect(page.locator('[data-weather-chip]')).toBeHidden();
  expect(jsErrors).toEqual([]);
});

test('Karte: lädt, Kategorien filtern, Popup mit Google-Maps-Link', async ({ page }) => {
  await page.goto('/ausflugsziele');
  const map = page.locator('[data-map]');
  await expect(map).toHaveAttribute('data-state', 'ready', { timeout: 15_000 });
  await expect(map.locator('.leaflet-tile-loaded').first()).toBeAttached();
  const paths = map.locator('.leaflet-overlay-pane path');
  const before = await paths.count();
  expect(before).toBeGreaterThan(10);

  const items = page.locator('[data-route-item][data-category="wandern"]');
  await expect(items.first()).toBeVisible();
  const wandern = page.locator('[data-map-filter="wandern"]');
  await wandern.click();
  await expect(wandern).toHaveAttribute('aria-pressed', 'false');
  await expect(items.first()).toBeHidden();
  expect(await paths.count()).toBeLessThan(before);
  await wandern.click();
  await expect(items.first()).toBeVisible();
  expect(await paths.count()).toBe(before);

  // "Auf der Karte zeigen" öffnet das Popup
  await page.locator('[data-route-item]').first().getByRole('button', { name: 'Auf der Karte zeigen' }).click();
  const popup = map.locator('.leaflet-popup');
  await expect(popup).toBeVisible();
  await expect(popup.locator('a.map-popup-link')).toHaveAttribute('href', /^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=\d+\.\d+,\d+\.\d+$/);

  // Alle Google-Links in der Liste sind gültig
  for (const href of await page.locator('[data-route-item] a[href*="google.com/maps"]').evaluateAll((as) => as.map((a) => a.href))) {
    expect(href).toMatch(/destination=-?\d+\.\d{5},-?\d+\.\d{5}$/);
  }
});

test('Karte auf der Startseite lädt erst beim Hinscrollen', async ({ page }) => {
  await page.goto('/');
  const map = page.locator('[data-map]');
  await expect(map).not.toHaveAttribute('data-state', /.+/);
  await map.scrollIntoViewIfNeeded();
  await expect(map).toHaveAttribute('data-state', 'ready', { timeout: 15_000 });
});

test('Karte auf dem Handy: erst nach Antippen verschiebbar', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'nur Handy');
  await page.goto('/ausflugsziele');
  await expect(page.locator('[data-map]')).toHaveAttribute('data-state', 'ready', { timeout: 15_000 });
  const hint = page.getByRole('button', { name: 'Antippen, um die Karte zu bewegen' });
  await hint.click();
  await expect(hint).toHaveCount(0);
});

test('Externes Foto fällt aus → Ersatzbild statt kaputtem Bild', async ({ page }) => {
  await page.unrouteAll({ behavior: 'ignoreErrors' });
  await mockExternal(page);
  await page.route(/images\.unsplash\.com/, (r) => r.fulfill({ status: 404, body: '' }));
  await page.goto('/');
  const first = page.locator('[data-slide] img').first();
  await expect(first).toHaveAttribute('data-fallback', 'done');
  await expect.poll(() => first.evaluate((i) => i.naturalWidth)).toBeGreaterThan(0);
});

test('Bildnachweis im Impressum', async ({ page }) => {
  await page.goto('/impressum');
  await expect(page.getByRole('heading', { name: 'Bildnachweis' })).toBeVisible();
  expect(await page.locator('.credits li').count()).toBeGreaterThan(15);
});

test('Startbild: Willkommen, Knöpfe, darunter die Bild-Steuerung; Slogan unter den Zahlen', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('.hero');
  await expect(hero.locator('h1')).toHaveText('Willkommen in Steinbach');
  const buttons = hero.locator('.actions');
  const controls = hero.locator('[data-carousel-controls]');
  await expect(controls).toBeVisible();
  const b = await buttons.boundingBox();
  const c = await controls.boundingBox();
  // Handy: Steuerung unter den Knöpfen; Computer: rechts daneben in derselben Zeile
  expect(c.y >= b.y + b.height - 1 || c.x >= b.x + b.width - 1).toBe(true);
  await expect(hero.locator('[data-weather-chip]')).toBeVisible();
  await expect(hero.locator('.slide-credit').first()).toBeVisible();
  // Slogan steht jetzt unter den Zahlen
  const facts = await page.locator('.facts').boundingBox();
  const slogan = page.getByRole('heading', { name: 'Stein, Wasser, Holz. Und viel Schnee.' });
  await expect(slogan).toBeVisible();
  expect((await slogan.boundingBox()).y).toBeGreaterThan(facts.y + facts.height);
  await expect(hero).not.toContainText('Stein, Wasser, Holz');
});

/* ---------- Ganzes Menü: jeder Eintrag auf Handy und Desktop ---------- */
const MENU = [
  ['Entdecken', '/ausflugsziele', 'Routen & Ausflugsziele'],
  ['360°', '/panorama', 'Rundblick durch das Jahr'],
  ['Galerie', '/galerie', 'Bilder aus Steinbach'],
  ['Videos', '/videos', 'Steinbach in Bewegung'],
  ['Aktuelles', '/blog', 'Neuigkeiten aus dem Dorf'],
  ['Anreise & Kontakt', '/info', 'Anreise & Kontakt'],
];


test('Menü: jeder Eintrag öffnet die richtige Seite und ist markiert', async ({ page, isMobile }) => {
  const errors = collectErrors(page);
  await page.goto('/');
  for (const [label, path, heading] of MENU) {
    if (isMobile) {
      const toggle = page.getByRole('button', { name: 'Menü' });
      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    }
    const nav = page.getByRole('navigation', { name: 'Hauptnavigation' });
    await nav.getByRole('link', { name: label, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${path.replace('/', '\\/')}$`));
    await expect(page.locator('h1')).toHaveText(heading);
    await expect(page.locator(`[data-nav] a[href="${path}"]`)).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('[data-nav] a[aria-current="page"]')).toHaveCount(1);
    if (isMobile) await expect(page.locator('[data-nav]')).not.toHaveClass(/is-open/); // Menü nach Seitenwechsel zu
  }
  // Logo führt zurück zur Startseite
  await page.getByRole('link', { name: /Startseite/ }).first().click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('h1')).toHaveText('Willkommen in Steinbach');
  expect(errors).toEqual([]);
});

test('Menü auf dem Handy: öffnen, schliessen per Escape, Klick daneben und Tastatur', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'nur Handy');
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Menü' });
  const nav = page.locator('[data-nav]');
  await toggle.click();
  await expect(nav).toHaveClass(/is-open/);
  await page.keyboard.press('Escape');
  await expect(nav).not.toHaveClass(/is-open/);
  await expect(toggle).toBeFocused();
  await toggle.click();
  await page.locator('main').click({ position: { x: 10, y: 400 } });
  await expect(nav).not.toHaveClass(/is-open/);
  await toggle.click();
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('Footer-Links funktionieren alle', async ({ page }) => {
  await page.goto('/');
  const hrefs = await page.locator('.site-footer a[href^="/"]').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute('href')))]);
  expect(hrefs.length).toBeGreaterThan(6);
  for (const href of hrefs) {
    const res = await page.request.get(href);
    expect(res.status(), href).toBe(200);
  }
});

/* ---------- Karussell: Zoom, Steuerleiste, Naturklang ---------- */
test('Karussell zoomt ins Bild hinein (nicht heraus)', async ({ page }) => {
  await page.goto('/');
  const img = page.locator('[data-slide].is-active img');
  await expect(img).toBeVisible();
  const scale = () => img.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a);
  const s1 = await scale();
  await page.waitForTimeout(1500);
  const s2 = await scale();
  expect(s1).toBeGreaterThanOrEqual(1);
  expect(s2).toBeGreaterThan(s1); // wird grösser = Zoom in
  expect(s2).toBeLessThanOrEqual(1.1);
});

test('Steuerleiste: gross, mindestens 50 % der Bildbreite, direkt unter dem Bild', async ({ page, isMobile }) => {
  await page.goto('/');
  const media = await page.locator('.hero-media').boundingBox();
  const bar = await page.locator('[data-carousel-controls]').boundingBox();
  expect(bar.width / media.width).toBeGreaterThanOrEqual(isMobile ? 0.85 : 0.5);
  expect(bar.y).toBeGreaterThanOrEqual(media.y + media.height); // unter dem Bild
  expect(bar.y).toBeLessThan(media.y + media.height + 200); // aber direkt darunter
  for (const el of await page.locator('[data-carousel-dot], [data-carousel-toggle], [data-carousel-sound]').all()) {
    const b = await el.boundingBox();
    expect(b.height, 'Tippfläche mindestens 44 px').toBeGreaterThanOrEqual(44);
    expect(b.width).toBeGreaterThanOrEqual(44);
  }
  // Fortschritt: frühere Bilder gefüllt, aktuelles läuft
  await page.getByRole('button', { name: 'Bild 3 anzeigen' }).click();
  await expect(page.locator('[data-carousel-dot]').nth(0)).toHaveClass(/is-done/);
  await expect(page.locator('[data-carousel-dot]').nth(1)).toHaveClass(/is-done/);
  await expect(page.locator('[data-carousel-dot]').nth(3)).not.toHaveClass(/is-done/);
});

// Erste Berührung auf der Seite (gibt den Ton frei – Browser-Regel), ohne einen Link zu treffen
// Tippen mitten ins Bild (kein Link, kein Scrollen)
const firstTap = (page) => page.locator('.hero-media').click({ position: { x: 40, y: 160 } });

test('Naturklang ist standardmässig an, startet spätestens beim ersten Tippen, wechselt mit dem Bild', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/');
  const carousel = page.locator('[data-carousel]');
  const btn = page.locator('[data-carousel-sound]');
  await expect(btn).toHaveAttribute('aria-pressed', 'true');
  await expect(btn).toHaveAttribute('aria-label', 'Naturklang ausschalten');
  await expect(carousel).toHaveAttribute('data-sound-state', /^(waiting|loading|playing)$/, { timeout: 10_000 });
  await expect(carousel).toHaveAttribute('data-sound-src', '/audio/kirche-voegel.mp3');
  await firstTap(page);
  await expect(carousel).toHaveAttribute('data-sound-state', 'playing', { timeout: 10_000 });
  // Kein Name des Klangs unter dem Karussell
  await expect(page.locator('[data-sound-caption]')).toBeHidden();
  await expect(page.locator('.hero')).not.toContainText('Kirchenglocken');
  // Bildwechsel → anderer Klang
  await page.getByRole('button', { name: 'Bild 4 anzeigen' }).click();
  await expect(carousel).toHaveAttribute('data-sound-src', '/audio/kaminfeuer.mp3', { timeout: 10_000 });
  await expect(page.locator('.hero')).not.toContainText('Kaminfeuer');
  await expect(btn).toHaveAttribute('aria-pressed', 'true'); // Klick auf Bild-Balken schaltet Ton nicht aus
  expect(errors).toEqual([]);
});

test('Naturklang: Klick auf den Ton-Knopf vor dem ersten Tippen startet den Klang (schaltet nicht aus)', async ({ page }) => {
  await page.goto('/');
  const carousel = page.locator('[data-carousel]');
  await expect(carousel).toHaveAttribute('data-sound-state', /^(waiting|playing)$/, { timeout: 10_000 });
  const wasPlaying = (await carousel.getAttribute('data-sound-state')) === 'playing';
  await page.locator('[data-carousel-sound]').click();
  if (wasPlaying) {
    await expect(carousel).toHaveAttribute('data-sound-state', 'off'); // lief schon → Klick schaltet aus
  } else {
    await expect(carousel).toHaveAttribute('data-sound-state', 'playing', { timeout: 10_000 });
    await expect(page.locator('[data-carousel-sound]')).toHaveAttribute('aria-pressed', 'true');
  }
});

test('Naturklang ausschalten wird gemerkt, wieder einschalten funktioniert', async ({ page }) => {
  await page.goto('/');
  const carousel = page.locator('[data-carousel]');
  await firstTap(page);
  await expect(carousel).toHaveAttribute('data-sound-state', 'playing', { timeout: 10_000 });
  await page.getByRole('button', { name: 'Naturklang ausschalten' }).click();
  await expect(carousel).toHaveAttribute('data-sound-state', 'off');
  await expect(page.locator('[data-sound-caption]')).toBeHidden();
  await page.reload();
  const btn = page.locator('[data-carousel-sound]');
  await expect(btn).toHaveAttribute('aria-pressed', 'false');
  await page.waitForTimeout(800);
  await expect(carousel).not.toHaveAttribute('data-sound-state', /.+/); // bleibt aus, nichts geladen
  // Browser stellt beim Neuladen die Scrollposition wieder her → nach oben, damit das Startbild sichtbar ist
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(carousel).toHaveAttribute('data-in-view', 'true');
  await btn.click();
  await expect(carousel).toHaveAttribute('data-sound-state', 'playing', { timeout: 10_000 });
  await page.reload();
  await expect(page.locator('[data-carousel-sound]')).toHaveAttribute('aria-pressed', 'true');
});

test('Naturklang: Datei fehlt → leise ausgeschaltet; beim Klick verständlicher Hinweis, nichts stürzt ab', async ({ page }) => {
  await page.route('**/audio/*.mp3', (r) => r.fulfill({ status: 404, body: '' }));
  const jsErrors = [];
  page.on('pageerror', (e) => jsErrors.push(e.message));
  await page.goto('/');
  const btn = page.locator('[data-carousel-sound]');
  await expect(btn).toHaveAttribute('aria-pressed', 'false', { timeout: 10_000 });
  await expect(page.locator('[data-sound-caption]')).toBeHidden(); // beim automatischen Start kein Fehlertext
  await btn.click();
  await expect(page.locator('[data-sound-caption]')).toHaveText('Der Klang konnte nicht abgespielt werden.');
  await expect(btn).toHaveAttribute('aria-pressed', 'false');
  expect(jsErrors).toEqual([]);
});

/* ---------- Wischbare Reihen ---------- */
const ROWS = [
  ['Ausflugsziele', '/ausflugsziele'],
  ['Dorfleben & Tradition', '/dorfleben'],
  ['360°-Ansicht wählen', '/panorama'],
  ['Aktuelle Beiträge', '/blog'],
];

test('Alle Bildschirme: Reihen lassen sich seitlich scrollen und enden mit "Alle ansehen"', async ({ page }) => {
  await page.goto('/');
  for (const [label, href] of ROWS) {
    const row = page.getByRole('region', { name: label, exact: true });
    await row.scrollIntoViewIfNeeded();
    const info = await row.evaluate((el) => ({ sw: el.scrollWidth, cw: el.clientWidth, flow: getComputedStyle(el).gridAutoFlow }));
    expect(info.flow).toBe('column'); // eine Reihe
    expect(info.sw).toBeGreaterThanOrEqual(info.cw); // wischbar, sobald mehr Karten als Platz da sind
    await row.evaluate((el) => el.scrollTo({ left: el.scrollWidth, behavior: 'instant' }));
    const more = row.locator('a.more-card');
    await expect(more).toBeVisible();
    await expect(more).toHaveAttribute('href', href);
  }
  // "Alle ansehen" öffnet die Übersicht
  const row = page.getByRole('region', { name: 'Dorfleben & Tradition', exact: true });
  await row.evaluate((el) => el.scrollTo({ left: el.scrollWidth, behavior: 'instant' }));
  await row.locator('a.more-card').click();
  await expect(page).toHaveURL(/\/dorfleben$/);
  await expect(page.locator('.village-card')).toHaveCount(6);
});

test('Desktop: Blätter-Knöpfe an den Reihen', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Knöpfe nur mit Maus');
  await page.goto('/');
  const wrap = page.locator('[data-row-wrap]').filter({ has: page.getByRole('region', { name: 'Dorfleben & Tradition', exact: true }) });
  const row = wrap.locator('[data-scroll-row]');
  await wrap.scrollIntoViewIfNeeded();
  const prev = wrap.locator('[data-row-prev]');
  const next = wrap.locator('[data-row-next]');
  await expect(prev).toBeDisabled(); // am Anfang
  await expect(next).toBeEnabled();
  await next.click();
  await expect.poll(() => row.evaluate((el) => el.scrollLeft)).toBeGreaterThan(50);
  await expect(prev).toBeEnabled();
  for (let k = 0; k < 8; k++) {
    if (await next.isDisabled()) break;
    // Knopf kann während des sanften Scrollens deaktiviert werden – dann ist das Ende erreicht
    await next.click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(500);
  }
  await expect(next).toBeDisabled({ timeout: 3000 }); // am Ende
  await expect(row.locator('a.more-card')).toBeInViewport();
  await prev.click({ timeout: 3000 });
  await expect(next).toBeEnabled();
  // Tastatur: Pfeiltasten in der fokussierten Reihe
  await row.evaluate((el) => el.scrollTo({ left: 0, behavior: 'instant' }));
  await row.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => row.evaluate((el) => el.scrollLeft)).toBeGreaterThan(50);
});

test('360° auf der Startseite: Karte antippen wählt die Jahreszeit', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('.pano-cards [data-pano-choice]');
  await expect(cards).toHaveCount(4);
  const other = page.locator('.pano-cards [data-pano-choice][aria-pressed="false"]').first();
  const name = await other.getAttribute('aria-label');
  await other.scrollIntoViewIfNeeded();
  await other.click();
  await expect(page.locator(`.pano-cards [data-pano-choice][aria-label="${name}"]`)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.pano-cards [aria-pressed="true"]')).toHaveCount(1);
  await expect(page.locator('[data-pano-preview]').first()).toHaveAttribute('src', new RegExp(name === 'Frühling' ? 'fruehling' : name.toLowerCase()));
});

test('Handy: 360°-Reihe startet bei der ausgewählten Jahreszeit', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'nur Handy');
  await page.goto('/');
  const row = page.locator('.pano-cards');
  await row.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const pressed = row.locator('[aria-pressed="true"]');
  const rb = await row.boundingBox();
  const pb = await pressed.boundingBox();
  expect(pb.x).toBeGreaterThanOrEqual(rb.x - 1);
  expect(pb.x + pb.width).toBeLessThanOrEqual(rb.x + rb.width + 1); // ganz sichtbar
});

/* ---------- Beim Runterscrollen pausieren, beim Hochscrollen weiter ---------- */
test('Runterscrollen pausiert Diashow, Hochscrollen macht dort weiter', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  const carousel = page.locator('[data-carousel]');
  await page.mouse.move(0, 0);
  await page.getByRole('button', { name: 'Bild 3 anzeigen' }).click();
  await page.evaluate(() => document.activeElement.blur()); // Fokus aus dem Karussell
  await page.mouse.move(0, 0); // Maus aus dem Bild (Maus darüber pausiert absichtlich)
  await expect(carousel).toHaveAttribute('data-index', '2');
  await expect(carousel).toHaveAttribute('data-in-view', 'true');

  await page.locator('.site-footer').scrollIntoViewIfNeeded();
  await expect(carousel).toHaveAttribute('data-in-view', 'false');
  await page.clock.runFor(30_000);
  await expect(carousel).toHaveAttribute('data-index', '2'); // kein Wechsel, solange unten

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(carousel).toHaveAttribute('data-in-view', 'true');
  await expect(carousel).toHaveAttribute('data-index', '2'); // genau dort, wo es stand
  await page.clock.runFor(6500);
  await expect(carousel).toHaveAttribute('data-index', '3'); // läuft wieder
});

test('Runterscrollen pausiert den Naturklang, Hochscrollen spielt weiter', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/');
  const carousel = page.locator('[data-carousel]');
  await firstTap(page);
  await expect(carousel).toHaveAttribute('data-sound-state', 'playing', { timeout: 10_000 });
  await expect(carousel).toHaveAttribute('data-sound-src', /\.mp3$/);
  const src = await carousel.getAttribute('data-sound-src');

  await page.locator('.site-footer').scrollIntoViewIfNeeded();
  await expect(carousel).toHaveAttribute('data-sound-state', 'paused');
  // Knopf bleibt "an" – der Klang ist nur pausiert
  await expect(page.locator('[data-carousel-sound]')).toHaveAttribute('aria-pressed', 'true');

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(carousel).toHaveAttribute('data-sound-state', 'playing');
  await expect(carousel).toHaveAttribute('data-sound-src', src); // derselbe Klang, kein Neustart
  expect(errors, `Fehler: ${errors.join(' | ')}`).toEqual([]);
});

/* ---------- Karte: Satellit als Standard, Ansicht wählbar ---------- */
test('Karte zeigt Satellitenbild; Ansicht über das Symbol oben rechts wählbar und gemerkt', async ({ page, isMobile }) => {
  const errors = collectErrors(page);
  await page.goto('/ausflugsziele');
  const map = page.locator('[data-map]');
  await expect(map).toHaveAttribute('data-state', 'ready', { timeout: 15_000 });
  await expect(map).toHaveAttribute('data-base-layer', 'Satellit');
  await expect(map.locator('.leaflet-tile-pane img[src*="World_Imagery"]').first()).toBeAttached();
  await expect(map.locator('.leaflet-tile-pane img[src*="openstreetmap"]')).toHaveCount(0);
  await expect(map.locator('.leaflet-control-attribution')).toContainText('Esri');

  // Symbol oben rechts öffnen
  const toggle = map.locator('.leaflet-control-layers-toggle');
  await expect(toggle).toHaveAttribute('title', 'Kartenansicht wählen');
  const tb = await toggle.boundingBox();
  const mb = await map.locator('[data-map-canvas]').boundingBox();
  expect(tb.x + tb.width).toBeGreaterThan(mb.x + mb.width - 80); // rechts
  expect(tb.y).toBeLessThan(mb.y + 80); // oben
  const list = map.locator('.leaflet-control-layers-list');
  const open = async () => {
    if (await list.isVisible()) return;
    // Desktop: Maus über das Symbol klappt die Auswahl auf; Handy: antippen
    if (isMobile) await toggle.tap({ force: true });
    else await map.locator('.leaflet-control-layers').hover();
    await expect(list).toBeVisible();
  };
  await open();
  const names = (await list.locator('label').allTextContents()).map((t) => t.trim());
  expect(names).toEqual(['Satellit', 'Satellit mit Beschriftung', 'Karte', 'Gelände']);

  // Satellit mit Beschriftung: Bild + Strassen/Ortsnamen
  await list.getByText('Satellit mit Beschriftung').click();
  await expect(map).toHaveAttribute('data-base-layer', 'Satellit mit Beschriftung');
  await expect(map.locator('.leaflet-tile-pane img[src*="World_Boundaries_and_Places"]').first()).toBeAttached();

  // Normale Karte
  await open();
  await list.getByText('Karte', { exact: true }).click();
  await expect(map).toHaveAttribute('data-base-layer', 'Karte');
  await expect(map.locator('.leaflet-tile-pane img[src*="openstreetmap"]').first()).toBeAttached();
  await expect(map.locator('.leaflet-tile-pane img[src*="World_Imagery"]')).toHaveCount(0);

  // Wahl bleibt beim nächsten Besuch erhalten
  await page.reload();
  await expect(map).toHaveAttribute('data-state', 'ready', { timeout: 15_000 });
  await expect(map).toHaveAttribute('data-base-layer', 'Karte');
  // Routen bleiben auf jeder Ansicht sichtbar
  expect(await map.locator('.leaflet-overlay-pane path').count()).toBeGreaterThan(10);
  expect(errors).toEqual([]);
});

/* ---------- Handy: Bild frei, Knöpfe darunter ---------- */
test('Alle Bildschirme: im Bild nur Wetter, Foto und Überschrift – Knöpfe und Steuerung unter dem Bild, darunter die Zahlen', async ({ page }) => {
  await page.goto('/');
  const media = await page.locator('.hero-media').boundingBox();
  const inside = async (sel) => {
    const b = await page.locator(sel).first().boundingBox();
    return b.y >= media.y - 1 && b.y + b.height <= media.y + media.height + 1;
  };
  expect(await inside('[data-weather-chip]')).toBe(true);
  expect(await inside('.slide-credit')).toBe(true);
  expect(await inside('.hero h1')).toBe(true);
  const actions = await page.locator('.hero .actions').boundingBox();
  const controls = await page.locator('[data-carousel-controls]').boundingBox();
  const facts = await page.locator('.facts').boundingBox();
  expect(actions.y).toBeGreaterThanOrEqual(media.y + media.height); // Knöpfe unter dem Bild
  expect(controls.y).toBeGreaterThanOrEqual(media.y + media.height); // Steuerung unter dem Bild
  expect(controls.y >= actions.y + actions.height - 1 || controls.x >= actions.x + actions.width - 1).toBe(true);
  expect(facts.y).toBeGreaterThanOrEqual(controls.y + controls.height); // dann Skigebiet, Pisten …
  // Knöpfe funktionieren weiterhin
  await page.getByRole('link', { name: '360° ansehen' }).click();
  await expect(page).toHaveURL(/\/panorama$/);
});

/* ---------- "Alle ansehen" mit Foto ---------- */
test('"Alle ansehen"-Karten haben ein Foto im Hintergrund', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('a.more-card');
  await expect(cards).toHaveCount(5); // Ziele, Dorfleben, 360°, Videos, Aktuelles
  for (const card of await cards.all()) {
    await expect(card).toHaveClass(/more-card--image/);
    await card.evaluate((el) => el.closest('[data-scroll-row]')?.scrollTo({ left: 99999, behavior: 'instant' }));
    await card.scrollIntoViewIfNeeded();
    const img = card.locator('img.more-card-bg');
    await expect.poll(() => img.evaluate((i) => i.complete && i.naturalWidth)).toBeGreaterThan(0);
    // Text bleibt hell und lesbar
    expect(await card.locator('.more-card-label').evaluate((e) => getComputedStyle(e).color)).toBe('rgb(255, 255, 255)');
  }
});

/* ---------- Google Maps ---------- */
test('Karte: Umschalter zu Google Maps zeigt das Dorf in Google Maps (Satellit)', async ({ page }) => {
  await page.goto('/ausflugsziele');
  const map = page.locator('[data-map]');
  await expect(map).toHaveAttribute('data-state', 'ready', { timeout: 15_000 });
  await expect(map.locator('iframe')).toHaveCount(0); // erst beim Umschalten laden
  await page.getByRole('button', { name: 'Google Maps', exact: true }).click();
  const frame = map.locator('[data-map-google] iframe');
  await expect(frame).toBeVisible();
  await expect(frame).toHaveAttribute('src', /^https:\/\/www\.google\.com\/maps\?q=-?\d+(\.\d+)?,-?\d+(\.\d+)?&t=k&z=\d+&hl=de&output=embed$/);
  await expect(frame).toHaveAttribute('title', 'Google Maps');
  await expect(map.locator('[data-map-canvas]')).toBeHidden();
  await expect(page.locator('[data-map-filter]').first()).toBeDisabled();
  // zurück zur eigenen Karte mit Routen
  await page.getByRole('button', { name: 'Unsere Karte' }).click();
  await expect(map.locator('[data-map-canvas]')).toBeVisible();
  await expect(page.locator('[data-map-filter]').first()).toBeEnabled();
  await expect(map).toHaveAttribute('data-view', 'own');
});

/* ---------- Fehler: seitliches Scrollen darf nie an den Seitenanfang / zurück führen ---------- */
test('Seitliches Scrollen in den Reihen bleibt auf der Seite (kein Sprung nach oben, keine Zurück-Navigation)', async ({ page, isMobile }) => {
  // Vorherige Seite im Verlauf – "Zurück" würde dorthin führen
  await page.goto('/blog');
  await page.goto('/');
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overscrollBehaviorX)).toBe('none');
  for (const label of ['Ausflugsziele', 'Dorfleben & Tradition', '360°-Ansicht wählen', 'Aktuelle Beiträge']) {
    const row = page.getByRole('region', { name: label, exact: true });
    await row.scrollIntoViewIfNeeded();
    expect(await row.evaluate((el) => getComputedStyle(el).overscrollBehaviorX)).toBe('contain');
    const y0 = await page.evaluate(() => window.scrollY);
    expect(y0).toBeGreaterThan(200);
    if (isMobile) {
      // Wischen simulieren: Reihe bis ans Ende und wieder zurück scrollen
      for (const left of [150, 400, 99999, 0, 99999]) {
        await row.evaluate((el, l) => el.scrollTo({ left: l, behavior: 'instant' }), left);
        await page.waitForTimeout(80);
      }
    } else {
      // Trackpad / Shift+Mausrad: seitlich scrollen – auch über das Ende hinaus
      const box = await row.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      for (let k = 0; k < 12; k++) {
        await page.mouse.wheel(400, 0);
        await page.waitForTimeout(40);
      }
      // bis ans Ende gescrollt (so weit die Reihe breiter ist als der Bildschirm)
      await expect.poll(() => row.evaluate((el) => el.scrollWidth - el.clientWidth - el.scrollLeft)).toBeLessThan(3);
      for (let k = 0; k < 14; k++) await page.mouse.wheel(-400, 0);
    }
    await page.waitForTimeout(200);
    expect(page.url()).toMatch(/\/$/); // immer noch Startseite
    const y1 = await page.evaluate(() => window.scrollY);
    expect(Math.abs(y1 - y0), `${label}: Seite darf nicht springen`).toBeLessThan(5);
  }
  expect(await page.evaluate(() => history.length)).toBeGreaterThanOrEqual(2);
});

test('Gesamte Seite: kein horizontales Verrutschen auf allen Unterseiten', async ({ page }) => {
  for (const path of PAGES) {
    await page.goto(path);
    const r = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, w: window.innerWidth }));
    expect(r.sw, path).toBeLessThanOrEqual(r.w);
    await page.mouse.wheel(600, 0);
    expect(await page.evaluate(() => window.scrollX), path).toBe(0);
  }
});

test('Alle internen Links der Startseite funktionieren (Status 200)', async ({ page }) => {
  await page.goto('/');
  const hrefs = await page.locator('a[href^="/"]').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute('href')))]);
  expect(hrefs.length).toBeGreaterThan(10);
  for (const href of hrefs) {
    const res = await page.request.get(href);
    expect(res.status(), href).toBe(200);
  }
});

test('Klick auf jede Karte in den Reihen führt zur richtigen Seite', async ({ page }) => {
  await page.goto('/');
  // Beitrag
  const article = page.getByRole('region', { name: 'Aktuelle Beiträge', exact: true }).locator('.article-card h3 a').first();
  const title = (await article.textContent()).trim();
  await article.scrollIntoViewIfNeeded();
  await article.click();
  await expect(page.locator('h1')).toHaveText(title);
  await page.goBack();
  // "Alle ansehen" jeder Reihe
  for (const [label, href, heading] of [['Ausflugsziele', '/ausflugsziele', 'Routen & Ausflugsziele'], ['Aktuelle Beiträge', '/blog', 'Neuigkeiten aus dem Dorf'], ['360°-Ansicht wählen', '/panorama', 'Rundblick durch das Jahr']]) {
    await page.goto('/');
    const row = page.getByRole('region', { name: label, exact: true });
    await row.evaluate((el) => el.scrollTo({ left: el.scrollWidth, behavior: 'instant' }));
    await row.locator('a.more-card').scrollIntoViewIfNeeded();
    await row.locator('a.more-card').click();
    await expect(page).toHaveURL(new RegExp(`${href}$`));
    await expect(page.locator('h1')).toHaveText(heading);
  }
});

/* ---------- Einheitliches Layout auf allen Breiten ---------- */
const WIDTHS = [[390, 844], [768, 1024], [1280, 800], [1920, 1080]];

for (const [w, h] of WIDTHS) {
  test(`Breite ${w}px: jede Reihe hat max. 4 Karten in einer Linie + "Alle ansehen"; Text und Wetter untereinander`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'Breiten werden im Desktop-Browser simuliert');
    await page.setViewportSize({ width: w, height: h });
    await page.goto('/');
    for (const [label, href] of ROWS) {
      const row = page.getByRole('region', { name: label, exact: true });
      const info = await row.evaluate((el) => {
        const kids = [...el.children];
        const items = kids.filter((k) => !k.classList.contains('more-card'));
        const tops = new Set(kids.map((k) => Math.round(k.getBoundingClientRect().top)));
        return { items: items.length, lines: tops.size, more: kids.at(-1)?.classList.contains('more-card'), flow: getComputedStyle(el).gridAutoFlow };
      });
      expect(info.flow, label).toBe('column');
      expect(info.lines, `${label}: alles in einer Linie`).toBe(1);
      expect(info.items, label).toBeGreaterThanOrEqual(1);
      expect(info.items, label).toBeLessThanOrEqual(4);
      expect(info.more, label).toBe(true);
      await expect(row.locator('a.more-card')).toHaveAttribute('href', href);
    }
    // Dorfleben: alle Karten gleich gross (kein breites Sonderformat mehr)
    const sizes = await page.locator('[aria-label="Dorfleben & Tradition"] .village-card').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().width)));
    expect(new Set(sizes).size).toBe(1);
    // Text und Wetter untereinander (wie am Handy)
    await page.locator('.intro').scrollIntoViewIfNeeded();
    const text = await page.locator('.intro-text').boundingBox();
    const weather = await page.locator('[data-weather]').boundingBox();
    expect(weather.y).toBeGreaterThan(text.y + text.height - 1);
    // nichts ragt seitlich heraus
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}

test('Karussell und 360°: Handy Hochformat 9:16, Computer Querformat 16:9 – passende Bildzuschnitte', async ({ page, isMobile }) => {
  await page.goto('/');
  const media = await page.locator('.hero-media').boundingBox();
  const vp = page.viewportSize();
  const headerH = (await page.locator('.site-header').boundingBox()).height;
  const capped = Math.abs(media.height - (vp.height - headerH - 24)) < 2; // höher als der Bildschirm → begrenzt
  const ratio = media.width / media.height;
  if (!capped) {
    if (isMobile) expect(ratio).toBeCloseTo(9 / 16, 1);
    else expect(ratio).toBeCloseTo(16 / 9, 1);
  } else {
    expect(ratio).toBeGreaterThan(isMobile ? 9 / 16 : 16 / 9);
  }
  // Volle Breite wie die anderen Abschnitte
  const facts = await page.locator('.facts-grid').boundingBox();
  expect(Math.abs(media.width - facts.width)).toBeLessThan(isMobile ? 20 : 4);
  // Geladenes Bild hat das passende Format (Unsplash-Zuschnitt w×h)
  const src = await page.locator('[data-slide].is-active img').evaluate((i) => i.currentSrc);
  const w = Number(new URL(src).searchParams.get('w'));
  const hh = Number(new URL(src).searchParams.get('h'));
  expect(new URL(src).searchParams.get('crop')).toBe('entropy');
  if (isMobile) expect(hh / w).toBeCloseTo(16 / 9, 1);
  else expect(w / hh).toBeCloseTo(16 / 9, 1);
  // 360°
  await page.goto('/panorama');
  const stage = await page.locator('.pano-stage').boundingBox();
  if (isMobile) expect(stage.width / stage.height).toBeCloseTo(9 / 16, 1);
  else expect(stage.width / stage.height).toBeCloseTo(16 / 9, 1);
});

test('Drehen des Handys (hoch → quer) wechselt das Karussell-Format ohne Neuladen', async ({ page, isMobile }) => {
  test.skip(isMobile, 'im Desktop-Browser simuliert');
  await page.setViewportSize({ width: 430, height: 932 });
  await page.goto('/');
  let b = await page.locator('.hero-media').boundingBox();
  expect(b.width / b.height).toBeCloseTo(9 / 16, 1);
  await page.setViewportSize({ width: 932, height: 430 }); // Handy quer
  await page.waitForTimeout(300);
  b = await page.locator('.hero-media').boundingBox();
  expect(b.width / b.height).toBeGreaterThan(1.5); // Querformat
  await expect(page.locator('.hero h1')).toBeVisible();
  await page.setViewportSize({ width: 932, height: 1400 });
  await page.waitForTimeout(300);
  b = await page.locator('.hero-media').boundingBox();
  expect(b.width / b.height).toBeCloseTo(16 / 9, 1);
  const src = await page.locator('[data-slide].is-active img').evaluate((i) => i.currentSrc);
  const u = new URL(src).searchParams;
  expect(Number(u.get('w'))).toBeGreaterThan(Number(u.get('h')));
});

test('Galerie auf der Startseite: echtes Mosaik (links/rechts quer, Mitte hoch), Vollbild funktioniert', async ({ page, isMobile }) => {
  await page.goto('/');
  const mosaic = page.locator('.mosaic[data-gallery]');
  const items = mosaic.locator('[data-gallery-item]');
  await expect(items).toHaveCount(8);
  await mosaic.scrollIntoViewIfNeeded();
  const boxes = await items.evaluateAll((els) => els.map((e) => {
    const r = e.getBoundingClientRect();
    return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), hoch: e.classList.contains('mosaic-item--hoch') };
  }));
  const m = await mosaic.boundingBox();
  for (const b of boxes) {
    expect(b.w).toBeGreaterThan(40);
    expect(b.x).toBeGreaterThanOrEqual(m.x - 1);
    expect(b.x + b.w).toBeLessThanOrEqual(m.x + m.width + 1);
    if (b.hoch) expect(b.h).toBeGreaterThan(b.w); // Hochformat
    else expect(b.w).toBeGreaterThan(b.h); // Querformat
  }
  // keine Überlappungen
  for (let a = 0; a < boxes.length; a++) for (let c = a + 1; c < boxes.length; c++) {
    const A = boxes[a], C = boxes[c];
    const overlap = A.x < C.x + C.w - 2 && C.x < A.x + A.w - 2 && A.y < C.y + C.h - 2 && C.y < A.y + A.h - 2;
    expect(overlap, `Bild ${a} und ${c} überlappen`).toBe(false);
  }
  if (!isMobile) {
    const cols = [...new Set(boxes.map((b) => b.x))].sort((p, q) => p - q);
    expect(cols.length).toBe(3);
    const mid = boxes.filter((b) => b.x === cols[1]);
    expect(mid.every((b) => b.hoch)).toBe(true); // Mitte hoch
    expect(boxes.filter((b) => b.x !== cols[1]).every((b) => !b.hoch)).toBe(true); // links/rechts quer
    // alle drei Spalten enden gleich hoch
    const bottom = (x) => Math.max(...boxes.filter((b) => b.x === x).map((b) => b.y + b.h));
    expect(Math.abs(bottom(cols[0]) - bottom(cols[1]))).toBeLessThan(4);
    expect(Math.abs(bottom(cols[2]) - bottom(cols[1]))).toBeLessThan(4);
  }
  await expect(page.locator('section:has(.mosaic) a.link-arrow[href="/galerie"]')).toBeVisible();
  await items.nth(1).click();
  const dialog = page.locator('[data-lightbox]');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('[data-lightbox-count]')).toHaveText('2 / 8');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('Videos auf der Startseite: 2 Videos und daneben "Alle Videos"', async ({ page, isMobile }) => {
  await page.goto('/');
  const grid = page.locator('.grid--videos');
  await expect(grid.locator('.video-card')).toHaveCount(2);
  const more = grid.locator('a.more-card');
  await expect(more).toHaveAttribute('href', '/videos');
  await expect(more).toContainText('Alle Videos');
  if (!isMobile) {
    const v = await grid.locator('.video-card').nth(1).boundingBox();
    const m = await more.boundingBox();
    expect(m.x).toBeGreaterThan(v.x + v.width - 1); // in derselben Zeile rechts
  }
  const play = grid.getByRole('link', { name: /Video abspielen/ }).first();
  await play.scrollIntoViewIfNeeded();
  await play.click();
  await expect(grid.locator('iframe').first()).toHaveAttribute('src', /youtube-nocookie\.com\/embed\//);
  await more.click();
  await expect(page).toHaveURL(/\/videos$/);
});

/* ---------- Ladebalken im Karussell läuft immer (auch mit Maus über dem Bild) ---------- */
test('Karussell: Ladebalken füllt sich, dann nächstes Bild – auch mit Maus über dem Bild und nach Antippen', async ({ page, isMobile }) => {
  await page.goto('/');
  const carousel = page.locator('[data-carousel]');
  const fill = page.locator('[data-carousel-dot][aria-current="true"] .dot-fill');
  await expect.poll(() => fill.evaluate((e) => getComputedStyle(e).animationName)).toBe('dot-progress');
  expect(await fill.evaluate((e) => getComputedStyle(e).animationPlayState)).toBe('running');
  const w1 = await fill.evaluate((e) => e.getBoundingClientRect().width);
  await page.waitForTimeout(1500);
  const w2 = await fill.evaluate((e) => e.getBoundingClientRect().width);
  expect(w2).toBeGreaterThan(w1); // füllt sich
  // Maus über dem Bild: läuft weiter
  if (!isMobile) {
    const m = await page.locator('.hero-media').boundingBox();
    await page.mouse.move(m.x + m.width / 2, m.y + m.height / 2);
  }
  await expect(carousel).toHaveAttribute('data-index', '1', { timeout: 9000 });
  // Bild-Balken antippen: läuft danach von dort weiter
  await page.getByRole('button', { name: 'Bild 4 anzeigen' }).click();
  await expect(carousel).toHaveAttribute('data-index', '3');
  await expect(carousel).toHaveAttribute('data-index', '4', { timeout: 9000 });
  expect(await page.locator('[data-carousel-dot][aria-current="true"] .dot-fill').evaluate((e) => getComputedStyle(e).animationName)).toBe('dot-progress');
});

/* ---------- Überschrift bleibt bei jeder Bildschirmgrösse im Bild ---------- */
for (const [w, h] of [[320, 640], [360, 780], [390, 844], [600, 960], [767, 1024], [768, 1024], [844, 390], [1024, 768], [1280, 720], [1920, 1080], [2560, 1440]]) {
  test(`Startbild ${w}×${h}: volle Breite, "Willkommen in Steinbach" ganz im Bild`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'im Desktop-Browser simuliert');
    await page.setViewportSize({ width: w, height: h });
    await page.goto('/');
    const media = await page.locator('.hero-media').boundingBox();
    const title = await page.locator('.hero h1').boundingBox();
    expect(title.x).toBeGreaterThanOrEqual(media.x - 1);
    expect(title.x + title.width).toBeLessThanOrEqual(media.x + media.width + 1);
    expect(title.y).toBeGreaterThanOrEqual(media.y - 1);
    expect(title.y + title.height).toBeLessThanOrEqual(media.y + media.height + 1);
    // Text selbst läuft nicht über (keine abgeschnittenen Wörter)
    expect(await page.locator('.hero h1').evaluate((e) => e.scrollWidth <= e.clientWidth + 1)).toBe(true);
    // Volle Breite: gleicher Rand wie die Abschnitte darunter
    const facts = await page.locator('.facts-grid').boundingBox();
    expect(Math.abs(media.x - facts.x)).toBeLessThan(w < 640 ? 12 : 2);
    expect(Math.abs((media.x + media.width) - (facts.x + facts.width))).toBeLessThan(w < 640 ? 12 : 2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}


test('Naturklang: Bild antippen und gleich danach "aus" – das Ausschalten wird nicht verschluckt', async ({ page }) => {
  await page.goto('/');
  const carousel = page.locator('[data-carousel]');
  await firstTap(page);
  await page.locator('[data-carousel-sound]').click(); // sofort danach
  await expect(carousel).toHaveAttribute('data-sound-state', 'off');
  await expect(page.locator('[data-carousel-sound]')).toHaveAttribute('aria-pressed', 'false');
});

test('Naturklang: Status "playing" erst, wenn der Klang wirklich läuft (Datei geladen)', async ({ page }) => {
  // Klangdatei künstlich verzögern
  await page.route('**/audio/*.mp3', async (r) => {
    await new Promise((res) => setTimeout(res, 1200));
    await r.continue();
  });
  const states = [];
  await page.exposeFunction('__state', (s) => states.push(s));
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      const c = document.querySelector('[data-carousel]');
      new MutationObserver(() => window.__state(`${c.dataset.soundState}|${c.dataset.soundSrc || ''}`)).observe(c, { attributes: true, attributeFilter: ['data-sound-state', 'data-sound-src'] });
    });
  });
  await page.goto('/');
  await firstTap(page);
  await expect(page.locator('[data-carousel]')).toHaveAttribute('data-sound-state', 'playing', { timeout: 10_000 });
  // Jeder "playing"-Zustand hat eine geladene Datei
  for (const st of states.filter((x) => x.startsWith('playing'))) expect(st).toMatch(/\.mp3$/);
});

/* ---------- Sichtbare Karten: Tablet 2½, Computer 3½ (360° unverändert) ---------- */
for (const [w, h, visible] of [[900, 900, 2.5], [1280, 800, 3.5], [1920, 1080, 3.5]]) {
  test(`Breite ${w}px: ${visible} Karten sichtbar, Pfeil rechts blättert weiter`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'im Desktop-Browser simuliert');
    await page.setViewportSize({ width: w, height: h });
    await page.goto('/');
    for (const label of ['Ausflugsziele', 'Dorfleben & Tradition', 'Aktuelle Beiträge']) {
      const row = page.getByRole('region', { name: label, exact: true });
      await row.scrollIntoViewIfNeeded();
      const seen = await row.evaluate((el) => {
        const box = el.getBoundingClientRect();
        const left = box.left + parseFloat(getComputedStyle(el).paddingLeft);
        const right = Math.min(box.right, document.documentElement.clientWidth);
        let sum = 0;
        for (const k of el.children) {
          const r = k.getBoundingClientRect();
          sum += Math.max(0, Math.min(r.right, right) - Math.max(r.left, left)) / r.width;
        }
        return sum;
      });
      expect(Math.abs(seen - visible), `${label}: ${seen.toFixed(2)} sichtbar`).toBeLessThan(0.35);
      const next = page.locator('[data-row-wrap]').filter({ has: row }).locator('[data-row-next]');
      await expect(next).toBeEnabled();
    }
    // Dorfleben: 3 echte Karten + "Alle ansehen"
    await expect(page.locator('[aria-label="Dorfleben & Tradition"] .village-card')).toHaveCount(3);
    // Aktuelles: 4 Beiträge + "Alle ansehen"
    await expect(page.locator('[aria-label="Aktuelle Beiträge"] .article-card')).toHaveCount(4);
    // 360°-Reihe unverändert: 4 Karten + "Alle ansehen" fast ganz sichtbar
    if (w >= 1080) {
      const pano = page.getByRole('region', { name: '360°-Ansicht wählen', exact: true });
      const cw = await pano.locator('.pano-card').first().evaluate((e) => e.getBoundingClientRect().width);
      const rw = await pano.evaluate((e) => e.clientWidth - 2 * parseFloat(getComputedStyle(e).paddingLeft));
      expect(rw / cw).toBeGreaterThan(4.1);
    }
  });
}

/* ---------- Wetter am Computer: heute über die ganze Breite, darunter 7 Tage als Spalten ---------- */
for (const w of [1024, 1280, 1920]) {
  test(`Wetter am Computer (${w}px): heute oben über die ganze Zeile, 7 Tage nebeneinander`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'nur Computer');
    await page.setViewportSize({ width: w, height: 1000 });
    await page.goto('/');
    const card = page.locator('[data-weather]');
    await card.scrollIntoViewIfNeeded();
    const c = await card.boundingBox();
    const intro = await page.locator('.intro-grid').boundingBox();
    expect(Math.abs(c.width - intro.width)).toBeLessThan(2); // ganze Breite genutzt
    // Aktuelles Wetter und Kennzahlen nebeneinander
    const main = await card.locator('.weather-main').boundingBox();
    const meta = await card.locator('.weather-meta').boundingBox();
    expect(meta.x).toBeGreaterThan(main.x + main.width);
    expect(Math.abs(meta.y + meta.height / 2 - (main.y + main.height / 2))).toBeLessThan(40);
    const rows = card.locator('tbody tr');
    await expect(rows).toHaveCount(8);
    const today = await rows.nth(0).boundingBox();
    const tbody = await card.locator('tbody').boundingBox();
    expect(Math.abs(today.width - tbody.width)).toBeLessThan(2); // heute: ganze Zeile
    const boxes = [];
    for (let i = 1; i < 8; i++) boxes.push(await rows.nth(i).boundingBox());
    for (const b of boxes) {
      expect(b.y).toBeGreaterThan(today.y + today.height - 1); // unter "heute"
      expect(Math.abs(b.y - boxes[0].y)).toBeLessThan(1); // alle in einer Reihe
      expect(Math.abs(b.width - boxes[0].width)).toBeLessThan(1.5); // gleich breit
    }
    for (let i = 1; i < 7; i++) expect(boxes[i].x).toBeGreaterThan(boxes[i - 1].x + boxes[i - 1].width - 1); // nebeneinander
    expect(boxes[6].x + boxes[6].width).toBeLessThanOrEqual(tbody.x + tbody.width + 1);
    // Heute ist grösser hervorgehoben
    const fs = (sel) => card.locator(sel).evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
    expect(await fs('tr.is-today .forecast-day')).toBeGreaterThan(await fs('tbody tr:nth-child(2) .forecast-day'));
    expect(await fs('tr.is-today .forecast-max')).toBeGreaterThan(await fs('tbody tr:nth-child(2) .forecast-max'));
    // In jeder Spalte: Wochentag ausgeschrieben, Wetter, Min. und Max.
    await expect(rows.nth(1).locator('.forecast-dayname-long')).toHaveText('Donnerstag');
    await expect(rows.nth(1).locator('.forecast-dayname-long')).toBeVisible();
    await expect(rows.nth(1).locator('.forecast-dayname')).toBeHidden();
    await expect(rows.nth(1).locator('.forecast-desc')).toHaveText('Bewölkt');
    await expect(rows.nth(1).locator('.forecast-min')).toHaveText('−6°');
    await expect(rows.nth(1).locator('.forecast-max')).toHaveText('1°');
    const label = await rows.nth(1).locator('.forecast-min').evaluate((e) => getComputedStyle(e, '::before').content);
    expect(label).toContain('Min.');
    // Kein Text ragt aus seiner Spalte
    const over = await card.locator('tbody tr').evaluateAll((trs) => trs.filter((tr) => tr.scrollWidth > tr.clientWidth + 1).length);
    expect(over).toBe(0);
    // Tabellen-Semantik bleibt für Screenreader erhalten
    await expect(page.getByRole('table', { name: 'Heute und die nächsten 7 Tage' })).toBeVisible();
    await expect(page.getByRole('row')).toHaveCount(9);
    await expect(page.getByRole('columnheader')).toHaveCount(4);
  });
}

test('Wetter am Handy unverändert: eine Zeile pro Tag untereinander, Tabellenkopf sichtbar', async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 900 });
  await page.goto('/');
  const card = page.locator('[data-weather]');
  await card.scrollIntoViewIfNeeded();
  await expect(card.locator('thead')).toBeVisible();
  const rows = card.locator('tbody tr');
  await expect(rows).toHaveCount(8);
  let prev = await rows.nth(0).boundingBox();
  const tbody = await card.locator('tbody').boundingBox();
  for (let i = 1; i < 8; i++) {
    const b = await rows.nth(i).boundingBox();
    expect(b.y).toBeGreaterThanOrEqual(prev.y + prev.height - 1);
    expect(Math.abs(b.width - tbody.width)).toBeLessThan(2);
    prev = b;
  }
  await expect(rows.nth(1).locator('.forecast-dayname')).toHaveText('Do');
  await expect(rows.nth(1).locator('.forecast-dayname-long')).toBeHidden();
  // Kennzahlen weiter unter dem aktuellen Wetter
  const main = await card.locator('.weather-main').boundingBox();
  const meta = await card.locator('.weather-meta').boundingBox();
  expect(meta.y).toBeGreaterThan(main.y + main.height - 1);
});

test('Naturklang: unter dem Karussell steht nie der Name des Klangs', async ({ page }) => {
  await page.goto('/');
  const labels = await page.locator('[data-slide]').evaluateAll((els) => els.map((e) => e.dataset.soundLabel));
  const check = async () => {
    const txt = await page.locator('.hero').innerText();
    for (const l of labels) expect(txt).not.toContain(l);
  };
  await check();
  await firstTap(page);
  await expect(page.locator('[data-carousel]')).toHaveAttribute('data-sound-state', 'playing', { timeout: 10_000 });
  await check();
  for (const n of [2, 3, 4, 5]) {
    await page.getByRole('button', { name: `Bild ${n} anzeigen` }).click();
    await check();
  }
});
