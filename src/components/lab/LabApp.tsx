import { useEffect, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { LabProvider, useLab } from "@/hooks/use-lab";
import { LangProvider, useLang } from "@/hooks/use-lang";
import type { Lang } from "@/lib/lab-i18n";
import { HINT_LEVELS, LAST_STEP, S3_STEPS, S4_SEQUENCE, STEPS, WORK, getHints } from "@/lib/lab-content";
import { TOTAL_MAX, doneCount, isScreenComplete, totalScore } from "@/lib/lab-scoring";
import { Cover, Screen1, Screen2, Screen3 } from "./screens-a";
import { Screen4, Screen5, Screen6 } from "./screens-b";
import { Report, Screen7, Screen8 } from "./screens-c";
import { LangSwitch } from "./ui";

type Props = { step: number; onStep: (n: number) => void; lang: Lang; onLang: (lang: Lang) => void };

export function LabApp(props: Props) {
  return (
    <LangProvider lang={props.lang} onLang={props.onLang}>
      <LabProvider>
        <Shell step={props.step} onStep={props.onStep} />
      </LabProvider>
    </LangProvider>
  );
}

function HintLevels({ hints }: { hints: [string, string, string] }) {
  const { tr } = useLang();
  const [open, setOpen] = useState(0);
  return (
    <ol className="mt-4 space-y-3">
      {HINT_LEVELS.map((level, i) => (
        <li key={level} className="rounded-lg border bg-card p-3">
          <p className="text-sm font-semibold">{tr(level)}</p>
          {i < open ? (
            <p className="mt-1 text-sm text-foreground/80 animate-in fade-in duration-300">{hints[i]}</p>
          ) : (
            <Button size="sm" variant="outline" className="mt-2" disabled={i > open} onClick={() => setOpen(i + 1)}>
              {tr("Показать подсказку")}
            </Button>
          )}
        </li>
      ))}
    </ol>
  );
}

function Shell({ step, onStep }: Pick<Props, "step" | "onStep">) {
  const { state } = useLab();
  const { tr, pts } = useLang();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);

  if (step === 0) return <Cover onStart={() => onStep(1)} />;

  const sub = step === 3 ? doneCount(state, "s3-", S3_STEPS.length) : step === 4 ? doneCount(state, "s4-", S4_SEQUENCE.length) : 0;
  const hints = getHints(step, sub, tr);
  const current = STEPS.find((s) => s.n === step);
  const percent = Math.round((step / LAST_STEP) * 100);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur-sm print:hidden">
        <div className="mx-auto max-w-6xl px-4 pt-3">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <div className="min-w-0">
              <p className="truncate font-serif text-base font-bold sm:text-lg">{tr(WORK.title)}</p>
              <p className="truncate text-xs text-muted-foreground">
                {tr("Этап {a} из {b}", { a: step, b: LAST_STEP })}
                {current ? ` · ${tr(current.short)}` : ""}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <LangSwitch />
              <p className="rounded-full bg-accent px-3 py-1.5 text-sm font-semibold text-accent-foreground" aria-label={tr("Счётчик баллов")}>
                <span className="hidden sm:inline">{tr("Баллы:")} </span>
                <span data-testid="score">{pts(totalScore(state))}</span> / {TOTAL_MAX}
              </p>
              {hints && (
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline" size="sm" className="h-9">
                      <Lightbulb aria-hidden />
                      <span className="hidden sm:inline">{tr("Подсказки")}</span>
                      <span className="sr-only sm:hidden">{tr("Подсказки")}</span>
                    </Button>
                  </SheetTrigger>
                  <SheetContent className="overflow-y-auto">
                    <SheetHeader>
                      <SheetTitle className="font-serif text-xl">{tr("Подсказки")}</SheetTitle>
                      <SheetDescription>{tr("Три уровня — от общего к конкретному. Открывайте по одному. Баллы за подсказки не снимаются.")}</SheetDescription>
                    </SheetHeader>
                    <HintLevels key={`${step}-${sub}`} hints={hints} />
                  </SheetContent>
                </Sheet>
              )}
            </div>
          </div>

          <div
            className="mt-3 h-1.5 overflow-hidden rounded-full bg-border"
            role="progressbar"
            aria-label={tr("Прогресс прохождения")}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
          >
            <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${percent}%` }} />
          </div>

          <nav aria-label={tr("Этапы работы")} className="-mx-4 flex gap-1.5 overflow-x-auto px-4 py-2">
            {STEPS.filter((s) => s.n > 0).map((s) => {
              const complete = s.n < LAST_STEP && isScreenComplete(state, s.n);
              return (
                <button
                  key={s.n}
                  type="button"
                  onClick={() => onStep(s.n)}
                  aria-current={s.n === step ? "step" : undefined}
                  className={cn(
                    "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors hover:border-primary/50",
                    s.n === step ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground",
                  )}
                >
                  {complete ? <Check className="size-3.5" aria-hidden /> : <span className="tabular-nums">{s.n}</span>}
                  {tr(s.short)}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
        <div key={step} className="animate-in fade-in slide-in-from-bottom-2 duration-300">
          {step === 1 && <Screen1 />}
          {step === 2 && <Screen2 />}
          {step === 3 && <Screen3 />}
          {step === 4 && <Screen4 />}
          {step === 5 && <Screen5 />}
          {step === 6 && <Screen6 />}
          {step === 7 && <Screen7 />}
          {step === 8 && <Screen8 />}
          {step === 9 && <Report onRestart={() => onStep(0)} />}
        </div>

        <div className="mt-8 flex items-center justify-between gap-3 border-t pt-6 print:hidden">
          <Button variant="outline" onClick={() => onStep(step - 1)}>
            <ChevronLeft aria-hidden />
            {tr("Назад")}
          </Button>
          {step < LAST_STEP && (
            <Button onClick={() => onStep(step + 1)}>
              {step === LAST_STEP - 1 ? tr("К отчёту") : tr("Далее")}
              <ChevronRight aria-hidden />
            </Button>
          )}
        </div>
      </main>
    </div>
  );
}
