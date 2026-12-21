import { useState } from "react";
import { Check, CheckCircle2, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLab } from "@/hooks/use-lab";
import { useLang } from "@/hooks/use-lang";
import {
  PHASES,
  PHASE_INFO,
  S1_CARDS,
  S2_COMPLEXES,
  S2_FN_ORDER,
  S2_QUESTIONS,
  S3_ACTIVE_COMPLEX,
  S3_CONDITIONS,
  S3_STEPS,
  WORK,
  type CellStage,
  type CyclinId,
  type PhaseId,
} from "@/lib/lab-content";
import { doneCount } from "@/lib/lab-scoring";
import { CellSvg, CycleWheel, CyclinChart, PHASE_COLOR } from "./diagrams";
import { Choice, LangSwitch, NoteBox, Panel, PointsBadge, ScreenTitle, useLocalizedNote } from "./ui";

/* ---------- Экран 0 ---------- */

export function Cover({ onStart }: { onStart: () => void }) {
  const { tr } = useLang();
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 py-8 sm:py-12">
      <LangSwitch />
      <article className="w-full max-w-3xl rounded-xl border bg-card px-5 py-8 text-center shadow-paper sm:px-14 sm:py-12">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground sm:text-sm">{tr(WORK.university)}</p>
        <p className="mt-1 text-sm text-muted-foreground">{tr(WORK.department)}</p>

        <CycleWheel className="mx-auto mt-6 max-w-[11rem]" />

        <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-teal">{tr("Научная работа · виртуальная лаборатория")}</p>
        <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-5xl">{tr(WORK.title)}</h1>

        <dl className="mx-auto mt-8 grid max-w-2xl gap-6 border-y py-6 text-left sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{tr("Авторы")}</dt>
            <dd className="mt-2 font-serif text-lg font-bold">{WORK.authors.map((a) => tr(a)).join(", ")}</dd>
            <dd className="mt-1 text-sm text-muted-foreground">
              {tr("Студенты 1 курса, группа {g}, {u}", { g: tr(WORK.group), u: tr(WORK.university) })}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{tr("Научные руководители")}</dt>
            {WORK.supervisors.map((s) => (
              <dd key={s.name} className="mt-2">
                <span className="font-serif text-lg font-bold">{tr(s.name)}</span>
                <span className="block text-sm text-muted-foreground">{tr(s.role)}</span>
              </dd>
            ))}
          </div>
        </dl>

        <Button size="lg" className="mt-8 h-12 w-full text-base sm:w-auto" onClick={onStart}>
          <FlaskConical aria-hidden />
          {tr("Начать виртуальную лабораторию")}
        </Button>
      </article>
    </main>
  );
}

/* ---------- Экран 1 ---------- */

const PHASE_STAGE: Record<PhaseId, CellStage> = { G1: "g1", S: "s", G2: "g2", M: "ana" };

export function Screen1() {
  const { tr } = useLang();
  const { state, attempt } = useLab();
  const [phase, setPhase] = useState<PhaseId>("G1");
  const [picked, setPicked] = useState<number | null>(null);
  const [note, setNote] = useLocalizedNote();
  const info = PHASE_INFO[phase];
  const placed = (i: number) => state.items[`s1-${i}`]?.done ?? false;
  const left = S1_CARDS.filter((_, i) => !placed(i)).length;

  const place = (target: PhaseId) => {
    if (picked === null) {
      setNote((tr) => ({ tone: "info", title: tr("Сначала выберите карточку"), text: tr("Нажмите на карточку с процессом, а затем на фазу, к которой он относится.") }));
      return;
    }
    const card = S1_CARDS[picked];
    if (!card) return;
    const ok = card.phase === target;
    attempt(`s1-${picked}`, ok);
    if (ok) {
      setNote((tr) => ({ tone: "ok", title: tr("Верно: фаза {p}", { p: target }), text: tr(card.why) }));
      setPicked(null);
    } else {
      setNote((tr) => ({ tone: "warn", title: tr("Это не фаза {p}", { p: target }), text: `${tr(card.why)} ${tr("Попробуйте другую фазу.")}` }));
    }
  };

  return (
    <div className="space-y-6">
      <ScreenTitle n={1} title={tr("Строение клеточного цикла")} points={10}>
        {tr("Нажмите на фазу на схеме, чтобы узнать, что в ней происходит. Затем распределите процессы по фазам.")}
      </ScreenTitle>

      <Panel className="grid gap-6 md:grid-cols-2">
        <div className="flex flex-col items-center gap-3">
          <CycleWheel active={phase} onSelect={setPhase} />
          <div className="flex flex-wrap justify-center gap-2">
            {PHASES.map((p) => (
              <Button key={p.id} size="sm" variant={phase === p.id ? "default" : "outline"} onClick={() => setPhase(p.id)}>
                {p.id}
              </Button>
            ))}
          </div>
        </div>
        <div key={phase} className="animate-in fade-in duration-300">
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: PHASE_COLOR[phase] }}>
            {tr("Фаза {p}", { p: info.id })} · {tr(info.name)}
          </p>
          <h2 className="mt-1 text-xl font-bold">{tr(info.summary)}</h2>
          <ul className="mt-3 space-y-2 text-sm text-foreground/80">
            {info.details.map((d) => (
              <li key={d} className="flex gap-2">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
                {tr(d)}
              </li>
            ))}
          </ul>
          <CellSvg stage={PHASE_STAGE[phase]} className="mx-auto mt-4 max-w-[16rem]" />
        </div>
      </Panel>

      <Panel>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <h2 className="text-xl font-bold">{tr("Задание: распределите процессы по фазам")}</h2>
          <PointsBadge points={10} />
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {tr("Выберите карточку, затем нажмите на нужную фазу. Осталось карточек: {n}.", { n: left })}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {S1_CARDS.map((c, i) =>
            placed(i) ? null : (
              <button
                key={c.text}
                type="button"
                aria-pressed={picked === i}
                onClick={() => setPicked(picked === i ? null : i)}
                className={cn(
                  "cursor-pointer rounded-lg border bg-background px-3 py-2 text-left text-sm transition-colors hover:border-primary/50",
                  picked === i && "border-primary bg-accent ring-2 ring-ring/40",
                )}
              >
                {tr(c.text)}
              </button>
            ),
          )}
          {left === 0 && (
            <p className="flex items-center gap-2 text-sm font-medium text-success">
              <CheckCircle2 className="size-5" aria-hidden /> {tr("Все процессы распределены.")}
            </p>
          )}
        </div>

        <NoteBox note={note} className="mt-4" />

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PHASES.map((p) => (
            <div key={p.id} className="flex flex-col rounded-lg border bg-muted/40">
              <button
                type="button"
                onClick={() => place(p.id)}
                aria-label={tr("Поместить в фазу {p}", { p: p.id })}
                className="cursor-pointer rounded-t-lg px-3 py-2 text-left font-serif text-lg font-bold text-primary-foreground transition-opacity hover:opacity-90"
                style={{ backgroundColor: PHASE_COLOR[p.id] }}
              >
                {p.id}
                <span className="block font-sans text-xs font-normal opacity-90">{tr("нажмите, чтобы поместить сюда")}</span>
              </button>
              <ul className="min-h-16 space-y-1.5 p-2 text-sm">
                {S1_CARDS.map((c, i) =>
                  c.phase === p.id && placed(i) ? (
                    <li key={c.text} className="flex gap-1.5 rounded-md bg-card px-2 py-1.5">
                      <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                      {tr(c.text)}
                    </li>
                  ) : null,
                )}
              </ul>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

/* ---------- Экран 2 ---------- */

export function Screen2() {
  const { tr } = useLang();
  const { state, attempt } = useLab();
  const [picked, setPicked] = useState<CyclinId | null>(null);
  const [note, setNote] = useLocalizedNote();
  const matched = (id: CyclinId) => state.items[`s2-m-${id}`]?.done ?? false;
  const byId = (id: CyclinId) => S2_COMPLEXES.find((c) => c.id === id);

  const pickFn = (fnId: CyclinId) => {
    if (!picked) {
      setNote((tr) => ({ tone: "info", title: tr("Сначала выберите комплекс"), text: tr("Нажмите на комплекс циклина с CDK слева, затем на его функцию справа.") }));
      return;
    }
    const complex = byId(picked);
    if (!complex) return;
    const ok = picked === fnId;
    attempt(`s2-m-${picked}`, ok);
    if (ok) {
      setNote((tr) => ({ tone: "ok", title: `${tr(complex.name)} → ${tr(complex.fn)}`, text: tr(complex.why) }));
      setPicked(null);
    } else {
      setNote((tr) => ({ tone: "warn", title: tr("Неверное соответствие"), text: tr(complex.why) }));
    }
  };

  return (
    <div className="space-y-6">
      <ScreenTitle n={2} title={tr("Циклины и CDK")} points={15}>
        {tr("Циклин-зависимые киназы (CDK) присутствуют в клетке постоянно, но работают только в комплексе с циклином. Концентрация каждого циклина меняется по фазам — это и задаёт порядок событий.")}
      </ScreenTitle>

      <Panel>
        <h2 className="text-xl font-bold">{tr("Концентрация циклинов по фазам цикла")}</h2>
        <p className="mb-4 mt-1 text-sm text-muted-foreground">
          {tr("Двигайте ползунок, чтобы увидеть уровень каждого циклина. Кнопки под графиком скрывают и показывают кривые.")}
        </p>
        <CyclinChart interactive />
      </Panel>

      <Panel>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <h2 className="text-xl font-bold">{tr("Задание: соедините комплекс с его функцией")}</h2>
          <PointsBadge points={12} />
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{tr("Комплекс")}</p>
            {S2_COMPLEXES.map((c) => (
              <button
                key={c.id}
                type="button"
                disabled={matched(c.id)}
                aria-pressed={picked === c.id}
                onClick={() => setPicked(picked === c.id ? null : c.id)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-lg border bg-background px-4 py-3 text-left text-sm font-medium transition-colors",
                  !matched(c.id) && "cursor-pointer hover:border-primary/50",
                  picked === c.id && "border-primary bg-accent ring-2 ring-ring/40",
                  matched(c.id) && "border-success/40 bg-success-soft",
                )}
              >
                {matched(c.id) && <Check className="size-4 shrink-0 text-success" aria-hidden />}
                {tr(c.name)}
              </button>
            ))}
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{tr("Функция")}</p>
            {S2_FN_ORDER.map((id) => {
              const c = byId(id);
              if (!c) return null;
              return (
                <button
                  key={id}
                  type="button"
                  disabled={matched(id)}
                  onClick={() => pickFn(id)}
                  className={cn(
                    "w-full rounded-lg border bg-background px-4 py-3 text-left text-sm transition-colors",
                    !matched(id) && "cursor-pointer hover:border-primary/50",
                    matched(id) && "border-success/40 bg-success-soft",
                  )}
                >
                  {tr(c.fn)}
                  {matched(id) && <span className="mt-0.5 block text-xs font-medium text-success">{tr(c.name)}</span>}
                </button>
              );
            })}
          </div>
        </div>
        <NoteBox note={note} className="mt-4" />
      </Panel>

      <Panel className="space-y-8">
        <h2 className="text-xl font-bold">{tr("Вопросы по графику")}</h2>
        {S2_QUESTIONS.map((q) => (
          <Choice key={q.id} q={q} />
        ))}
      </Panel>
    </div>
  );
}

/* ---------- Экран 3 ---------- */

export function Screen3() {
  const { tr } = useLang();
  const { state, attempt } = useLab();
  const [note, setNote] = useLocalizedNote();
  const done = doneCount(state, "s3-", S3_STEPS.length);
  const current = S3_STEPS[done];
  const finished = !current;
  const phase: PhaseId = current?.phase ?? "G1";
  const stage: CellStage = current?.stage ?? "two";

  return (
    <div className="space-y-6">
      <ScreenTitle n={3} title={tr("Симулятор нормального цикла и контрольных точек")} points={20}>
        {tr("Проведите здоровую клетку через весь цикл: на каждом из 9 шагов выберите правильное действие.")}
      </ScreenTitle>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Panel className="space-y-4">
          <h2 className="text-lg font-bold">{tr("Пульт управления клеткой")}</h2>
          <ul className="space-y-1.5 text-sm">
            {S3_CONDITIONS.map((c) => (
              <li key={c} className="flex items-center gap-2">
                <CheckCircle2 className="size-4 shrink-0 text-success" aria-hidden />
                {tr(c)}
              </li>
            ))}
          </ul>
          <div className="grid grid-cols-2 items-center gap-3">
            <CycleWheel active={phase} />
            <CellSvg stage={stage} />
          </div>
          <dl className="grid gap-2 rounded-lg bg-muted/60 p-3 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">{tr("Активный комплекс")}</dt>
              <dd className="font-medium">{tr(S3_ACTIVE_COMPLEX[done] ?? "—")}</dd>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <dt className="text-xs text-muted-foreground">{tr("Белок Rb")}</dt>
                <dd className="font-medium">{done >= 2 && !finished ? tr("фосфорилирован") : tr("связывает E2F")}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">{tr("Фактор E2F")}</dt>
                <dd className="font-medium">{done >= 2 && !finished ? tr("свободен") : tr("неактивен")}</dd>
              </div>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">{tr("ДНК")}</dt>
              <dd className="font-medium">{finished ? tr("по одной копии в каждой дочерней клетке") : done >= 4 ? tr("удвоена") : tr("одна копия")}</dd>
            </div>
          </dl>
        </Panel>

        <div className="space-y-4">
          {current ? (
            <Panel key={done} className="animate-in fade-in slide-in-from-right-2 duration-300">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                <p className="text-xs font-semibold uppercase tracking-widest text-teal">
                  {tr("Шаг {a} из {b}", { a: done + 1, b: S3_STEPS.length })}
                </p>
                <PointsBadge points={2} />
              </div>
              <h2 className="mt-1 text-xl font-bold">{tr(current.title)}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{tr(current.task)}</p>
              <div className="mt-4 grid gap-2">
                {current.options.map((o) => (
                  <button
                    key={o.label}
                    type="button"
                    onClick={() => {
                      attempt(`s3-${done}`, Boolean(o.correct));
                      setNote((tr) =>
                        o.correct
                          ? { tone: "ok", title: tr("Шаг {n} выполнен: {t}", { n: done + 1, t: tr(current.title) }), text: tr(o.feedback) }
                          : { tone: "warn", title: tr("Последствие такого решения"), text: `${tr(o.feedback)} ${tr("Выберите другое действие.")}` },
                      );
                    }}
                    className="cursor-pointer rounded-lg border bg-background px-4 py-3 text-left text-sm transition-colors hover:border-primary/50 hover:bg-accent/50"
                  >
                    {tr(o.label)}
                  </button>
                ))}
              </div>
            </Panel>
          ) : (
            <Panel className="border-success/40 bg-success-soft">
              <h2 className="flex items-center gap-2 text-xl font-bold">
                <CheckCircle2 className="size-6 text-success" aria-hidden /> {tr("Цикл завершён")}
              </h2>
              <p className="mt-2 text-sm">
                {tr("Клетка прошла все фазы и три контрольные точки. Образовались две генетически идентичные дочерние клетки.")}
              </p>
            </Panel>
          )}

          <NoteBox note={note} />

          {done > 0 && (
            <Panel>
              <h2 className="text-lg font-bold">{tr("Журнал событий")}</h2>
              <ol className="mt-3 space-y-3 text-sm">
                {S3_STEPS.slice(0, done).map((s, i) => (
                  <li key={s.title} className="flex gap-3">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                      {i + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="font-medium">{tr(s.title)}</p>
                      <p className="text-foreground/75">{tr(s.options.find((o) => o.correct)?.feedback ?? "")}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}
