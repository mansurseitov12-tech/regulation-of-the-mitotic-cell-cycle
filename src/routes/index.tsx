import { createFileRoute } from "@tanstack/react-router";
import { LabApp } from "@/components/lab/LabApp";
import { LAST_STEP } from "@/lib/lab-content";

const TITLE = "Регуляция митотического клеточного цикла — виртуальная лаборатория";
const DESCRIPTION =
  "Интерактивная виртуальная лаборатория для студентов-медиков: фазы цикла, циклины и CDK, контрольные точки, p53 и связь с опухолями.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { step?: number } => {
    const n = Number(search["step"]);
    return Number.isInteger(n) && n >= 1 && n <= LAST_STEP ? { step: n } : {};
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
  const { step } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <LabApp
      step={step ?? 0}
      onStep={(n) => void navigate({ to: ".", search: n >= 1 && n <= LAST_STEP ? { step: n } : {} })}
    />
  );
}
