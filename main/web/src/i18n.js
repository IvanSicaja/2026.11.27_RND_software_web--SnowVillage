// Mehrsprachigkeit: Sprachen, Oberflächentexte (main/web/locales/<code>.json) und Hilfsfunktionen.
// Deutsch ist die Standardsprache (Adressen ohne Präfix, z. B. /galerie),
// alle anderen Sprachen haben ein Präfix (z. B. /en/galerie, /zh/galerie).
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { html } from './html.js';

const LOCALE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'locales');

/** Reihenfolge = Reihenfolge in der Sprachauswahl. */
export const LANGS = [
  { code: 'bs', name: 'Bosanski', locale: 'bs-BA', htmlLang: 'bs', og: 'bs_BA', dec: ',', fallback: ['hr-HR', 'sr-Latn'] }, // Browser ohne bosnische Datumsdaten: kroatische/serbische (lateinisch) Monats- und Tagesnamen sind gleich
  { code: 'de', name: 'Deutsch', locale: 'de-CH', htmlLang: 'de', og: 'de_CH', dec: ',' },
  { code: 'en', name: 'English', locale: 'en-GB', htmlLang: 'en', og: 'en_GB', dec: '.' },
  { code: 'zh', name: '中文', locale: 'zh-CN', htmlLang: 'zh-CN', og: 'zh_CN', dec: '.' },
  { code: 'ru', name: 'Русский', locale: 'ru-RU', htmlLang: 'ru', og: 'ru_RU', dec: ',' },
  { code: 'es', name: 'Español', locale: 'es-ES', htmlLang: 'es', og: 'es_ES', dec: ',' },
  { code: 'fr', name: 'Français', locale: 'fr-FR', htmlLang: 'fr', og: 'fr_FR', dec: ',' },
  { code: 'it', name: 'Italiano', locale: 'it-IT', htmlLang: 'it', og: 'it_IT', dec: ',' },
];
export const DEFAULT_LANG = 'de';
export const LANG_CODES = LANGS.map((l) => l.code);
export const langInfo = (code) => LANGS.find((l) => l.code === code) || LANGS.find((l) => l.code === DEFAULT_LANG);
export const isLang = (code) => LANG_CODES.includes(code);

/** Präfix aus einem Pfad lösen: "/en/galerie" → { lang: "en", path: "/galerie" }. */
const PREFIX_RE = new RegExp(`^/(${LANG_CODES.filter((c) => c !== DEFAULT_LANG).join('|')})(?=/|$)`);
export function splitLangPath(url) {
  const m = url.match(PREFIX_RE);
  if (!m) return { lang: DEFAULT_LANG, path: url };
  const rest = url.slice(m[0].length);
  return { lang: m[1], path: rest.startsWith('/') ? rest : `/${rest}` };
}

/** Pfad in einer Sprache: ("en", "/galerie") → "/en/galerie", ("en", "/") → "/en". */
export function localePath(lang, path = '/') {
  if (!isLang(lang) || lang === DEFAULT_LANG) return path;
  if (!path.startsWith('/') || path.startsWith('//')) return path; // externe / relative Links unverändert
  return path === '/' ? `/${lang}` : `/${lang}${path}`;
}

/* ---------- Oberflächentexte ---------- */
let dictionaries = null;
export function loadDictionaries() {
  if (dictionaries) return dictionaries;
  dictionaries = Object.fromEntries(LANG_CODES.map((c) => [c, JSON.parse(readFileSync(join(LOCALE_DIR, `${c}.json`), 'utf8'))]));
  return dictionaries;
}

const fill = (str, vars) => String(str).replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? String(vars[k]) : m));

/** Übersetzer für eine Sprache. Fehlende Texte fallen auf Deutsch zurück. */
export function createTranslator(lang) {
  const d = loadDictionaries();
  const own = d[lang] || {};
  const base = d[DEFAULT_LANG];
  const get = (key) => own[key] ?? base[key] ?? key;
  const t = (key, vars = {}) => fill(get(key), vars);
  /** Wie t(), aber Platzhalter dürfen HTML-Bausteine sein (z. B. Links); alles andere wird escaped. */
  t.html = (key, vars = {}) => {
    const parts = String(get(key)).split(/(\{\w+\})/);
    return html`${parts.map((p) => {
      const m = p.match(/^\{(\w+)\}$/);
      return m && vars[m[1]] != null ? vars[m[1]] : p;
    })}`;
  };
  t.has = (key) => own[key] != null || base[key] != null;
  return t;
}

/** Texte, die das Browser-Script braucht (Schlüssel beginnen mit "js." bzw. Wettercodes "wx."). */
export function clientStrings(lang) {
  const t = createTranslator(lang);
  const keys = Object.keys(loadDictionaries()[DEFAULT_LANG]).filter((k) => k.startsWith('js.') || k.startsWith('wx.') || k.startsWith('tile.'));
  return Object.fromEntries(keys.map((k) => [k, t(k)]));
}

/** Zahl mit dem Dezimalzeichen der Sprache (3.5 → "3,5" bzw. "3.5"). */
export const formatNumber = (lang, n) => String(n).replace('.', langInfo(lang).dec);
