import { useState } from "react";
import { Check, CheckCircle2, Play, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { useLab } from "@/hooks/use-lab";
import { useLang } from "@/hooks/use-lang";
import {
  PHASES,
  S4_ACTIONS,
  S4_OUTCOMES,
  S4_QUESTION,
  S4_SEQUENCE,
  S5_EXPERIMENTS,
  S5_SWITCHES,
  S6_COLS,
  S6_ROWS,
} from "@/lib/lab-content";
import { doneCount, isScreenComplete } from "@/lib/lab-scoring";
import { CyclinChart, OutcomeSvg, PHASE_COLOR } from "./diagrams";
import { Choice, NoteBox, Panel, PointsBadge, ScreenTitle, useLocalizedNote } from "./ui";

/* ---------- Экран 4 ---------- */

export function Screen4() {
  const { tr } = useLang();
  const { state, attempt } = useLab();
  const [note, setNote] = useLocalizedNote();
  const done = doneCount(state, "s4-", S4_SEQUENCE.length);
  const sequenceDone = done >= S4_SEQUENCE.length;

  return (
    <div className="space-y-6">
      <ScreenTitle n={4} title={tr("Сценарий повреждения ДНК")}>
        {tr("Ультрафиолет повредил ДНК клетки перед переходом G1/S. Восстановите правильную последовательность ответа клетки.")}
      </ScreenTitle>

      <div className="flex gap-3 rounded-xl border border-warning-border bg-warning-soft p-4" role="alert">
        <Sun className="mt-0.5 size-6 shrink-0 text-warning" aria-hidden />
        <div>
          <p className="font-semibold">{tr("В ДНК обнаружено повреждение. Выберите дальнейшее действие клетки.")}</p>
          <p className="mt-1 text-sm text-foreground/80">
            {tr("Под действием ультрафиолета в ДНК образовались тиминовые димеры. Клетка стоит перед S-фазой.")}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel>
          <h2 className="text-lg font-bold">{tr("Действия клетки")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {sequenceDone ? tr("Последовательность восстановлена.") : tr("Нажимайте кнопки в правильном порядке. Шаг {a} из {b}.", { a: done + 1, b: S4_SEQUENCE.length })}
          </p>
          <div className="mt-4 grid gap-2">
            {S4_ACTIONS.map((a) => {
              const used = a.order !== undefined && a.order < done;
              return (
                <button
                  key={a.id}
                  type="button"
                  disabled={used || sequenceDone}
                  onClick={() => {
                    const ok = a.order === done;
                    attempt(`s4-${done}`, ok);
                    const step = S4_SEQUENCE[done];
                    setNote((tr) =>
                      ok && step
                        ? { tone: "ok", title: tr("Шаг {n}: {t}", { n: done + 1, t: tr(step.title) }), text: tr(step.result) }
                        : { tone: "warn", title: tr("Последствие такого решения"), text: tr(a.result) },
                    );
                  }}
                  className={cn(
                    "flex items-center gap-2 rounded-lg border bg-background px-4 py-3 text-left text-sm transition-colors",
                    !used && !sequenceDone && "cursor-pointer hover:border-primary/50 hover:bg-accent/50",
                    used && "border-success/40 bg-success-soft",
                    sequenceDone && !used && "opacity-60",
                  )}
                >
                  {used && <Check className="size-4 shrink-0 text-success" aria-hidden />}
                  {tr(a.label)}
                </button>
              );
            })}
          </div>
          <NoteBox note={note} className="mt-4" />
        </Panel>

        <Panel>
          <h2 className="text-lg font-bold">{tr("Цепочка ответа на повреждение")}</h2>
          <ol className="mt-4 space-y-3">
            {S4_SEQUENCE.map((s, i) => (
              <li key={s.title} className={cn("flex gap-3 text-sm", i >= done && "opacity-45")}>
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                    i < done ? "bg-primary text-primary-foreground" : "bg-border text-muted-foreground",
                  )}
                >
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="font-medium">{i < done ? tr(s.title) : "…"}</p>
                  {i < done && <p className="text-foreground/75">{tr(s.result)}</p>}
                </div>
              </li>
            ))}
            <li className={cn("flex gap-3 text-sm", !sequenceDone && "opacity-45")}>
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-border text-xs font-semibold text-muted-foreground">
                6
              </span>
              <p className="font-medium">{sequenceDone ? tr("Решение о судьбе клетки — см. ниже") : "…"}</p>
            </li>
          </ol>
        </Panel>
      </div>

      {sequenceDone && (
        <Panel className="space-y-8 animate-in fade-in duration-300">
          <div>
            <h2 className="text-xl font-bold">{tr("Шаг 6. Судьба клетки после репарации")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{tr("Рассмотрите оба возможных исхода.")}</p>
          </div>
          {S4_OUTCOMES.map((q) => (
            <Choice key={q.id} q={q} />
          ))}
          <div className="border-t pt-6">
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-teal">{tr("Вопрос на понимание")}</p>
            <Choice q={S4_QUESTION} />
          </div>
        </Panel>
      )}
    </div>
  );
}

/* ---------- Экран 5 ---------- */

export function Screen5() {
  const { tr } = useLang();
  const { state, attempt } = useLab();
  const [active, setActive] = useState("control");
  const [shown, setShown] = useState(false);
  const exp = S5_EXPERIMENTS.find((e) => e.id === active) ?? S5_EXPERIMENTS[0];
  const ran = (id: string) => state.items[`s5-run-${id}`]?.done ?? false;
  if (!exp) return null;

  return (
    <div className="space-y-6">
      <ScreenTitle n={5} title={tr("Виртуальные эксперименты и мутации")} points={20}>
        {tr("Меняйте по одному параметру, запускайте опыт и сравнивайте результат с контрольным. После каждого опыта ответьте на вопрос.")}
      </ScreenTitle>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Panel>
          <h2 className="text-lg font-bold">{tr("Лабораторный стенд")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {tr("За один опыт меняется только один параметр — остальные автоматически возвращаются к норме.")}
          </p>
          <div className="mt-4 divide-y rounded-lg border">
            {S5_SWITCHES.map((s) => {
              const changed = active === s.exp;
              const checked = changed ? !s.normal : s.normal;
              return (
                <label key={s.exp} className={cn("grid cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3 py-3 text-sm", changed && "bg-warning-soft/70")}>
                  <span className="min-w-0">
                    {tr(s.label)}
                    {changed && <span className="block text-xs font-medium text-warning">{tr("параметр изменён")}</span>}
                  </span>
                  <Switch
                    checked={checked}
                    aria-label={tr(s.label)}
                    onCheckedChange={() => {
                      setActive(changed ? "control" : s.exp);
                      setShown(false);
                    }}
                  />
                </label>
              );
            })}
          </div>
          <Button className="mt-4 w-full" onClick={() => { setShown(true); attempt(`s5-run-${exp.id}`, true); }}>
            <Play aria-hidden />
            {tr("Запустить опыт")}
          </Button>
          <ul className="mt-5 space-y-1.5 text-sm">
            {S5_EXPERIMENTS.map((e) => (
              <li key={e.id} className={cn("flex items-center gap-2", !ran(e.id) && "text-muted-foreground")}>
                {ran(e.id) ? <CheckCircle2 className="size-4 shrink-0 text-success" aria-hidden /> : <span className="size-4 shrink-0 rounded-full border" aria-hidden />}
                {tr(e.name)}
              </li>
            ))}
          </ul>
        </Panel>

        <div className="space-y-4">
          <Panel key={`${exp.id}-${shown}`} className="animate-in fade-in duration-300">
            <p className="text-xs font-semibold uppercase tracking-widest text-teal">{tr(exp.name)}</p>
            <h2 className="mt-1 text-xl font-bold">{tr(exp.change)}</h2>
            {shown ? (
              <div className="mt-4 space-y-4">
                <OutcomeSvg kind={exp.kind} />
                <ol className="flex flex-wrap items-center gap-x-2 gap-y-2 text-sm">
                  {exp.chain.map((c, i) => (
                    <li key={c} className="flex items-center gap-2">
                      {i > 0 && <span className="text-muted-foreground" aria-hidden>→</span>}
                      <span className="rounded-md bg-secondary px-2 py-1 text-secondary-foreground">{tr(c)}</span>
                    </li>
                  ))}
                </ol>
                <NoteBox note={{ tone: exp.kind === "normal" ? "ok" : "warn", title: tr("Результат опыта"), text: tr(exp.outcome) }} />
              </div>
            ) : (
              <p className="mt-4 rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                {tr("Нажмите «Запустить опыт», чтобы увидеть, как поведёт себя клетка.")}
              </p>
            )}
          </Panel>
          {exp.question && ran(exp.id) && (
            <Panel key={exp.question.id}>
              <Choice q={exp.question} />
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- Экран 6 ---------- */

const CDK_ACTIVITY = [
  { name: "Норма", value: 60, note: "по расписанию циклинов" },
  { name: "Повреждение ДНК", value: 15, note: "подавлена белком p21" },
  { name: "Мутация p53", value: 90, note: "торможения нет" },
];
const CELL_RATIO = [
  { name: "Норма", normal: 100 },
  { name: "Повреждение ДНК", normal: 95 },
  { name: "Мутация p53", normal: 35 },
];
const PHASE_HOURS = [11, 8, 4, 1];

export function Screen6() {
  const { tr } = useLang();
  const { state, attempt } = useLab();
  const [sel, setSel] = useState<Record<string, string>>({});
  const [note, setNote] = useLocalizedNote();
  const complete = isScreenComplete(state, 6);

  return (
    <div className="space-y-6">
      <ScreenTitle n={6} title={tr("Таблица результатов и диаграммы")} points={15}>
        {tr("Заполните сводную таблицу по трём состояниям клетки. Каждая ячейка проверяется сразу после выбора.")}
      </ScreenTitle>

      <Panel>
        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <table className="w-full min-w-[58rem] border-separate border-spacing-0 text-sm">
            <thead>
              <tr>
                <th className="border-b p-2 text-left font-semibold">{tr("Состояние")}</th>
                {S6_COLS.map((c) => (
                  <th key={c.id} className="border-b p-2 text-left font-semibold">
                    {tr(c.title)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {S6_ROWS.map((r) => (
                <tr key={r.id}>
                  <th scope="row" className="border-b p-2 text-left font-serif text-base font-bold">
                    {tr(r.name)}
                  </th>
                  {S6_COLS.map((c) => {
                    const id = `s6-${r.id}-${c.id}`;
                    const cell = r.cells[c.id];
                    const ok = state.items[id]?.done ?? false;
                    const value = ok ? cell.value : (sel[id] ?? "");
                    const wrong = !ok && value !== "";
                    return (
                      <td key={c.id} className="border-b p-2 align-top">
                        <select
                          aria-label={`${tr(r.name)}: ${tr(c.title)}`}
                          value={value}
                          disabled={ok}
                          onChange={(e) => {
                            const v = e.target.value;
                            setSel((s) => ({ ...s, [id]: v }));
                            if (!v) return;
                            const right = v === cell.value;
                            attempt(id, right);
                            setNote((tr) =>
                              right
                                ? { tone: "ok", title: `${tr(r.name)} · ${tr(c.title)}: ${tr(v)}`, text: tr(cell.why) }
                                : { tone: "warn", title: tr("{a} · {b}: «{v}» не подходит", { a: tr(r.name), b: tr(c.title), v: tr(v) }), text: `${tr(cell.why)} ${tr("Выберите другой вариант.")}` },
                            );
                          }}
                          className={cn(
                            "h-10 w-full rounded-md border bg-background px-2 text-sm",
                            ok && "border-success/50 bg-success-soft font-medium opacity-100",
                            wrong && "border-warning-border bg-warning-soft",
                          )}
                        >
                          <option value="">{tr("— выберите —")}</option>
                          {c.options.map((o) => (
                            <option key={o} value={o}>
                              {tr(o)}
                            </option>
                          ))}
                        </select>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <NoteBox note={note} className="mt-4" />
        <div className="mt-3 flex justify-end">
          <PointsBadge points={15} />
        </div>
      </Panel>

      {complete ? (
        <div className="grid gap-6 animate-in fade-in duration-500 lg:grid-cols-2">
          <Panel className="lg:col-span-2">
            <h2 className="mb-3 text-lg font-bold">{tr("Концентрация циклинов")}</h2>
            <CyclinChart />
          </Panel>

          <Panel className="lg:col-span-2">
            <h2 className="text-lg font-bold">{tr("Временная шкала фаз")}</h2>
            <p className="mb-3 text-sm text-muted-foreground">{tr("Типичная делящаяся клетка человека, цикл около 24 часов.")}</p>
            <div className="flex h-12 overflow-hidden rounded-lg">
              {PHASES.map((p, i) => (
                <div
                  key={p.id}
                  className="flex min-w-9 items-center justify-center text-sm font-bold text-primary-foreground"
                  style={{ flexGrow: PHASE_HOURS[i] ?? 1, flexBasis: 0, backgroundColor: PHASE_COLOR[p.id] }}
                >
                  {p.id}
                </div>
              ))}
            </div>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
              {PHASES.map((p, i) => (
                <li key={p.id}>
                  {tr("{p} ≈ {h} ч", { p: p.id, h: PHASE_HOURS[i] ?? 0 })}
                </li>
              ))}
            </ul>
          </Panel>

          <Panel>
            <h2 className="text-lg font-bold">{tr("Активность CDK")}</h2>
            <p className="mb-3 text-sm text-muted-foreground">{tr("Условные единицы, схема.")}</p>
            <div className="space-y-3">
              {CDK_ACTIVITY.map((b) => (
                <div key={b.name} className="text-sm">
                  <div className="flex justify-between gap-2">
                    <span className="font-medium">{tr(b.name)}</span>
                    <span className="text-muted-foreground">{tr(b.note)}</span>
                  </div>
                  <div className="mt-1 h-4 overflow-hidden rounded-full bg-border">
                    <div className="h-full rounded-full bg-teal" style={{ width: `${b.value}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel>
            <h2 className="text-lg font-bold">{tr("Нормальные и аномальные клетки")}</h2>
            <p className="mb-3 text-sm text-muted-foreground">{tr("Доля клеток после деления, условная модель.")}</p>
            <div className="space-y-3">
              {CELL_RATIO.map((b) => (
                <div key={b.name} className="text-sm">
                  <div className="flex justify-between gap-2">
                    <span className="font-medium">{tr(b.name)}</span>
                    <span className="text-muted-foreground">
                      {b.normal}% / {100 - b.normal}%
                    </span>
                  </div>
                  <div className="mt-1 flex h-4 overflow-hidden rounded-full bg-border">
                    <div className="h-full bg-primary" style={{ width: `${b.normal}%` }} />
                    <div className="h-full bg-destructive/80" style={{ width: `${100 - b.normal}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <ul className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
              <li className="flex items-center gap-1.5">
                <span className="size-3 rounded-full bg-primary" aria-hidden /> {tr("нормальные")}
              </li>
              <li className="flex items-center gap-1.5">
                <span className="size-3 rounded-full bg-destructive/80" aria-hidden /> {tr("аномальные")}
              </li>
            </ul>
          </Panel>
        </div>
      ) : (
        <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
          {tr("Диаграммы построятся автоматически, когда таблица будет заполнена верно.")}
        </p>
      )}
    </div>
  );
}
