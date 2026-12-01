// Alle Seiten-Vorlagen. Reines JavaScript – kein Build-Schritt, sehr schnell.
import { html, raw } from './html.js';
import { CATEGORIES, googleMapsLink, startPoint } from './map.js';
import { LANGS, DEFAULT_LANG, localePath, clientStrings, formatNumber, createTranslator, langInfo } from './i18n.js';

const NAV = [
  { href: '/ausflugsziele', key: 'nav.discover' },
  { href: '/panorama', key: 'nav.pano' },
  { href: '/galerie', key: 'nav.gallery' },
  { href: '/videos', key: 'nav.videos' },
  { href: '/blog', key: 'nav.news' },
  { href: '/info', key: 'nav.info' },
];

const dateFormats = new Map();
export const formatDate = (d, locale = 'de-CH') => {
  if (!dateFormats.has(locale)) dateFormats.set(locale, new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }));
  return dateFormats.get(locale).format(d);
};
const isoDate = (d) => d.toISOString().slice(0, 10);

// Ältere Aufrufe ohne Sprache (z. B. Tests) bekommen Deutsch
const tOf = (ctx) => ctx.t || (ctx.t = createTranslator(ctx.lang || DEFAULT_LANG));
const hrefOf = (ctx) => (p) => (ctx.href ? ctx.href(p) : p);
const localeOf = (ctx) => (ctx.langInfo || langInfo(ctx.lang)).locale;

// Texte fürs Browser-Script (pro Sprache nur einmal erzeugt)
const clientCache = new Map();
function clientData(lang) {
  if (!clientCache.has(lang)) {
    const info = langInfo(lang);
    clientCache.set(lang, JSON.stringify({ lang: info.code, locale: info.locale, locales: [info.locale, ...(info.fallback || [])], dec: info.dec, s: clientStrings(info.code) }).replace(/</g, '\\u003c'));
  }
  return clientCache.get(lang);
}

/* ---------- Icons (inline SVG, keine externen Dateien) ---------- */
const svg = (path, size = 20) =>
  raw(`<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${path}</svg>`);
export const icons = {
  arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  play: raw('<svg class="icon" width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>'),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>', 22),
  prev: svg('<path d="M15 5l-7 7 7 7"/>', 22),
  next: svg('<path d="M9 5l7 7-7 7"/>', 22),
  menu: svg('<path d="M4 8h16M4 16h16"/>', 22),
  soundOff: svg('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/>', 20),
  soundOn: svg('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9a4.5 4.5 0 0 1 0 6M18.6 6.4a8.2 8.2 0 0 1 0 11.2"/>', 20),
  pause: svg('<path d="M9 6v12M15 6v12"/>', 18),
  playSmall: raw('<svg class="icon" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>'),
  rotate: svg('<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/>', 22),
  pin: svg('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>', 18),
  clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', 18),
  mail: svg('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3.5 7l8.5 6 8.5-6"/>', 18),
  phone: svg('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>', 18),
  globe: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>', 20),
  chevron: svg('<path d="M7 10l5 5 5-5"/>', 16),
  mountain: raw('<svg class="logo-mark" width="28" height="28" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><rect width="32" height="32" rx="9" fill="currentColor"/><path d="M5 23l7.5-11 4.5 6.5 3-4 7 8.5z" fill="var(--paper)"/></svg>'),
};

/* ---------- Bilder ---------- */
// Fotos können lokal liegen (/images/x → x-600.webp, x-1200.webp …) oder von Unsplash kommen.
// Unsplash liefert jede Grösse und das beste Format (AVIF/WebP) automatisch über sein CDN.
const UNSPLASH = /^https:\/\/images\.unsplash\.com\/[\w-]+$/;
export const isRemote = (src) => /^https?:\/\//.test(src || '');
export function unsplash(src, width, ratio, { smart = false } = {}) {
  const q = new URLSearchParams({ auto: 'format', fit: 'crop', w: String(width), q: '72' });
  if (ratio) q.set('h', String(Math.round(width / ratio)));
  if (smart) q.set('crop', 'entropy'); // Zuschnitt auf den interessantesten Bildteil
  return `${src}?${q}`;
}

/* Karussellbild: Hochformat 9:16 fürs Handy, Querformat 16:9 ab Tablet/PC.
   Unsplash schneidet automatisch passend zu. Für eigene Fotos optional "srcHochformat"
   (eigenes Hochformatbild) und "fokus" (z. B. "40% 50%" = wichtigster Bildpunkt). */
const BREAKPOINT_WIDE = '(min-width: 768px), (orientation: landscape)';
function slidePicture(imageVariants, sl, eager) {
  const fokus = typeof sl.fokus === 'string' && /^[\d.]+% [\d.]+%$/.test(sl.fokus) ? sl.fokus : '';
  const style = fokus ? raw(` style="object-position: ${fokus}"`) : '';
  const load = eager ? raw('fetchpriority="high"') : raw('loading="lazy"');
  if (UNSPLASH.test(sl.src)) {
    const wide = [960, 1280, 1600, 2000].map((w) => `${unsplash(sl.src, w, 16 / 9, { smart: true })} ${w}w`).join(', ');
    const tallSrc = UNSPLASH.test(sl.srcHochformat || '') ? sl.srcHochformat : sl.src;
    const tall = [480, 720, 1080, 1440].map((w) => `${unsplash(tallSrc, w, 9 / 16, { smart: true })} ${w}w`).join(', ');
    return html`<picture>
        <source media="${BREAKPOINT_WIDE}" srcset="${wide}" sizes="100vw">
        <img src="${unsplash(tallSrc, 720, 9 / 16, { smart: true })}" srcset="${tall}" sizes="100vw" alt="${sl.alt || ''}" width="1080" height="1920"${style} ${load} decoding="async">
      </picture>`;
  }
  const wideVars = variantsFor(imageVariants, sl.src, {});
  const tallVars = sl.srcHochformat ? variantsFor(imageVariants, sl.srcHochformat, {}) : wideVars;
  const set = (v) => v.map((x) => `${x.url} ${x.width}w`).join(', ');
  const fallback = (v, src) => (v.length ? v[Math.min(1, v.length - 1)].url : src);
  return html`<picture>
      ${wideVars.length ? html`<source media="${BREAKPOINT_WIDE}" srcset="${set(wideVars)}" sizes="100vw">` : html`<source media="${BREAKPOINT_WIDE}" srcset="${sl.src}">`}
      <img src="${fallback(tallVars, sl.srcHochformat || sl.src)}"${tallVars.length ? html` srcset="${set(tallVars)}" sizes="100vw"` : ''} alt="${sl.alt || ''}"${style} ${load} decoding="async">
    </picture>`;
}
const REMOTE_WIDTHS = [480, 800, 1200, 1600, 2000];
export function variantsFor(imageVariants, base, { ratio, maxWidth = 2000 } = {}) {
  if (UNSPLASH.test(base)) return REMOTE_WIDTHS.filter((w) => w <= maxWidth).map((w) => ({ width: w, url: unsplash(base, w, ratio) }));
  return imageVariants(base);
}
/** Grösste verfügbare Version (für Lightbox, Teilen-Vorschau). */
export function largest(imageVariants, base, ratio) {
  if (UNSPLASH.test(base)) return unsplash(base, 2000, ratio);
  return imageVariants(base).at(-1)?.url || base;
}

// Erzeugt <img> mit srcset
export function picture(imageVariants, base, { alt = '', sizes = '100vw', eager = false, cls = '', width, height, ratio, maxWidth } = {}) {
  if (!base) return '';
  const variants = variantsFor(imageVariants, base, { ratio: ratio ?? (width && height ? width / height : undefined), maxWidth });
  let src = base;
  let srcset = '';
  if (variants.length) {
    srcset = variants.map((v) => `${v.url} ${v.width}w`).join(', ');
    src = variants[Math.min(1, variants.length - 1)].url;
  }
  const dims = width && height ? html` width="${width}" height="${height}"` : '';
  return html`<img src="${src}"${srcset ? html` srcset="${srcset}" sizes="${sizes}"` : ''}${dims} alt="${alt}"${cls ? html` class="${cls}"` : ''} ${eager ? raw('fetchpriority="high"') : raw('loading="lazy"')} decoding="async">`;
}

/* ---------- Grundgerüst ---------- */
export function layout(ctx, { title, description, path, body, image, type = 'website', jsonLd }) {
  const { site, asset, siteUrl } = ctx;
  const t = tOf(ctx);
  const href = hrefOf(ctx);
  const lang = ctx.lang || DEFAULT_LANG;
  const info = langInfo(lang);
  const fullTitle = title ? `${title} · ${site.name}` : `${site.name} – ${site.tagline}`;
  const desc = description || site.description;
  const canonical = siteUrl + href(path);
  const ogImage = isRemote(image) ? image : siteUrl + (image || '/images/og-image.jpg');
  const isActive = (h) => path === h || (h !== '/' && path.startsWith(h + '/'));
  const switchPath = ctx.path && ctx.path !== '/' + String(ctx.status || '') ? ctx.path : path; // gleiche Seite in anderer Sprache
  const alternates = ctx.status ? [] : LANGS;

  return `<!doctype html>${html`<html lang="${info.htmlLang}" data-karte="${asset('/js/karte.js')}" data-klang="${asset('/js/klang.js')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${fullTitle}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${canonical}">
<meta name="theme-color" content="#f7f6f3" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#121212" media="(prefers-color-scheme: dark)">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${fullTitle}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${ogImage}">
<meta property="og:locale" content="${info.og}">
${alternates.map((l) => html`<link rel="alternate" hreflang="${l.htmlLang}" href="${siteUrl + localePath(l.code, path)}">
`)}${alternates.length ? html`<link rel="alternate" hreflang="x-default" href="${siteUrl + path}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${asset('/favicon.svg')}" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="${t('feed.title', { name: site.name })}" href="${href('/blog/feed.xml')}">
<link rel="preload" href="/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${asset('/css/style.css')}">
<script src="${asset('/js/main.js')}" type="module"></script>
${jsonLd ? raw(`<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`) : ''}
</head>
<body>
<a class="skip-link" href="#inhalt">${t('nav.skip')}</a>
<header class="site-header" data-header>
  <div class="container header-inner">
    <a class="logo" href="${href('/')}" aria-label="${t('nav.home', { name: site.name })}">${icons.mountain}<span>${site.name}</span></a>
    <div class="header-tools">
      <details class="lang" data-lang>
        <summary class="lang-btn">${icons.globe}<span class="visually-hidden">${t('lang.choose')}: ${info.name}, </span><span class="lang-btn-code">${info.code.toUpperCase()}</span>${icons.chevron}</summary>
        <ul class="lang-menu" aria-label="${t('lang.choose')}">
          ${LANGS.map((l) => html`<li><a href="${localePath(l.code, switchPath)}" hreflang="${l.htmlLang}" lang="${l.htmlLang}" data-lang-link="${l.code}"${l.code === lang ? raw(' aria-current="true"') : ''}><span class="lang-name">${l.name}</span><span class="lang-menu-code" aria-hidden="true">${l.code.toUpperCase()}</span></a></li>`)}
        </ul>
      </details>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="hauptnavigation" data-nav-toggle>
        ${icons.menu}<span class="visually-hidden">${t('nav.menu')}</span>
      </button>
    </div>
    <nav id="hauptnavigation" class="nav" aria-label="${t('nav.main')}" data-nav>
      <ul>
        ${NAV.map((n) => html`<li><a href="${href(n.href)}"${isActive(n.href) ? raw(' aria-current="page"') : ''}>${t(n.key)}</a></li>`)}
      </ul>
    </nav>
  </div>
</header>
<main id="inhalt" tabindex="-1">
${raw(body)}
</main>
<footer class="site-footer">
  <div class="container footer-grid">
    <div>
      <a class="logo" href="${href('/')}">${icons.mountain}<span>${site.name}</span></a>
      <p class="muted">${site.tagline}</p>
    </div>
    <div>
      <h2 class="footer-title">${t('footer.contact')}</h2>
      <address>
        ${site.contact.organisation}<br>${site.contact.street}<br>${site.contact.city}<br>
        <a href="tel:${site.contact.phone.replace(/\s/g, '')}">${site.contact.phone}</a><br>
        <a href="mailto:${site.contact.email}">${site.contact.email}</a>
      </address>
    </div>
    <div>
      <h2 class="footer-title">${t('footer.pages')}</h2>
      <ul class="footer-links">
        ${NAV.map((n) => html`<li><a href="${href(n.href)}">${t(n.key)}</a></li>`)}
        <li><a href="${href('/dorfleben')}">${t('nav.village')}</a></li>
      </ul>
    </div>
    <div>
      <h2 class="footer-title">${t('footer.follow')}</h2>
      <ul class="footer-links">
        ${site.social.map((s) => html`<li><a href="${s.url}" target="_blank" rel="noopener">${s.label}</a></li>`)}
        <li><a href="${href('/blog/feed.xml')}">${t('footer.rss')}</a></li>
      </ul>
    </div>
  </div>
  <div class="container footer-bottom">
    <span>© ${new Date().getFullYear()} ${site.contact.organisation}</span>
    <span><a href="${href('/impressum')}">${t('footer.imprint')}</a></span>
  </div>
</footer>
<dialog class="lightbox" data-lightbox aria-label="${t('lightbox.label')}">
  <figure class="lightbox-figure">
    <img alt="" data-lightbox-img>
    <figcaption><span data-lightbox-caption></span> <span class="muted" data-lightbox-count></span></figcaption>
  </figure>
  <button class="icon-btn lightbox-close" type="button" data-lightbox-close aria-label="${t('lightbox.close')}">${icons.close}</button>
  <button class="icon-btn lightbox-prev" type="button" data-lightbox-prev aria-label="${t('lightbox.prev')}">${icons.prev}</button>
  <button class="icon-btn lightbox-next" type="button" data-lightbox-next aria-label="${t('lightbox.next')}">${icons.next}</button>
</dialog>
${raw(`<script type="application/json" id="i18n">${clientData(lang)}</script>`)}
</body>
</html>`.value}`;
}

/* ---------- Bausteine ---------- */
const pageHead = (eyebrow, title, text) => html`
<header class="page-head container">
  ${eyebrow ? html`<p class="eyebrow">${eyebrow}</p>` : ''}
  <h1>${title}</h1>
  ${text ? html`<p class="lead">${text}</p>` : ''}
</header>`;

const sectionHead = (title, link, linkLabel, text) => html`
<div class="section-head">
  <div>
    <h2>${title}</h2>
    ${text ? html`<p class="muted">${text}</p>` : ''}
  </div>
  ${link ? html`<a class="link-arrow" href="${link}">${linkLabel} ${icons.arrow}</a>` : ''}
</div>`;

const SEASON_BY_MONTH = ['winter', 'winter', 'fruehling', 'fruehling', 'fruehling', 'sommer', 'sommer', 'sommer', 'herbst', 'herbst', 'herbst', 'winter'];
export const currentSeason = (date = new Date()) => SEASON_BY_MONTH[date.getMonth()];

function panoramaBlock(ctx, panoramas, { now = new Date(), limit, selected } = {}) {
  const t = tOf(ctx);
  if (!panoramas.length) return '';
  const season = currentSeason(now);
  let start = panoramas.findIndex((p) => p.id === selected);
  if (start < 0) start = Math.max(0, panoramas.findIndex((p) => p.season === season));
  const first = panoramas[start];
  // Ausgewähltes Panorama ist immer sichtbar, auch wenn die Liste gekürzt wird
  let shown = limit ? panoramas.slice(0, limit) : panoramas;
  if (!shown.includes(first)) shown = [...shown.slice(0, -1), first];
  return html`
<div class="pano" data-pano data-image="${first.image}" data-title="${first.title}">
  <div class="pano-stage">
    <div class="pano-viewer" data-pano-viewer role="region" aria-label="${t('pano.region', { title: first.title })}"></div>
    <button class="pano-start" type="button" data-pano-start>
      <img src="${first.preview || first.image}" alt="" data-pano-preview width="1200" height="600" loading="lazy" decoding="async">
      <span class="pano-start-label">${icons.rotate}<span>${t('pano.start')}</span></span>
    </button>
  </div>
  <p class="muted pano-caption" data-pano-caption aria-live="polite">${first.text || ''}</p>
  ${panoramas.length > 1 ? html`
  ${scrollRow(ctx,
    shown.map((p) => html`<button type="button" class="pano-card" aria-pressed="${p === first ? 'true' : 'false'}" aria-label="${p.title}"
      data-pano-choice data-image="${p.image}" data-preview="${p.preview || p.image}" data-title="${p.title}" data-text="${p.text || ''}">
      <img src="${p.preview || p.image}" alt="" width="1200" height="600" loading="lazy" decoding="async">
      <span class="pano-card-title">${p.title}</span>
    </button>`),
    { label: t('pano.choose'), cols: 4, more: limit && panoramas.length > 0 ? { href: hrefOf(ctx)('/panorama'), label: t('pano.all'), count: panoramas.length, image: (panoramas.find((p) => p !== first) || first).preview } : null, cls: 'pano-cards' },
  )}` : ''}
</div>`;
}

/* ---------- Wischbare Reihe (Handy) mit "Alle ansehen" am Ende ---------- */
function moreCard(ctx, { href, label, count, image, imageVariants }) {
  const t = tOf(ctx);
  return html`<a class="more-card${image ? ' more-card--image' : ''}" href="${href}">
    ${image ? (isRemote(image) || !imageVariants ? html`<img class="more-card-bg" src="${isRemote(image) ? unsplash(image, 640, 4 / 5) : image}" alt="" loading="lazy" decoding="async">` : picture(imageVariants, image, { alt: '', cls: 'more-card-bg', sizes: '80vw', maxWidth: 800 })) : ''}
    <span class="more-card-icon">${icons.arrow}</span>
    <span class="more-card-label">${label}</span>
    ${count ? html`<span class="more-card-count">${t('more.total', { n: count })}</span>` : ''}
  </a>`;
}

function scrollRow(ctx, items, { label, cols = 3, more, cls = '' }) {
  const t = tOf(ctx);
  return html`<div class="row-wrap" data-row-wrap>
  <button type="button" class="row-nav row-nav--prev" data-row-prev aria-label="${t('row.prev', { label })}" disabled>${icons.prev}</button>
  <div class="grid grid--${cols} grid--scroll${cls ? ` ${cls}` : ''}" tabindex="0" role="region" aria-label="${label}" data-scroll-row>
    ${items}
    ${more ? moreCard(ctx, more) : ''}
  </div>
  <button type="button" class="row-nav row-nav--next" data-row-next aria-label="${t('row.next', { label })}">${icons.next}</button>
</div>`;
}

// Galeriebild als Karte in einer Reihe (einheitliches 4:5-Format)
function galleryCard(ctx, g, i) {
  return html`<a class="gallery-item gallery-card" href="${largest(ctx.imageVariants, g.src)}" data-gallery-item data-index="${i}" data-caption="${g.caption || ''}" data-alt="${g.alt}" data-credit="${g.credit ? tOf(ctx)('photo.credit', { name: g.credit }) : ''}">
    ${picture(ctx.imageVariants, g.src, { alt: g.alt, sizes: '(min-width: 1080px) 280px, (min-width: 640px) 42vw, 80vw', ratio: 4 / 5, maxWidth: 1200 })}
    ${g.caption ? html`<span class="gallery-card-caption">${g.caption}</span>` : ''}
  </a>`;
}

/* Mosaik auf der Startseite: am Computer links und rechts je 3 Querformate, in der Mitte 2 Hochformate;
   auf dem Handy ein ruhiges 2-Spalten-Raster (breit, 2 hoch, 2 quer, breit, 2 quer). */
function galleryMosaic(ctx, items) {
  const land = items.filter((g) => g.w >= g.h).slice(0, 6);
  const port = items.filter((g) => g.h > g.w).slice(0, 2);
  // Reihenfolge fürs Handy; die Plätze am Computer legt das CSS fest (m1 … m8)
  const order = [land[0], port[0], port[1], land[1], land[2], land[3], land[4], land[5]].filter(Boolean);
  const slot = (g) => (g === land[0] ? 'm1' : g === port[0] ? 'm2' : g === port[1] ? 'm3' : `m${land.indexOf(g) + 3}`);
  return html`
<div class="mosaic" data-gallery>
  ${order.map((g, i) => {
    const portrait = g.h > g.w;
    return html`<a class="gallery-item mosaic-item mosaic-item--${portrait ? 'hoch' : 'quer'} ${slot(g)}" href="${largest(ctx.imageVariants, g.src)}" data-gallery-item data-index="${i}" data-caption="${g.caption || ''}" data-alt="${g.alt}" data-credit="${g.credit ? tOf(ctx)('photo.credit', { name: g.credit }) : ''}">
      ${picture(ctx.imageVariants, g.src, { alt: g.alt, sizes: portrait ? '(min-width: 768px) 28vw, 46vw' : '(min-width: 768px) 36vw, 92vw', ratio: portrait ? 4 / 5 : 3 / 2, maxWidth: 1200 })}
    </a>`;
  })}
</div>`;
}

function galleryGrid(ctx, items, { limit } = {}) {
  const list = limit ? items.slice(0, limit) : items;
  return html`
<ul class="gallery" data-gallery>
  ${list.map((g, i) => html`<li>
      <a class="gallery-item" href="${largest(ctx.imageVariants, g.src)}" data-gallery-item data-index="${i}" data-caption="${g.caption || ''}" data-alt="${g.alt}" data-credit="${g.credit ? tOf(ctx)('photo.credit', { name: g.credit }) : ''}">
        ${picture(ctx.imageVariants, g.src, { alt: g.alt, sizes: '(min-width: 1100px) 380px, (min-width: 640px) 46vw, 92vw', width: g.w, height: g.h, maxWidth: 1200 })}
      </a>
    </li>`)}
</ul>`;
}

function videoCard(ctx, v, { large = false } = {}) {
  const poster = v.poster
    ? (isRemote(v.poster) ? unsplash(v.poster, large ? 1600 : 960, 16 / 9) : v.poster)
    : `https://i.ytimg.com/vi/${encodeURIComponent(v.youtubeId)}/hqdefault.jpg`;
  return html`
<article class="video-card${large ? ' video-card--large' : ''}">
  <div class="video" data-video="${v.youtubeId}" data-title="${v.title}">
    <a class="video-play" href="https://www.youtube.com/watch?v=${encodeURIComponent(v.youtubeId)}" target="_blank" rel="noopener" aria-label="${tOf(ctx)('video.play', { title: v.title })}">
      <img src="${poster}" alt="" loading="lazy" decoding="async" width="1280" height="720">
      <span class="video-play-btn">${icons.play}</span>
    </a>
  </div>
  <div class="card-body">
    <h3>${v.title}</h3>
    ${v.text ? html`<p class="muted">${v.text}</p>` : ''}
  </div>
</article>`;
}

function placeCard(ctx, p) {
  const t = tOf(ctx);
  // CSS-Klasse immer aus dem deutschen Original (tag--wasser, tag--stein …), Text übersetzt
  const kindId = (ctx.base?.media?.places?.find((b) => b.id === p.id)?.kind || p.kind || '').toLowerCase();
  return html`
<article class="card place-card" id="${p.id}">
  <div class="card-media">${picture(ctx.imageVariants, p.image, { alt: p.title, sizes: '(min-width: 1100px) 290px, (min-width: 640px) 46vw, 92vw', width: 1200, height: 900, maxWidth: 1200 })}</div>
  <div class="card-body">
    <p class="meta"><span class="tag tag--${kindId}">${p.kind}</span><span>${p.distance}</span></p>
    <h3>${p.title}</h3>
    <p class="muted">${p.text}</p>
    ${Number.isFinite(p.lat) && Number.isFinite(p.lon)
      ? html`<a class="link-arrow link-small" href="${googleMapsLink([p.lon, p.lat])}" target="_blank" rel="noopener">${t('route.google')} ${icons.arrow}<span class="visually-hidden">${t('route.to', { title: p.title })}</span></a>`
      : ''}
  </div>
</article>`;
}

function articleCard(ctx, a) {
  return html`
<article class="card article-card">
  ${a.image ? html`<div class="card-media">${picture(ctx.imageVariants, a.image, { alt: '', sizes: '(min-width: 1100px) 380px, (min-width: 640px) 46vw, 92vw', ratio: 4 / 3, maxWidth: 1200 })}</div>` : ''}
  <div class="card-body">
    <p class="meta">${a.category ? html`<span class="tag">${a.category}</span>` : ''}<time datetime="${isoDate(a.date)}">${formatDate(a.date, localeOf(ctx))}</time></p>
    <h3><a class="stretched" href="${hrefOf(ctx)(`/blog/${a.slug}`)}">${a.title}</a></h3>
    ${a.excerpt ? html`<p class="muted">${a.excerpt}</p>` : ''}
  </div>
</article>`;
}

/* ---------- Hero-Karussell ---------- */
function heroCarousel(ctx) {
  const { site } = ctx;
  const t = tOf(ctx);
  const href = hrefOf(ctx);
  const slides = site.hero.slides?.length ? site.hero.slides : [{ src: site.hero.image, alt: t('hero.fallbackAlt', { name: site.name }) }];
  return html`
<section class="hero container" aria-label="${t('hero.aria', { name: site.name })}">
  <div class="hero-media carousel" data-carousel aria-roledescription="${t('hero.carousel')}" aria-label="${t('hero.images', { name: site.name })}">
    ${slides.map((sl, i) => html`
    <div class="carousel-slide${i === 0 ? ' is-active' : ''}" role="group" aria-roledescription="${t('hero.slide')}" aria-label="${t('hero.of', { i: i + 1, n: slides.length })}" data-slide${sl.sound ? html` data-sound="${sl.sound}" data-sound-label="${sl.soundLabel || ''}"` : ''}${i === 0 ? '' : raw(' inert')}>
      ${slidePicture(ctx.imageVariants, sl, i === 0)}
      ${sl.credit ? html`<a class="slide-credit" href="${sl.creditUrl || 'https://unsplash.com'}" target="_blank" rel="noopener">${t('photo.credit', { name: sl.credit })}</a>` : ''}
    </div>`)}
    <p class="weather-chip" data-weather-chip hidden></p>
  </div>
  <div class="hero-content">
    <h1>${site.intro.title}</h1>
    <div class="hero-bar">
    <div class="actions">
      <a class="btn btn--light" href="${href('/ausflugsziele')}">${t('hero.discover')}</a>
      <a class="btn btn--ghost-light" href="${href('/panorama')}">${t('hero.pano')}</a>
    </div>
    ${slides.length > 1 ? html`
    <div class="carousel-controls" data-carousel-controls>
      <button class="carousel-btn carousel-toggle" type="button" data-carousel-toggle aria-label="${t('js.carouselPause')}">
        <span class="i-pause">${icons.pause}</span><span class="i-play">${icons.playSmall}</span>
      </button>
      <div class="carousel-dots" role="group" aria-label="${t('hero.choose')}">
        ${slides.map((_, i) => html`<button type="button" class="carousel-dot" data-carousel-dot="${i}" aria-label="${t('hero.show', { i: i + 1 })}"${i === 0 ? raw(' aria-current="true"') : ''}><span class="dot-bar"><span class="dot-fill"></span></span></button>`)}
      </div>
      ${slides.some((sl) => sl.sound) ? html`<button class="carousel-btn carousel-sound" type="button" data-carousel-sound aria-pressed="true" aria-label="${t('js.soundOff')}">
        <span class="i-sound-off">${icons.soundOff}</span><span class="i-sound-on">${icons.soundOn}</span>
      </button>` : ''}
    </div>
    <p class="sound-caption" data-sound-caption aria-live="polite" hidden></p>` : ''}
    </div>
  </div>
</section>`;
}

/* ---------- Wetter ---------- */
function weatherCard(ctx) {
  const t = tOf(ctx);
  const label = ctx.site.location?.label || ctx.site.name;
  return html`
<aside class="weather panel" data-weather hidden aria-label="${t('weather.aria', { place: label })}">
  <p class="eyebrow">${ctx.site.intro.weatherTitle || t('weather.title', { place: label })}</p>
  <div class="weather-main">
    <span class="weather-icon" data-w-icon></span>
    <div>
      <span class="weather-temp" data-w-temp></span>
      <p class="weather-text" data-w-text></p>
    </div>
  </div>
  <dl class="weather-meta">
    <div><dt>${t('weather.today')}</dt><dd data-w-range></dd></div>
    <div><dt>${t('weather.feels')}</dt><dd data-w-feels></dd></div>
    <div><dt>${t('weather.wind')}</dt><dd data-w-wind></dd></div>
  </dl>
  <h3 class="weather-sub" id="forecast-title">${t('weather.sub')}</h3>
  <table class="forecast" role="table" data-w-forecast aria-labelledby="forecast-title">
    <thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">${t('weather.day')}</th><th scope="col" role="columnheader">${t('weather.wx')}</th><th scope="col" role="columnheader" class="num">${t('weather.min')}</th><th scope="col" role="columnheader" class="num">${t('weather.max')}</th></tr></thead>
    <tbody role="rowgroup" data-min-label="${t('weather.min')}" data-max-label="${t('weather.max')}"></tbody>
  </table>
  <p class="weather-source">${t('weather.source')} <a href="https://open-meteo.com" target="_blank" rel="noopener">Open-Meteo</a></p>
</aside>`;
}

/* ---------- Karte ---------- */
function mapBlock(ctx, { list = false } = {}) {
  const { site, mapItems } = ctx;
  const t = tOf(ctx);
  const lang = ctx.lang || DEFAULT_LANG;
  const cfg = site.map || {};
  const loc = site.location;
  if (!loc || (!mapItems.length && !cfg.googleMyMapsId)) return '';
  const counts = Object.fromEntries(CATEGORIES.map((c) => [c.id, mapItems.filter((m) => m.category === c.id).length]));
  const cats = CATEGORIES.filter((c) => counts[c.id] > 0).map((c) => ({ ...c, label: t(`cat.${c.id}`) }));
  const catLabel = (id) => cats.find((c) => c.id === id)?.label || t(`cat.${id}`);
  const diff = (d) => (d && t.has(`difficulty.${d}`) ? t(`difficulty.${d}`) : d);
  const items = mapItems.map((m) => ({ ...m, difficulty: diff(m.difficulty) }));
  const data = {
    center: [loc.lat, loc.lon],
    zoom: cfg.zoom || 13,
    tiles: (cfg.tiles || []).map((tl) => ({
      name: tl.name, label: t.has(`tile.${tl.name}`) ? t(`tile.${tl.name}`) : tl.name,
      url: tl.url, attribution: tl.attribution, subdomains: tl.subdomains, maxZoom: tl.maxZoom, maxNativeZoom: tl.maxNativeZoom, monochrome: !!tl.monochrome,
      overlays: (tl.overlays || []).map((o) => ({ url: o.url, subdomains: o.subdomains, maxNativeZoom: o.maxNativeZoom })),
    })),
    categories: cats,
    dec: langInfo(lang).dec,
    items: items.map((m) => ({ ...m, google: googleMapsLink(startPoint(m)) })),
  };
  // Google Maps: eigene "My Maps"-Karte (mit Routen), sonst Google Maps vom Dorf in Satellitenansicht (ohne Schlüssel)
  const googleSrc = cfg.googleMyMapsId
    ? `https://www.google.com/maps/d/embed?mid=${encodeURIComponent(cfg.googleMyMapsId)}`
    : `https://www.google.com/maps?q=${loc.lat},${loc.lon}&t=k&z=${cfg.zoom || 13}&hl=${encodeURIComponent(langInfo(lang).htmlLang)}&output=embed`;
  const startGoogle = cfg.defaultView === 'google';
  const meta = (m) => [m.lengthKm ? `${formatNumber(lang, m.lengthKm)} km` : '', m.duration, m.difficulty].filter(Boolean).join(' · ');
  return html`
<div class="map-block" data-map${startGoogle ? raw(' data-start-view="google"') : ''}>
  <div class="map-toolbar">
    <div class="chips" role="group" aria-label="${t('map.show')}">
      ${cats.map((c) => html`<button type="button" class="chip chip--cat" aria-pressed="true" data-map-filter="${c.id}">
        <span class="swatch swatch--${c.id}" aria-hidden="true"></span>${c.label} <span class="chip-count">${counts[c.id]}</span></button>`)}
    </div>
    <div class="seg" role="group" aria-label="${t('map.view')}">
      <button type="button" class="seg-btn" aria-pressed="${startGoogle ? 'false' : 'true'}" data-map-view="own">${t('map.own')}</button>
      <button type="button" class="seg-btn" aria-pressed="${startGoogle ? 'true' : 'false'}" data-map-view="google">${t('map.google')}</button>
    </div>
  </div>
  <div class="map-stage">
    <div class="map-canvas" data-map-canvas role="region" aria-label="${t('map.region')}">
      <p class="map-placeholder">${t('map.loading')}<noscript> ${t('map.noscript')}</noscript></p>
    </div>
    <div class="map-google" data-map-google data-src="${googleSrc}" hidden></div>
  </div>
  ${list ? html`
  <ul class="route-list" data-route-list>
    ${items.map((m) => html`<li class="route-item" data-route-item data-category="${m.category}">
      <span class="swatch swatch--${m.category}" aria-hidden="true"></span>
      <div class="route-body">
        <h3>${m.name}</h3>
        <p class="meta">${catLabel(m.category)}${meta(m) ? html`<span>${meta(m)}</span>` : ''}</p>
        ${m.description ? html`<p class="muted">${m.description}</p>` : ''}
        <div class="route-actions">
          <button type="button" class="btn btn--ghost btn--small" data-map-focus="${m.id}">${t('map.focus')}</button>
          <a class="btn btn--ghost btn--small" href="${googleMapsLink(startPoint(m))}" target="_blank" rel="noopener">${t('map.open')}<span class="visually-hidden">: ${m.name}</span></a>
        </div>
      </div>
    </li>`)}
  </ul>` : ''}
  ${raw(`<script type="application/json" data-map-data>${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`)}
</div>`;
}

/* ---------- Dorfleben ---------- */
function villageCard(ctx, it) {
  return html`
    <figure class="village-card">
      ${picture(ctx.imageVariants, it.src, { alt: it.alt || '', sizes: '(min-width: 1100px) 380px, (min-width: 640px) 46vw, 80vw', width: 800, height: 1000, maxWidth: 1200 })}
      <figcaption>
        <h3>${it.title}</h3>
        <p>${it.text}</p>
      </figcaption>
    </figure>`;
}

// Jede Reihe auf der Startseite: höchstens 4 Karten, danach "Alle ansehen"
const HOME_LIMIT = 4;

function villageSection(ctx) {
  const v = ctx.site.village;
  if (!v?.items?.length) return '';
  const t = tOf(ctx);
  const href = hrefOf(ctx);
  return html`
<section class="container section">
  ${sectionHead(v.title, href('/dorfleben'), t('village.all'), v.text)}
  ${scrollRow(ctx, v.items.slice(0, 3).map((it) => villageCard(ctx, it)), {
    label: v.title,
    more: { href: href('/dorfleben'), label: t('village.all'), count: v.items.length, image: (v.items[3] || v.items[0]).src },
  })}
</section>`;
}

export function villagePage(ctx) {
  const v = ctx.site.village;
  const body = html`
${pageHead(tOf(ctx)('village.eyebrow'), v.title, v.text)}
<section class="container section section--tight">
  <div class="grid grid--3">${v.items.map((it) => villageCard(ctx, it))}</div>
</section>`;
  return layout(ctx, { title: v.title, path: '/dorfleben', body: body.value });
}

/* ---------- Seiten ---------- */
export function homePage(ctx) {
  const { site, media, articles } = ctx;
  const t = tOf(ctx);
  const href = hrefOf(ctx);
  const latest = articles.slice(0, HOME_LIMIT);
  const hikeImage = (ctx.base?.media || media).gallery.find((g) => /Wander/i.test(g.caption))?.src;
  const body = html`
${heroCarousel(ctx)}

<section class="container facts" aria-label="${t('home.facts')}">
  <dl class="facts-grid">
    ${site.facts.map((f) => html`<div class="fact"><dt>${f.label}</dt><dd>${f.value}</dd></div>`)}
  </dl>
</section>

<section class="container section intro">
  <div class="intro-grid">
    <div>
      <p class="eyebrow">${site.hero.eyebrow}</p>
      <h2>${site.hero.title}</h2>
      <p class="lead">${site.hero.text}</p>
      <p class="intro-text">${site.intro.text}</p>
    </div>
    ${weatherCard(ctx)}
  </div>
</section>

<section class="container section" id="in-der-naehe">
  ${sectionHead(t('home.near'), href('/ausflugsziele'), t('home.nearLink'), t('home.nearText'))}
  ${mapBlock(ctx)}
  <div class="mt">${scrollRow(ctx, media.places.slice(0, HOME_LIMIT).map((p) => placeCard(ctx, p)), { label: t('home.places'), cols: 4, more: { href: href('/ausflugsziele'), label: t('home.nearLink'), count: media.places.length + ctx.mapItems.length, image: hikeImage || media.places[0]?.image } })}</div>
</section>

${villageSection(ctx)}

<section class="container section">
  ${sectionHead(t('home.pano'), href('/panorama'), t('pano.all'), t('home.panoText'))}
  ${panoramaBlock(ctx, media.panoramas, { limit: 4 })}
</section>

<section class="container section">
  ${sectionHead(t('home.gallery'), href('/galerie'), t('home.galleryAll'))}
  ${galleryMosaic(ctx, media.gallery)}
</section>

${media.videos.length ? html`
<section class="container section">
  ${sectionHead(t('home.videos'), href('/videos'), t('home.videosAll'))}
  <div class="grid grid--videos">
    ${media.videos.slice(0, 2).map((v) => videoCard(ctx, v))}
    ${moreCard(ctx, { href: href('/videos'), label: t('home.videosAll'), count: media.videos.length, image: media.videos[2]?.poster || media.videos[0].poster })}
  </div>
</section>` : ''}

${latest.length ? html`
<section class="container section">
  ${sectionHead(t('home.news'), href('/blog'), t('home.newsAll'))}
  ${scrollRow(ctx, latest.map((a) => articleCard(ctx, a)), { label: t('home.newsRow'), more: { href: href('/blog'), label: t('home.newsAll'), count: articles.length, image: (articles[3] || articles[0]).image || media.gallery[0]?.src } })}
</section>` : ''}

<section class="container section">
  <div class="panel cta">
    <div>
      <h2>${t('home.cta')}</h2>
      <p class="muted">${site.arrival[0]?.text || ''}</p>
    </div>
    <a class="btn" href="${href('/info')}">${t('home.ctaButton')} ${icons.arrow}</a>
  </div>
</section>`;

  const loc = site.location;
  return layout(ctx, {
    path: '/',
    body: body.value,
    image: site.hero.slides?.[0] ? unsplash(site.hero.slides[0].src, 1200, 1200 / 630) : undefined,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'TouristDestination',
      name: site.name,
      description: site.description,
      url: ctx.siteUrl + href('/'),
      inLanguage: langInfo(ctx.lang).htmlLang,
      image: ctx.siteUrl + '/images/og-image.jpg',
      address: { '@type': 'PostalAddress', streetAddress: site.contact.street, addressLocality: site.contact.city, addressCountry: site.contact.country },
      ...(loc ? { geo: { '@type': 'GeoCoordinates', latitude: loc.lat, longitude: loc.lon } } : {}),
    },
  });
}

export function placesPage(ctx) {
  const t = tOf(ctx);
  const body = html`
${pageHead(t('places.eyebrow'), t('places.title'), t('places.lead'))}
<section class="container section section--tight">
  ${mapBlock(ctx, { list: true })}
</section>
<section class="container section">
  ${sectionHead(t('places.four'), '', '', t('places.fourText'))}
  <div class="grid grid--2">${ctx.media.places.map((p) => placeCard(ctx, p))}</div>
</section>`;
  return layout(ctx, { title: t('places.title'), path: '/ausflugsziele', body: body.value });
}

export function panoramaPage(ctx) {
  const t = tOf(ctx);
  const body = html`
${pageHead(t('panoPage.eyebrow'), t('panoPage.title'), t('panoPage.lead'))}
<section class="container section section--tight">${panoramaBlock(ctx, ctx.media.panoramas, { selected: ctx.query?.ansicht })}</section>`;
  return layout(ctx, { title: t('panoPage.docTitle'), path: '/panorama', body: body.value });
}

export function galleryPage(ctx) {
  const t = tOf(ctx);
  const body = html`
${pageHead(t('gallery.eyebrow'), t('gallery.title', { name: ctx.site.name }), t('gallery.lead'))}
<section class="container section section--tight">${galleryGrid(ctx, ctx.media.gallery)}</section>`;
  return layout(ctx, { title: t('gallery.eyebrow'), path: '/galerie', body: body.value });
}

export function videosPage(ctx) {
  const [first, ...rest] = ctx.media.videos;
  const t = tOf(ctx);
  const body = html`
${pageHead(t('videos.eyebrow'), t('videos.title', { name: ctx.site.name }), t('videos.lead'))}
<section class="container section section--tight">
  ${first ? videoCard(ctx, first, { large: true }) : html`<p class="muted">${t('videos.empty')}</p>`}
  ${rest.length ? html`<div class="grid grid--2 mt">${rest.map((v) => videoCard(ctx, v))}</div>` : ''}
</section>`;
  return layout(ctx, { title: t('videos.eyebrow'), path: '/videos', body: body.value });
}

export function blogPage(ctx) {
  const { articles } = ctx;
  const t = tOf(ctx);
  const body = html`
${pageHead(t('blog.eyebrow'), t('blog.title'), t('blog.lead', { name: ctx.site.name }))}
<section class="container section section--tight">
  ${articles.length
    ? html`<div class="grid grid--3">${articles.map((a) => articleCard(ctx, a))}</div>`
    : html`<p class="muted">${t('blog.empty')}</p>`}
</section>`;
  return layout(ctx, { title: t('blog.eyebrow'), path: '/blog', body: body.value });
}

export function articlePage(ctx, a) {
  const others = ctx.articles.filter((x) => x.slug !== a.slug).slice(0, 2);
  const t = tOf(ctx);
  const href = hrefOf(ctx);
  const body = html`
<article class="article">
  <header class="container article-head">
    <a class="link-back" href="${href('/blog')}">${icons.prev} ${t('article.back')}</a>
    <p class="meta">${a.category ? html`<span class="tag">${a.category}</span>` : ''}<time datetime="${isoDate(a.date)}">${formatDate(a.date, localeOf(ctx))}</time><span>${t('article.reading', { n: a.readingTime })}</span></p>
    <h1>${a.title}</h1>
    ${a.excerpt ? html`<p class="lead">${a.excerpt}</p>` : ''}
  </header>
  ${a.image ? html`<div class="container article-cover">${picture(ctx.imageVariants, a.image, { alt: '', eager: true, sizes: '(min-width: 1240px) 1200px, 100vw', ratio: 2 })}</div>` : ''}
  <div class="container prose">${raw(a.html)}</div>
</article>
${others.length ? html`
<section class="container section">
  ${sectionHead(t('article.more'), href('/blog'), t('home.newsAll'))}
  <div class="grid grid--2">${others.map((o) => articleCard(ctx, o))}</div>
</section>` : ''}`;
  return layout(ctx, {
    title: a.title,
    description: a.excerpt,
    path: `/blog/${a.slug}`,
    type: 'article',
    image: a.image ? (isRemote(a.image) ? unsplash(a.image, 1200, 1200 / 630) : largest(ctx.imageVariants, a.image)) : undefined,
    body: body.value,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: a.title,
      description: a.excerpt,
      datePublished: a.date.toISOString(),
      inLanguage: langInfo(ctx.lang).htmlLang,
      url: `${ctx.siteUrl}${href(`/blog/${a.slug}`)}`,
      publisher: { '@type': 'Organization', name: ctx.site.contact.organisation },
    },
  });
}

export function infoPage(ctx) {
  const { site } = ctx;
  const c = site.contact;
  const mapQuery = encodeURIComponent(`${c.street}, ${c.city}, ${(ctx.base?.site || site).contact.country}`);
  const t = tOf(ctx);
  const body = html`
${pageHead(t('info.eyebrow'), t('info.title'), t('info.lead'))}
<section class="container section section--tight">
  <div class="grid grid--3">
    ${site.arrival.map((a) => html`<div class="panel"><h2 class="h3">${a.title}</h2><p class="muted">${a.text}</p></div>`)}
  </div>
</section>
<section class="container section">
  <div class="grid grid--2">
    <div class="panel">
      <h2 class="h3">${c.organisation}</h2>
      <ul class="contact-list">
        <li>${icons.pin}<span>${c.street}, ${c.city}<br><a href="https://www.openstreetmap.org/search?query=${mapQuery}" target="_blank" rel="noopener">${t('info.map')}</a></span></li>
        <li>${icons.phone}<a href="tel:${c.phone.replace(/\s/g, '')}">${c.phone}</a></li>
        <li>${icons.mail}<a href="mailto:${c.email}">${c.email}</a></li>
      </ul>
    </div>
    <div class="panel">
      <h2 class="h3">${t('info.hours')}</h2>
      <ul class="contact-list">${c.hours.map((h) => html`<li>${icons.clock}<span>${h}</span></li>`)}</ul>
    </div>
  </div>
</section>`;
  return layout(ctx, { title: t('info.title'), path: '/info', body: body.value });
}

export function photoCredits(ctx) {
  const { site, media } = ctx;
  const all = [
    ...(site.hero.slides || []).map((x) => ({ ...x, label: x.alt })),
    ...(site.village?.items || []).map((x) => ({ ...x, label: x.title })),
    ...media.places.map((x) => ({ src: x.image, credit: x.credit, creditUrl: x.creditUrl, label: x.title })),
    ...media.gallery.map((x) => ({ ...x, label: x.caption || x.alt })),
  ];
  const seen = new Set();
  return all
    .filter((x) => x.credit && x.creditUrl && !seen.has(x.src) && seen.add(x.src))
    .map((x) => ({ label: x.label, credit: x.credit, url: x.creditUrl }));
}

export function impressumPage(ctx) {
  const c = ctx.site.contact;
  const t = tOf(ctx);
  const credits = photoCredits(ctx);
  const body = html`
${pageHead('', t('imp.title'))}
<div class="container prose section--tight">
  <h2>${t('imp.responsible')}</h2>
  <p>${c.organisation}<br>${c.street}<br>${c.city}<br>${c.country}<br><a href="mailto:${c.email}">${c.email}</a></p>
  <h2>${t('imp.privacy')}</h2>
  <p>${t('imp.p1')}</p>
  <p>${t('imp.p2')}</p>
  <p>${t('imp.p3')}</p>
  <p>${t('imp.p4')}</p>
  <p>${t('imp.p5')}</p>
  ${credits.length ? html`<h2>${t('imp.credits')}</h2>
  <p>${t.html('imp.creditsText', { link: html`<a href="https://unsplash.com" target="_blank" rel="noopener">Unsplash</a>` })}</p>
  <ul class="credits">${credits.map((c) => html`<li>${c.label} – <a href="${c.url}" target="_blank" rel="noopener">${c.credit}</a></li>`)}</ul>` : ''}
</div>`;
  return layout(ctx, { title: t('imp.title'), path: '/impressum', body: body.value });
}

export function errorPage(ctx, status) {
  const notFound = status === 404;
  const t = tOf(ctx);
  const href = hrefOf(ctx);
  const body = html`
<section class="container error-page">
  <p class="eyebrow">${t('error.label', { status })}</p>
  <h1>${notFound ? t('error.404') : t('error.500')}</h1>
  <p class="lead">${notFound ? t('error.404Text') : t('error.500Text')}</p>
  <div class="actions"><a class="btn" href="${href('/')}">${t('error.home')}</a><a class="btn btn--ghost" href="${href('/blog')}">${t('nav.news')}</a></div>
</section>`;
  return layout({ ...ctx, status }, { title: notFound ? t('error.404Title') : t('error.500Title'), path: '/' + status, body: body.value });
}

/* ---------- XML ---------- */
const xmlEsc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function sitemapXml(ctx) {
  const paths = ['/', ...NAV.map((n) => n.href), '/dorfleben', '/impressum', ...ctx.articles.map((a) => `/blog/${a.slug}`)];
  // Jede Seite in jeder Sprache, mit Verweisen auf die anderen Sprachfassungen (hreflang)
  const alt = (p) => LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${l.htmlLang}" href="${xmlEsc(ctx.siteUrl + localePath(l.code, p))}"/>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${paths
    .flatMap((p) => LANGS.map((l) => `  <url>\n    <loc>${xmlEsc(ctx.siteUrl + localePath(l.code, p))}</loc>\n${alt(p)}\n  </url>`))
    .join('\n')}\n</urlset>\n`;
}

export function feedXml(ctx) {
  const href = hrefOf(ctx);
  const t = tOf(ctx);
  const items = ctx.articles.slice(0, 20).map((a) => `  <item>
    <title>${xmlEsc(a.title)}</title>
    <link>${xmlEsc(`${ctx.siteUrl}${href(`/blog/${a.slug}`)}`)}</link>
    <guid>${xmlEsc(`${ctx.siteUrl}${href(`/blog/${a.slug}`)}`)}</guid>
    <pubDate>${a.date.toUTCString()}</pubDate>
    <description>${xmlEsc(a.excerpt)}</description>
  </item>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0">\n<channel>\n  <title>${xmlEsc(t('feed.title', { name: ctx.site.name }))}</title>\n  <link>${xmlEsc(ctx.siteUrl + href('/blog'))}</link>\n  <description>${xmlEsc(ctx.site.description)}</description>\n  <language>${langInfo(ctx.lang).htmlLang}</language>\n${items}\n</channel>\n</rss>\n`;
}
