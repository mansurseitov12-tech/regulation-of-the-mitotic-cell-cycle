// Языки лаборатории. Русский текст служит ключом: перевод ищется в lab-translations.ts.
import { TRANSLATIONS } from "./lab-translations";

export type Lang = "kk" | "ru" | "en";
export type Vars = Record<string, string | number>;
export type Translator = (text: string, vars?: Vars) => string;

export const DEFAULT_LANG = "ru" satisfies Lang;
export const LANGS = [
  { id: "kk", label: "KZ", name: "Қазақша" },
  { id: "ru", label: "RU", name: "Русский" },
  { id: "en", label: "EN", name: "English" },
] satisfies { id: Lang; label: string; name: string }[];

export function parseLang(value: unknown): Lang {
  if (value === "kz") return "kk";
  return LANGS.find(({ id }) => id === value)?.id ?? DEFAULT_LANG;
}

/** Перевод русской строки; `{имя}` в тексте заменяется значением из vars. */
export function translate(lang: Lang, text: string, vars?: Vars): string {
  let out = text;
  if (lang !== DEFAULT_LANG) {
    const row = Object.hasOwn(TRANSLATIONS, text) ? TRANSLATIONS[text] : undefined;
    if (row) {
      out = row[lang];
    } else if (/\p{Script=Cyrillic}/u.test(text)) {
      throw new Error(`Missing ${lang} lab translation: ${text}`);
    }
  }
  if (vars) {
    for (const [key, value] of Object.entries(vars)) {
      out = out.split(`{${key}}`).join(String(value));
    }
  }
  return out;
}
