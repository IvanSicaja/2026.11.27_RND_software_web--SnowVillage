// Abnahmetests mit Playwright: jeder Test = ein Testfall aus test-specification.md (PW-01 … PW-10)
// = eine Anforderung (REQ-01 … REQ-10).
import { test, expect } from '@playwright/test';

const MENU = ['Entdecken', '360°', 'Galerie', 'Videos', 'Aktuelles', 'Anreise & Kontakt'];
const LANGUAGES = ['Bosanski', 'Deutsch', 'English', '中文', 'Русский', 'Español', 'Français', 'Italiano'];

test('PW-01 · REQ-01: Startseite', async ({ page }) => {
  const response = await page.goto('/');
  expect(response.status()).toBe(200);
  await expect(page).toHaveTitle(/Steinbach/);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toHaveText('Willkommen in Steinbach');
});

test('PW-02 · REQ-02: Hauptmenü', async ({ page }) => {
  await page.goto('/');
  const menu = page.getByRole('navigation', { name: 'Hauptnavigation' }).getByRole('link');
  await expect(menu).toHaveText(MENU);
  for (const name of MENU) {
    await page.goto('/');
    await page.getByRole('navigation', { name: 'Hauptnavigation' }).getByRole('link', { name, exact: true }).click();
    await expect(page.locator('main h1')).toHaveCount(1);
    const response = await page.request.get(page.url());
    expect(response.status(), name).toBe(200);
  }
});

test('PW-03 · REQ-03: Sprachauswahl', async ({ page }) => {
  await page.goto('/');
  await page.locator('.lang-btn').click();
  await expect(page.locator('.lang-menu .lang-name')).toHaveText(LANGUAGES);
  await page.getByRole('link', { name: /English/ }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Gallery' })).toBeVisible();
});

test('PW-04 · REQ-04: Bildkarussell', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-carousel] [data-slide]')).toHaveCount(5);
  const pause = page.getByRole('button', { name: 'Diashow anhalten' });
  await pause.click();
  await expect(page.getByRole('button', { name: 'Diashow starten' })).toBeVisible();
});

test('PW-05 · REQ-05: Wetter heute + 7 Tage', async ({ page, request }) => {
  const data = await (await request.get('/api/wetter')).json();
  expect(data.forecast).toHaveLength(7);
  for (const day of [data.today, ...data.forecast]) expect(day.min).toBeLessThanOrEqual(day.max);
  await page.goto('/');
  const rows = page.locator('[data-w-forecast] tbody tr');
  await expect(rows).toHaveCount(8);
  await expect(rows.first().locator('.forecast-day')).toContainText('Heute');
});

test('PW-06 · REQ-06: Karte mit Routen', async ({ page }) => {
  await page.goto('/ausflugsziele');
  const labels = await page.locator('[data-map-filter]').evaluateAll((bs) =>
    bs.map((b) => { const c = b.cloneNode(true); c.querySelector('.chip-count')?.remove(); return c.textContent.trim(); }));
  expect(labels).toEqual(['Wandern', 'Laufen', 'Velo', 'Aussicht & Sehenswertes']);
  const items = page.locator('[data-route-list] .route-item');
  await expect(items).toHaveCount(14);
  for (const item of await items.all()) {
    await expect(item.getByRole('link', { name: /In Google Maps öffnen/ })).toHaveAttribute('href', /^https:\/\/www\.google\.com\/maps/);
  }
  await page.locator('[data-map]').scrollIntoViewIfNeeded();
  await expect(page.locator('[data-map]')).toHaveAttribute('data-state', 'ready');
});

test('PW-07 · REQ-07: 360°-Panorama', async ({ page }) => {
  await page.goto('/panorama');
  const choices = page.locator('[data-pano-choice]');
  await expect(choices).toHaveCount(4);
  expect(await choices.evaluateAll((bs) => bs.map((b) => b.dataset.title))).toEqual(['Winter', 'Frühling', 'Sommer', 'Herbst']);
  for (const season of ['Winter', 'Sommer']) {
    await page.getByRole('button', { name: season, exact: true }).click();
    await expect(page.locator('[data-pano-choice][aria-pressed="true"]')).toHaveCount(1);
    await expect(page.getByRole('button', { name: season, exact: true })).toHaveAttribute('aria-pressed', 'true');
  }
});

test('PW-08 · REQ-08: Galerie mit Grossansicht', async ({ page }) => {
  await page.goto('/galerie');
  await expect(page.locator('[data-gallery-item]')).toHaveCount(12);
  await page.locator('[data-gallery-item]').first().click();
  const lightbox = page.locator('dialog[data-lightbox]');
  await expect(lightbox).toBeVisible();
  await lightbox.getByRole('button', { name: 'Schliessen' }).click();
  await expect(lightbox).toBeHidden();
});

test('PW-09 · REQ-09: Blog', async ({ page }) => {
  await page.goto('/blog');
  await expect(page.locator('.article-card')).toHaveCount(4);
  await page.getByRole('link', { name: 'Saisonstart am 12. Dezember' }).click();
  await expect(page).toHaveURL(/\/blog\/saisonstart$/);
  await expect(page.locator('h1')).toHaveText('Saisonstart am 12. Dezember');
});

test('PW-10 · REQ-10: Fehlerseite 404', async ({ page }) => {
  const response = await page.goto('/gibt-es-nicht');
  expect(response.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Diese Seite gibt es nicht.');
  await page.getByRole('link', { name: 'Zur Startseite' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('h1')).toHaveText('Willkommen in Steinbach');
});
