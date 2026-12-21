import { createFileRoute } from "@tanstack/react-router";
import { LabApp } from "@/components/lab/LabApp";
import { LAB_META, LAST_STEP } from "@/lib/lab-content";
import { DEFAULT_LANG, parseLang, translate, type Lang } from "@/lib/lab-i18n";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { step?: number | undefined; lang?: Lang | undefined } => {
    const rawStep = search["step"];
    const step = typeof rawStep === "number" || typeof rawStep === "string" ? Number(rawStep) : NaN;
    const lang = parseLang(search["lang"]);
    return {
      step: Number.isInteger(step) && step >= 1 && step <= LAST_STEP ? step : undefined,
      lang: lang === DEFAULT_LANG ? undefined : lang,
    };
  },
  head: ({ match }) => {
    const lang = match.search.lang ?? DEFAULT_LANG;
    const title = translate(lang, LAB_META.title);
    const description = translate(lang, LAB_META.description);
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: Index,
});

function Index() {
  const { step, lang = DEFAULT_LANG } = Route.useSearch();
  const navigate = Route.useNavigate();
  // Экран и язык живут в адресе страницы; русский — по умолчанию и в адрес не пишется.
  const go = (nextStep: number, nextLang: Lang) =>
    void navigate({
      to: ".",
      search: {
        ...(nextStep >= 1 && nextStep <= LAST_STEP ? { step: nextStep } : {}),
        ...(nextLang !== DEFAULT_LANG ? { lang: nextLang } : {}),
      },
      resetScroll: nextLang === lang,
    });
  return <LabApp step={step ?? 0} onStep={(n) => go(n, lang)} lang={lang} onLang={(l) => go(step ?? 0, l)} />;
}
