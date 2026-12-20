// Языки лаборатории. Русский текст служит ключом: перевод ищется в lab-translations.ts.
import { TRANSLATIONS } from "./lab-translations";

export type Lang = "kk" | "ru" | "en";
export type Vars = Record<string, string | number>;

export const DEFAULT_LANG: Lang = "ru";
export const LANGS: { id: Lang; label: string; name: string }[] = [
  { id: "kk", label: "KZ", name: "Қазақша" },
  { id: "ru", label: "RU", name: "Русский" },
  { id: "en", label: "ENG", name: "English" },
];

export function isLang(value: unknown): value is Lang {
  return value === "kk" || value === "ru" || value === "en";
}

/** Перевод русской строки; `{имя}` в тексте заменяется значением из vars. */
export function translate(lang: Lang, text: string, vars?: Vars): string {
  const row = lang === "ru" ? undefined : TRANSLATIONS[text];
  let out = row ? row[lang === "kk" ? 0 : 1] : text;
  if (vars) {
    for (const [key, value] of Object.entries(vars)) out = out.split(`{${key}}`).join(String(value));
  }
  return out;
}
