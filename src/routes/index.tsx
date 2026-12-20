import { createFileRoute } from "@tanstack/react-router";
import { LabApp } from "@/components/lab/LabApp";
import { LAST_STEP } from "@/lib/lab-content";
import { DEFAULT_LANG, isLang, type Lang } from "@/lib/lab-i18n";

const TITLE = "Регуляция митотического клеточного цикла — виртуальная лаборатория";
const DESCRIPTION =
  "Интерактивная виртуальная лаборатория для студентов-медиков: фазы цикла, циклины и CDK, контрольные точки, p53 и связь с опухолями.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { step?: number; lang?: Lang } => {
    const n = Number(search["step"]);
    const lang = search["lang"];
    return {
      ...(Number.isInteger(n) && n >= 1 && n <= LAST_STEP ? { step: n } : {}),
      ...(isLang(lang) && lang !== DEFAULT_LANG ? { lang } : {}),
    };
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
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
