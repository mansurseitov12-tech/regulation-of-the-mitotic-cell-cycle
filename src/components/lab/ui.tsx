import { useState, type ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLab } from "@/hooks/use-lab";
import { useLang } from "@/hooks/use-lang";
import { LANGS, type Translator } from "@/lib/lab-i18n";
import type { Question } from "@/lib/lab-content";

export type Note = { tone: "ok" | "warn" | "info"; title: string; text: string };
type LocalizedNote = (tr: Translator) => Note;

export function useLocalizedNote() {
  const { tr } = useLang();
  const [renderNote, setRenderNote] = useState<LocalizedNote>();
  return [renderNote?.(tr) ?? null, (note: LocalizedNote) => setRenderNote(() => note)] as const;
}

const TONE = {
  ok: { box: "border-success/30 bg-success-soft", icon: "text-success", Icon: CheckCircle2 },
  warn: { box: "border-warning-border bg-warning-soft", icon: "text-warning", Icon: AlertTriangle },
  info: { box: "border-border bg-secondary/60", icon: "text-teal", Icon: Info },
} as const;

/** Аккуратное уведомление: объясняет результат действия, не блокируя работу. */
export function NoteBox({ note, className }: { note: Note | null; className?: string }) {
  if (!note) return null;
  const t = TONE[note.tone];
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("flex gap-3 rounded-lg border p-3 text-sm animate-in fade-in duration-300 sm:p-4", t.box, className)}
    >
      <t.Icon className={cn("mt-0.5 size-5 shrink-0", t.icon)} aria-hidden />
      <div className="min-w-0">
        <p className="font-semibold">{note.title}</p>
        <p className="mt-1 text-foreground/80">{note.text}</p>
      </div>
    </div>
  );
}

export function LangSwitch({ className }: { className?: string }) {
  const { lang, setLang, tr } = useLang();
  return (
    <div role="group" aria-label={tr("Язык")} className={cn("inline-flex shrink-0 rounded-full border bg-card p-0.5 print:hidden", className)}>
      {LANGS.map((l) => (
        <button
          key={l.id}
          type="button"
          lang={l.id}
          title={l.name}
          aria-pressed={lang === l.id}
          onClick={() => setLang(l.id)}
          className={cn(
            "cursor-pointer rounded-full px-2.5 py-1 text-xs font-semibold transition-colors",
            lang === l.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cn("rounded-xl border bg-card p-4 shadow-paper sm:p-6", className)}>{children}</section>;
}

export function PointsBadge({ points }: { points: number }) {
  const { tr, pts } = useLang();
  if (points <= 0) return null;
  return (
    <span className="shrink-0 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
      {tr("{n} б.", { n: pts(points) })}
    </span>
  );
}

export function ScreenTitle({ n, title, points, children }: { n: number; title: string; points?: number; children?: ReactNode }) {
  const { tr } = useLang();
  return (
    <header className="mb-5">
      <p className="text-xs font-semibold uppercase tracking-widest text-teal">
        {tr("Экран {n}", { n })}
        {points ? tr(" · {n} баллов", { n: points }) : tr(" · без оценки")}
      </p>
      <h1 className="mt-1 text-2xl font-bold leading-tight sm:text-3xl">{title}</h1>
      {children ? <p className="mt-2 max-w-3xl text-muted-foreground">{children}</p> : null}
    </header>
  );
}

/** Вопрос с выбором ответа: ошибка не блокирует, а объясняет биологическое последствие. */
export function Choice({ q }: { q: Question }) {
  const { tr } = useLang();
  const { state, attempt } = useLab();
  const done = state.items[q.id]?.done ?? false;
  const [wrong, setWrong] = useState<number[]>([]);
  const [last, setLast] = useState<number | null>(null);
  const right = q.options.find((o) => o.correct);
  const lastOption = last === null ? undefined : q.options[last];

  return (
    <div className="space-y-3" role="group" aria-label={tr(q.question)}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <h3 className="text-base font-semibold sm:text-lg">{tr(q.question)}</h3>
        <PointsBadge points={q.points} />
      </div>
      <div className="grid gap-2">
        {q.options.map((o, i) => {
          const isRight = done && o.correct;
          const isWrong = wrong.includes(i);
          return (
            <button
              key={o.label}
              type="button"
              disabled={done}
              onClick={() => {
                attempt(q.id, Boolean(o.correct));
                if (!o.correct) {
                  setWrong((w) => (w.includes(i) ? w : [...w, i]));
                  setLast(i);
                }
              }}
              className={cn(
                "rounded-lg border bg-background px-4 py-3 text-left text-sm transition-colors",
                !done && "cursor-pointer hover:border-primary/50 hover:bg-accent/50",
                isRight && "border-success/50 bg-success-soft font-medium",
                isWrong && !isRight && "border-warning-border bg-warning-soft/60",
                done && !isRight && "opacity-70",
              )}
            >
              {tr(o.label)}
            </button>
          );
        })}
      </div>
      {done && right ? (
        <NoteBox note={{ tone: "ok", title: tr("Верно"), text: tr(right.feedback) }} />
      ) : lastOption ? (
        <NoteBox note={{ tone: "warn", title: tr("Подумайте ещё: к чему это приведёт"), text: tr(lastOption.feedback) }} />
      ) : null}
    </div>
  );
}
