// Lädt alle Inhalte (JSON + Markdown-Artikel) aus dem Ordner /content.
// Änderungen werden automatisch erkannt – neue Artikel erscheinen ohne Neustart.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { Marked } from 'marked';
import { prepareMapData } from './map.js';
import { LANG_CODES, DEFAULT_LANG, localePath } from './i18n.js';

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const marked = new Marked({ gfm: true, breaks: false });
// Sprache des gerade gelesenen Artikels: interne Links (/panorama) bekommen das Sprach-Präfix (/en/panorama)
let parsingLang = DEFAULT_LANG;
// Externe Links in neuem Tab öffnen, Bilder lazy laden
marked.use({
  renderer: {
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens);
      const ext = /^https?:\/\//i.test(href);
      if (!ext) href = localePath(parsingLang, href);
      const t = title ? ` title="${escapeAttr(title)}"` : '';
      return `<a href="${escapeAttr(href)}"${t}${ext ? ' target="_blank" rel="noopener"' : ''}>${text}</a>`;
    },
    image({ href, title, text }) {
      const t = title ? ` title="${escapeAttr(title)}"` : '';
      return `<img src="${escapeAttr(href)}" alt="${escapeAttr(text)}"${t} loading="lazy" decoding="async">`;
    },
    html() {
      return ''; // Kein rohes HTML in Artikeln (Sicherheit)
    },
  },
});

function escapeAttr(s = '') {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Liest einfache Front-Matter (key: value) am Anfang einer Markdown-Datei. */
export function parseFrontMatter(raw) {
  const text = raw.replace(/^﻿/, '').replace(/\r\n/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: text };
  const data = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i < 1) continue;
    const key = line.slice(0, i).trim();
    let value = line.slice(i + 1).trim();
    if (/^(["']).*\1$/.test(value)) value = value.slice(1, -1);
    data[key] = value;
  }
  return { data, body: m[2] };
}

/** Macht aus einem Dateinamen wie "2026-11-01-saisonstart.md" den Slug "saisonstart". */
export function slugFromFile(file) {
  return file
    .replace(/\.md$/i, '')
    .replace(/^\d{4}-\d{2}-\d{2}-/, '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function readingTime(text) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function isValidSlug(slug) {
  return typeof slug === 'string' && slug.length <= 120 && SLUG_RE.test(slug);
}

// Übersetzung eines Artikels: gleicher Dateiname + Sprachkürzel, z. B. 2026-11-01-saisonstart.en.md
const VARIANT_RE = new RegExp(`\\.(${LANG_CODES.filter((c) => c !== DEFAULT_LANG).join('|')})\\.md$`, 'i');
export const isVariantFile = (file) => VARIANT_RE.test(file);
export const variantFile = (file, lang) => file.replace(/\.md$/i, `.${lang}.md`);

function parseArticle(dir, file, lang = DEFAULT_LANG) {
  const raw = readFileSync(join(dir, file), 'utf8');
  const { data, body } = parseFrontMatter(raw);
  parsingLang = lang;
  const dateStr = data.date || (file.match(/^(\d{4}-\d{2}-\d{2})/) || [])[1];
  const date = dateStr ? new Date(`${dateStr}T00:00:00Z`) : new Date(statSync(join(dir, file)).mtime);
  if (Number.isNaN(date.getTime())) throw new Error(`Ungültiges Datum in ${file}`);
  const slug = isValidSlug(data.slug) ? data.slug : slugFromFile(file);
  return {
    slug,
    title: data.title || slug,
    date,
    excerpt: data.excerpt || '',
    image: data.image || '',
    category: data.category || '',
    draft: data.draft === 'true',
    readingTime: readingTime(body),
    html: marked.parse(body),
    file,
  };
}

/* ---------- Übersetzte Inhalte ---------- */
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
/** Legt Übersetzungen über die deutschen Originaldaten: Objekte werden zusammengeführt,
    Listen Eintrag für Eintrag (gleiche Reihenfolge), fehlende Texte bleiben deutsch. */
export function deepMerge(base, over) {
  if (over === undefined || over === null) return base;
  if (Array.isArray(base) && Array.isArray(over)) return base.map((b, i) => deepMerge(b, over[i]));
  if (isObj(base) && isObj(over)) {
    const out = { ...base };
    for (const k of Object.keys(over)) out[k] = deepMerge(base[k], over[k]);
    return out;
  }
  return typeof over === typeof base || base === undefined ? over : base;
}

function localizeMapItems(items, tr = {}) {
  return items.map((m) => {
    const o = tr[m.name];
    if (!isObj(o)) return m;
    const pick = (k) => (typeof o[k] === 'string' && o[k].trim() ? o[k].trim() : m[k]);
    return { ...m, name: pick('name'), description: pick('description'), duration: pick('duration') };
  });
}

export function createContentStore(contentDir) {
  const articlesDir = join(contentDir, 'articles');
  const translationsDir = join(contentDir, 'translations');
  let cache = { key: '', site: null, media: null, articles: [], mapItems: [], langs: {} };

  function fingerprint() {
    const parts = [];
    for (const f of ['site.json', 'media.json']) parts.push(f + statSync(join(contentDir, f)).mtimeMs);
    try { parts.push('karte' + statSync(join(contentDir, 'karte.geojson')).mtimeMs); } catch { parts.push('karte-'); }
    parts.push(statSync(articlesDir).mtimeMs);
    try {
      for (const f of readdirSync(translationsDir)) if (f.endsWith('.json')) parts.push(f + statSync(join(translationsDir, f)).mtimeMs);
    } catch { parts.push('tr-'); }
    for (const f of readdirSync(articlesDir)) if (f.endsWith('.md')) parts.push(f + statSync(join(articlesDir, f)).mtimeMs);
    return parts.join('|');
  }

  function load() {
    const key = fingerprint();
    if (key === cache.key) return cache;
    const site = JSON.parse(readFileSync(join(contentDir, 'site.json'), 'utf8'));
    const media = JSON.parse(readFileSync(join(contentDir, 'media.json'), 'utf8'));
    let mapItems = [];
    try {
      mapItems = prepareMapData(JSON.parse(readFileSync(join(contentDir, 'karte.geojson'), 'utf8')));
    } catch (err) {
      if (err.code !== 'ENOENT') console.error('[content] karte.geojson fehlerhaft:', err.message);
    }
    const files = readdirSync(articlesDir).filter((f) => f.endsWith('.md'));
    const parsed = [];
    for (const f of files.filter((f) => !isVariantFile(f))) {
      try {
        const a = parseArticle(articlesDir, f);
        if (!a.draft && isValidSlug(a.slug)) parsed.push(a);
      } catch (err) {
        console.error(`[content] Artikel übersprungen (${f}):`, err.message);
      }
    }
    parsed.sort((a, b) => b.date - a.date);
    // Bei gleichem Slug gewinnt der neueste Artikel
    const seen = new Set();
    const articles = parsed.filter((a) => !seen.has(a.slug) && seen.add(a.slug));
    cache = { key, site, media, articles, mapItems, files: new Set(files), langs: {} };
    return cache;
  }

  /** Inhalte in einer Sprache (Deutsch = Original). Fehlende Übersetzungen fallen auf Deutsch zurück. */
  function localized(lang) {
    const c = load();
    if (lang === DEFAULT_LANG || !LANG_CODES.includes(lang)) return c;
    if (c.langs[lang]) return c.langs[lang];
    let tr = {};
    try {
      tr = JSON.parse(readFileSync(join(translationsDir, `${lang}.json`), 'utf8'));
    } catch (err) {
      if (err.code !== 'ENOENT') console.error(`[content] translations/${lang}.json fehlerhaft:`, err.message);
    }
    const articles = c.articles.map((a) => {
      const vf = variantFile(a.file, lang);
      if (!c.files.has(vf)) return a;
      try {
        const v = parseArticle(articlesDir, vf, lang);
        // Datum, Bild und Adresse (Slug) bleiben in allen Sprachen gleich
        return { ...v, slug: a.slug, date: a.date, image: v.image || a.image, category: v.category || a.category, draft: false, translated: true };
      } catch (err) {
        console.error(`[content] Übersetzung übersprungen (${vf}):`, err.message);
        return a;
      }
    });
    const out = {
      key: c.key,
      site: deepMerge(c.site, tr.site),
      media: deepMerge(c.media, tr.media),
      mapItems: localizeMapItems(c.mapItems, tr.map),
      articles,
    };
    c.langs[lang] = out;
    return out;
  }

  return {
    get site() { return load().site; },
    get media() { return load().media; },
    get articles() { return load().articles; },
    get mapItems() { return load().mapItems; },
    localized,
    article(slug, lang = DEFAULT_LANG) {
      if (!isValidSlug(slug)) return null;
      return localized(lang).articles.find((a) => a.slug === slug) || null;
    },
  };
}
