import { CheckCircle2, Printer, RotateCcw, Stethoscope, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useLab } from "@/hooks/use-lab";
import { S7_CASE, S7_QUESTIONS, S8_PROMPTS, S8_QUIZ, STEPS, WORK } from "@/lib/lab-content";
import {
  SCORED_SCREENS,
  SCREEN_MAX,
  TOTAL_MAX,
  conclusionScore,
  countSentences,
  formatPoints,
  isScreenComplete,
  quizScore,
  screenScore,
  totalScore,
} from "@/lib/lab-scoring";
import { Choice, NoteBox, Panel, PointsBadge, ScreenTitle } from "./ui";

/* ---------- Экран 7 ---------- */

export function Screen7() {
  return (
    <div className="space-y-6">
      <ScreenTitle n={7} title="Клинический блок" points={10}>
        Примените знания о регуляции цикла к клинической ситуации.
      </ScreenTitle>
      <div className="flex gap-3 rounded-xl border bg-secondary/60 p-4 sm:p-6">
        <Stethoscope className="mt-1 size-6 shrink-0 text-teal" aria-hidden />
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-teal">Клиническая ситуация</p>
          <p className="mt-1 font-serif text-lg leading-relaxed">{S7_CASE}</p>
        </div>
      </div>
      {S7_QUESTIONS.map((q) => (
        <Panel key={q.id}>
          <Choice q={q} />
        </Panel>
      ))}
    </div>
  );
}

/* ---------- Экран 8 ---------- */

export function Screen8() {
  const { state, answerQuiz, setConclusion } = useLab();
  const sentences = countSentences(state.conclusion);

  return (
    <div className="space-y-6">
      <ScreenTitle n={8} title="Итоговый тест и вывод" points={10}>
        Контрольный тест: на каждый вопрос даётся одна попытка. Затем сформулируйте вывод по работе.
      </ScreenTitle>

      <Panel>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <h2 className="text-xl font-bold">Контрольный тест</h2>
          <span className="shrink-0 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
            {quizScore(state)} из {S8_QUIZ.length}
          </span>
        </div>
        <ol className="mt-4 space-y-8">
          {S8_QUIZ.map((q, n) => {
            const chosen = state.quiz[q.id];
            const answered = chosen !== undefined;
            return (
              <li key={q.id}>
                <h3 className="text-base font-semibold">
                  {n + 1}. {q.question}
                </h3>
                <div className="mt-3 grid gap-2">
                  {q.options.map((o, i) => (
                    <button
                      key={o}
                      type="button"
                      disabled={answered}
                      onClick={() => answerQuiz(q.id, i)}
                      className={cn(
                        "flex items-start gap-2 rounded-lg border bg-background px-4 py-3 text-left text-sm transition-colors",
                        !answered && "cursor-pointer hover:border-primary/50 hover:bg-accent/50",
                        answered && i === q.correct && "border-success/50 bg-success-soft font-medium",
                        answered && i === chosen && i !== q.correct && "border-warning-border bg-warning-soft",
                        answered && i !== q.correct && i !== chosen && "opacity-60",
                      )}
                    >
                      {answered && i === q.correct && <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />}
                      {answered && i === chosen && i !== q.correct && <XCircle className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />}
                      {o}
                    </button>
                  ))}
                </div>
                {answered && (
                  <NoteBox
                    className="mt-3"
                    note={{
                      tone: chosen === q.correct ? "ok" : "warn",
                      title: chosen === q.correct ? "Верно" : "Неверно",
                      text: q.explanation,
                    }}
                  />
                )}
              </li>
            );
          })}
        </ol>
      </Panel>

      <Panel>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <h2 className="text-xl font-bold">Конструктор вывода</h2>
          <PointsBadge points={2} />
        </div>
        <p className="mt-1 text-sm text-muted-foreground">Напишите вывод из 5–7 предложений, опираясь на наводящие вопросы.</p>
        <ul className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
          {S8_PROMPTS.map((p) => (
            <li key={p} className="flex gap-2">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
              {p}
            </li>
          ))}
        </ul>
        <label htmlFor="conclusion" className="mt-4 block text-sm font-medium">
          Ваш вывод
        </label>
        <Textarea
          id="conclusion"
          rows={8}
          className="mt-1 bg-background text-base"
          placeholder="Клеточный цикл регулируется…"
          value={state.conclusion}
          onChange={(e) => setConclusion(e.target.value)}
        />
        <p className={cn("mt-2 text-sm", sentences >= 5 ? "font-medium text-success" : "text-muted-foreground")}>
          Предложений: {sentences}. {sentences >= 5 ? "Объём достаточный." : "Нужно не менее 5 предложений."} Баллы за вывод:{" "}
          {formatPoints(conclusionScore(state.conclusion))} из 2.
        </p>
      </Panel>
    </div>
  );
}

/* ---------- Отчёт ---------- */

export function Report({ onRestart }: { onRestart: () => void }) {
  const { state, reset } = useLab();
  const total = totalScore(state);
  const title = (n: number) => STEPS.find((s) => s.n === n)?.title ?? "";

  return (
    <div className="space-y-6">
      <Panel className="print:border-0 print:p-0 print:shadow-none">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{WORK.university}</p>
          <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-teal">Отчёт о выполнении виртуальной лабораторной работы</p>
          <h1 className="mt-2 text-2xl font-bold sm:text-4xl">{WORK.title}</h1>
          <p className="mx-auto mt-6 inline-flex items-baseline gap-2 rounded-xl bg-accent px-6 py-3">
            <span className="font-serif text-4xl font-bold text-primary sm:text-5xl" data-testid="total-score">
              {formatPoints(total)}
            </span>
            <span className="text-muted-foreground">из {TOTAL_MAX} баллов</span>
          </p>
        </div>

        <h2 className="mt-8 text-lg font-bold">Сводная ведомость баллов</h2>
        <table className="mt-3 w-full text-sm">
          <thead>
            <tr className="border-b text-left">
              <th className="py-2 pr-2 font-semibold">Критерий</th>
              <th className="py-2 text-right font-semibold">Баллы</th>
              <th className="py-2 pl-2 text-right font-semibold">Максимум</th>
            </tr>
          </thead>
          <tbody>
            {SCORED_SCREENS.map((n, i) => (
              <tr key={n} className="border-b">
                <td className="py-2 pr-2">
                  {i + 1}. {title(n)}
                </td>
                <td className="py-2 text-right font-medium tabular-nums">{formatPoints(screenScore(state, n))}</td>
                <td className="py-2 pl-2 text-right tabular-nums text-muted-foreground">{SCREEN_MAX[n]}</td>
              </tr>
            ))}
            <tr className="font-bold">
              <td className="py-2 pr-2">Итого</td>
              <td className="py-2 text-right tabular-nums">{formatPoints(total)}</td>
              <td className="py-2 pl-2 text-right tabular-nums">{TOTAL_MAX}</td>
            </tr>
          </tbody>
        </table>
        <p className="mt-2 text-sm text-muted-foreground">
          Сценарий повреждения ДНК (без оценки): {isScreenComplete(state, 4) ? "выполнен" : "не завершён"}.
        </p>

        <h2 className="mt-8 text-lg font-bold">Вывод</h2>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">
          {state.conclusion.trim() || "Вывод не написан."}
        </p>

        <dl className="mt-8 grid gap-6 border-t pt-6 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Авторы работы</dt>
            <dd className="mt-1 font-serif text-base font-bold">{WORK.authors.join(", ")}</dd>
            <dd className="text-muted-foreground">
              гр. {WORK.group}, {WORK.universityShort}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Научные руководители</dt>
            <dd className="mt-1 font-serif text-base font-bold">{WORK.supervisors.map((s) => s.short).join(", ")}</dd>
            <dd className="text-muted-foreground">{WORK.department}</dd>
          </div>
        </dl>
      </Panel>

      <div className="flex flex-col gap-3 print:hidden sm:flex-row">
        <Button size="lg" onClick={() => window.print()}>
          <Printer aria-hidden />
          Печать / сохранить отчёт
        </Button>
        <Button
          size="lg"
          variant="outline"
          onClick={() => {
            if (window.confirm("Начать работу заново? Все ответы и баллы будут сброшены.")) {
              reset();
              onRestart();
            }
          }}
        >
          <RotateCcw aria-hidden />
          Начать заново
        </Button>
      </div>
    </div>
  );
}
