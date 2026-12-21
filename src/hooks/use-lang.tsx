import { createContext, useContext, useMemo, type ReactNode } from "react";
import { DEFAULT_LANG, translate, type Lang, type Translator } from "@/lib/lab-i18n";
import { formatPoints } from "@/lib/lab-scoring";

type LangContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Перевод русской строки на выбранный язык. */
  tr: Translator;
  /** Баллы в записи выбранного языка. */
  pts: (n: number) => string;
};

function build(lang: Lang, setLang: (lang: Lang) => void): LangContextValue {
  return {
    lang,
    setLang,
    tr: (text, vars) => translate(lang, text, vars),
    pts: (n) => (lang === "en" ? formatPoints(n).replace(",", ".") : formatPoints(n)),
  };
}

const LangContext = createContext<LangContextValue>(build(DEFAULT_LANG, () => {}));

export function LangProvider({ lang, onLang, children }: { lang: Lang; onLang: (lang: Lang) => void; children: ReactNode }) {
  const value = useMemo(() => build(lang, onLang), [lang, onLang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangContextValue {
  return useContext(LangContext);
}
