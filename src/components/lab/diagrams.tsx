import { useState } from "react";
import { cn } from "@/lib/utils";
import { useLang } from "@/hooks/use-lang";
import {
  CYCLINS,
  PHASES,
  cyclinLevel,
  phaseAt,
  type CellStage,
  type CyclinId,
  type OutcomeKind,
  type PhaseId,
} from "@/lib/lab-content";

export const PHASE_COLOR: Record<PhaseId, string> = {
  G1: "var(--chart-1)",
  S: "var(--chart-2)",
  G2: "var(--chart-3)",
  M: "var(--chart-4)",
};

const r2 = (n: number) => Math.round(n * 100) / 100;
function polar(cx: number, cy: number, r: number, frac: number): [number, number] {
  const a = frac * Math.PI * 2 - Math.PI / 2;
  return [r2(cx + r * Math.cos(a)), r2(cy + r * Math.sin(a))];
}
function ring(cx: number, cy: number, rIn: number, rOut: number, f0: number, f1: number): string {
  const [x0, y0] = polar(cx, cy, rOut, f0);
  const [x1, y1] = polar(cx, cy, rOut, f1);
  const [x2, y2] = polar(cx, cy, rIn, f1);
  const [x3, y3] = polar(cx, cy, rIn, f0);
  const large = f1 - f0 > 0.5 ? 1 : 0;
  return `M${x0} ${y0}A${rOut} ${rOut} 0 ${large} 1 ${x1} ${y1}L${x2} ${y2}A${rIn} ${rIn} 0 ${large} 0 ${x3} ${y3}Z`;
}

const CHECKPOINTS = [
  { at: 0.4, label: "G1/S" },
  { at: 0.85, label: "G2/M" },
  { at: 0.93, label: "веретено" },
];

/** Круговая схема цикла G1 → S → G2 → M с контрольными точками. */
export function CycleWheel({
  active,
  onSelect,
  className,
}: {
  active?: PhaseId | null;
  onSelect?: (p: PhaseId) => void;
  className?: string;
}) {
  const { tr } = useLang();
  let start = 0;
  const segs = PHASES.map((p) => {
    const seg = { p, f0: start, f1: start + p.share };
    start += p.share;
    return seg;
  });
  return (
    <svg viewBox="0 0 320 320" className={cn("w-full max-w-sm", className)} role="group" aria-label={tr("Схема клеточного цикла")}>
      {segs.map(({ p, f0, f1 }) => {
        const [lx, ly] = polar(160, 160, 94, (f0 + f1) / 2);
        const isActive = active === p.id;
        return (
          <g
            key={p.id}
            {...(onSelect
              ? {
                  role: "button",
                  tabIndex: 0,
                  "aria-label": tr("Фаза {p}", { p: p.id }),
                  "aria-pressed": isActive,
                  onClick: () => onSelect(p.id),
                  onKeyDown: (e: React.KeyboardEvent) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelect(p.id);
                    }
                  },
                  className: "cursor-pointer outline-hidden [&:focus-visible>path]:stroke-foreground",
                }
              : {})}
          >
            <path
              d={ring(160, 160, 70, isActive ? 124 : 118, f0 + 0.004, f1 - 0.004)}
              style={{ fill: PHASE_COLOR[p.id], opacity: active && !isActive ? 0.45 : 1, transition: "opacity .3s" }}
              stroke="var(--card)"
              strokeWidth={2}
            />
            <text x={lx} y={ly + 6} textAnchor="middle" fontSize={18} fontWeight={700} fill="var(--primary-foreground)" pointerEvents="none">
              {p.id}
            </text>
          </g>
        );
      })}
      {CHECKPOINTS.map((c) => {
        const [x, y] = polar(160, 160, 124, c.at);
        const [tx, ty] = polar(160, 160, 146, c.at);
        return (
          <g key={c.label}>
            <circle cx={x} cy={y} r={6} fill="var(--card)" stroke="var(--foreground)" strokeWidth={2} />
            <text x={tx} y={ty + 4} textAnchor="middle" fontSize={11} fill="var(--muted-foreground)">
              {tr(c.label)}
            </text>
          </g>
        );
      })}
      <text x={160} y={154} textAnchor="middle" fontSize={13} fontWeight={600} fill="var(--foreground)">
        {tr("Клеточный")}
      </text>
      <text x={160} y={172} textAnchor="middle" fontSize={13} fontWeight={600} fill="var(--foreground)">
        {tr("цикл ↻")}
      </text>
    </svg>
  );
}

const CHR = "var(--teal)";
function XChrom({ x, y, s = 7 }: { x: number; y: number; s?: number }) {
  return (
    <g stroke={CHR} strokeWidth={3} strokeLinecap="round">
      <line x1={x - s * 0.6} y1={y - s} x2={x + s * 0.6} y2={y + s} />
      <line x1={x + s * 0.6} y1={y - s} x2={x - s * 0.6} y2={y + s} />
    </g>
  );
}
function Rod({ x, y, dir }: { x: number; y: number; dir: 1 | -1 }) {
  return <path d={`M${x + dir * 7} ${y - 6}L${x} ${y}L${x + dir * 7} ${y + 6}`} stroke={CHR} strokeWidth={3} strokeLinecap="round" fill="none" />;
}

const STAGE_LABEL: Record<CellStage, string> = {
  g1: "Интерфаза, G1: одна копия ДНК",
  s: "S-фаза: ДНК удваивается",
  g2: "G2: хромосомы из двух хроматид",
  meta: "Метафаза: хромосомы на экваторе",
  ana: "Анафаза: хроматиды расходятся",
  two: "Две дочерние клетки",
};

/** Схематичное изображение клетки на разных стадиях деления. */
export function CellSvg({ stage, className }: { stage: CellStage; className?: string }) {
  const { tr } = useLang();
  const membrane = { fill: "var(--accent)", stroke: "var(--primary)", strokeWidth: 2 };
  const nucleus = { fill: "var(--card)", stroke: "var(--teal)", strokeWidth: 1.5, strokeDasharray: "4 3" };
  const spindle = { stroke: "var(--muted-foreground)", strokeWidth: 1, opacity: 0.7 };
  const ys = [44, 70, 96];
  return (
    <figure className={cn("m-0", className)}>
      <svg viewBox="0 0 200 140" className="w-full" role="img" aria-label={tr(STAGE_LABEL[stage])}>
        {stage === "g1" && (
          <>
            <circle cx={100} cy={70} r={44} {...membrane} />
            <circle cx={100} cy={70} r={20} {...nucleus} />
            <path d="M90 66q5-8 10 0t10 0" stroke={CHR} strokeWidth={2.5} fill="none" strokeLinecap="round" />
            <path d="M92 76q4 6 8 0t8 0" stroke={CHR} strokeWidth={2.5} fill="none" strokeLinecap="round" />
          </>
        )}
        {stage === "s" && (
          <>
            <circle cx={100} cy={70} r={50} {...membrane} />
            <circle cx={100} cy={70} r={25} {...nucleus} />
            {[60, 67, 74, 81].map((y) => (
              <path key={y} d={`M86 ${y}q7-7 14 0t14 0`} stroke={CHR} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={y > 70 ? 0.55 : 1} />
            ))}
          </>
        )}
        {stage === "g2" && (
          <>
            <circle cx={100} cy={70} r={56} {...membrane} />
            <circle cx={100} cy={70} r={27} {...nucleus} />
            <XChrom x={90} y={64} />
            <XChrom x={110} y={64} />
            <XChrom x={100} y={82} />
            <circle cx={58} cy={52} r={3.5} fill="var(--warning)" />
            <circle cx={66} cy={46} r={3.5} fill="var(--warning)" />
          </>
        )}
        {stage === "meta" && (
          <>
            <circle cx={100} cy={70} r={58} {...membrane} />
            {ys.map((y) => (
              <g key={y}>
                <line x1={50} y1={70} x2={100} y2={y} {...spindle} />
                <line x1={150} y1={70} x2={100} y2={y} {...spindle} />
                <XChrom x={100} y={y} />
              </g>
            ))}
            <circle cx={50} cy={70} r={4} fill="var(--warning)" />
            <circle cx={150} cy={70} r={4} fill="var(--warning)" />
          </>
        )}
        {stage === "ana" && (
          <>
            <ellipse cx={100} cy={70} rx={72} ry={50} {...membrane} />
            {ys.map((y) => (
              <g key={y}>
                <line x1={40} y1={70} x2={72} y2={y} {...spindle} />
                <line x1={160} y1={70} x2={128} y2={y} {...spindle} />
                <Rod x={72} y={y} dir={1} />
                <Rod x={128} y={y} dir={-1} />
              </g>
            ))}
            <circle cx={40} cy={70} r={4} fill="var(--warning)" />
            <circle cx={160} cy={70} r={4} fill="var(--warning)" />
          </>
        )}
        {stage === "two" &&
          [60, 140].map((x) => (
            <g key={x}>
              <circle cx={x} cy={70} r={35} {...membrane} />
              <circle cx={x} cy={70} r={16} {...nucleus} />
              <path d={`M${x - 8} 68q4-6 8 0t8 0`} stroke={CHR} strokeWidth={2.5} fill="none" strokeLinecap="round" />
            </g>
          ))}
      </svg>
      <figcaption className="mt-1 text-center text-xs text-muted-foreground">{tr(STAGE_LABEL[stage])}</figcaption>
    </figure>
  );
}

/* ---------- График циклинов ---------- */

const CW = 640;
const CH = 280;
const ML = 14;
const MR = 14;
const MT = 16;
const MB = 34;
const px = (t: number) => ML + (t / 100) * (CW - ML - MR);
const py = (v: number) => MT + (1 - v) * (CH - MT - MB);

function curve(id: CyclinId): string {
  let d = "";
  for (let t = 0; t <= 100; t++) {
    d += `${t === 0 ? "M" : "L"}${Math.round(px(t) * 10) / 10} ${Math.round(py(cyclinLevel(id, t)) * 10) / 10}`;
  }
  return d;
}

/** Изменение концентрации циклинов D, E, A, B по фазам цикла. */
export function CyclinChart({ interactive = false }: { interactive?: boolean }) {
  const { tr } = useLang();
  const [t, setT] = useState(40);
  const [hidden, setHidden] = useState<CyclinId[]>([]);
  let start = 0;
  const bands = PHASES.map((p) => {
    const b = { p, x0: px(start * 100), x1: px((start + p.share) * 100) };
    start += p.share;
    return b;
  });
  const shown = CYCLINS.filter((c) => !hidden.includes(c.id));

  return (
    <div className="space-y-4">
      <svg viewBox={`0 0 ${CW} ${CH}`} className="w-full" role="img" aria-label={tr("График концентрации циклинов по фазам клеточного цикла")}>
        {bands.map(({ p, x0, x1 }) => (
          <g key={p.id}>
            <rect x={x0} y={MT} width={x1 - x0} height={CH - MT - MB} style={{ fill: PHASE_COLOR[p.id] }} opacity={0.1} />
            <text x={(x0 + x1) / 2} y={CH - 12} textAnchor="middle" fontSize={14} fontWeight={600} fill="var(--foreground)">
              {p.id}
            </text>
          </g>
        ))}
        <line x1={ML} y1={py(0)} x2={CW - MR} y2={py(0)} stroke="var(--border)" strokeWidth={1.5} />
        {shown.map((c) => (
          <path key={c.id} d={curve(c.id)} fill="none" style={{ stroke: c.color }} strokeWidth={3} strokeLinecap="round" />
        ))}
        {interactive && (
          <g>
            <line x1={px(t)} y1={MT} x2={px(t)} y2={py(0)} stroke="var(--foreground)" strokeWidth={1.5} strokeDasharray="4 4" />
            {shown.map((c) => (
              <circle key={c.id} cx={px(t)} cy={py(cyclinLevel(c.id, t))} r={5} style={{ fill: c.color }} stroke="var(--card)" strokeWidth={2} />
            ))}
          </g>
        )}
      </svg>

      <div className="flex flex-wrap gap-2">
        {CYCLINS.map((c) => {
          const off = hidden.includes(c.id);
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={!off}
              disabled={!interactive}
              onClick={() => setHidden((h) => (off ? h.filter((x) => x !== c.id) : [...h, c.id]))}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-sm",
                interactive && "cursor-pointer hover:bg-accent/50",
                off && "opacity-45",
              )}
            >
              <span className="size-3 rounded-full" style={{ backgroundColor: c.color }} aria-hidden />
              {tr(c.name)}
            </button>
          );
        })}
      </div>

      {interactive && (
        <div className="rounded-lg border bg-muted/50 p-4">
          <label htmlFor="cyclin-time" className="text-sm font-medium">
            {tr("Момент цикла: фаза {p} ({n}% цикла)", { p: phaseAt(t), n: t })}
          </label>
          <input
            id="cyclin-time"
            type="range"
            min={0}
            max={99}
            value={t}
            onChange={(e) => setT(Number(e.target.value))}
            className="mt-2 w-full accent-primary"
          />
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {CYCLINS.map((c) => {
              const v = Math.round(cyclinLevel(c.id, t) * 100);
              return (
                <div key={c.id} className="text-sm">
                  <div className="flex justify-between">
                    <span>{tr(c.name)}</span>
                    <span className="tabular-nums text-muted-foreground">{v}%</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-border">
                    <div className="h-full rounded-full transition-all" style={{ width: `${v}%`, backgroundColor: c.color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Результат опыта ---------- */

function MiniCell({ x, y, r, chrom, damaged = false }: { x: number; y: number; r: number; chrom: number; damaged?: boolean }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={damaged ? "var(--warning-soft)" : "var(--accent)"} stroke={damaged ? "var(--warning)" : "var(--primary)"} strokeWidth={2} />
      <circle cx={x} cy={y} r={r * 0.55} fill="var(--card)" stroke="var(--teal)" strokeWidth={1.2} strokeDasharray="3 3" />
      {Array.from({ length: chrom }, (_, i) => (
        <circle key={i} cx={x + (i - (chrom - 1) / 2) * (r * 0.26)} cy={y + (i % 2 ? 3 : -3)} r={r * 0.09 + 1} fill={damaged && i === 0 ? "var(--destructive)" : "var(--teal)"} />
      ))}
    </g>
  );
}

const OUTCOME_LABEL: Record<OutcomeKind, string> = {
  normal: "Две одинаковые здоровые клетки",
  damaged: "Две клетки с повреждённой ДНК",
  fast: "Быстро растущая группа клеток",
  arrestG2: "Клетка остановилась перед митозом",
  aneuploidy: "Клетки с разным числом хромосом",
  arrestG1: "Клетка задержалась в G1",
};

export function OutcomeSvg({ kind }: { kind: OutcomeKind }) {
  const { tr } = useLang();
  const stop = (x: number, y: number, label: string) => (
    <g>
      <rect x={x - 46} y={y - 12} width={92} height={24} rx={12} fill="var(--warning-soft)" stroke="var(--warning-border)" />
      <text x={x} y={y + 4} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--warning)">
        {label}
      </text>
    </g>
  );
  return (
    <figure className="m-0">
      <svg viewBox="0 0 320 150" className="w-full" role="img" aria-label={tr(OUTCOME_LABEL[kind])}>
        <MiniCell x={50} y={75} r={34} chrom={4} damaged={kind === "damaged"} />
        <path d="M96 75h40m-8-7 8 7-8 7" stroke="var(--muted-foreground)" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {kind === "normal" && (
          <>
            <MiniCell x={190} y={75} r={30} chrom={4} />
            <MiniCell x={264} y={75} r={30} chrom={4} />
          </>
        )}
        {kind === "damaged" && (
          <>
            <MiniCell x={190} y={75} r={30} chrom={4} damaged />
            <MiniCell x={264} y={75} r={30} chrom={4} damaged />
          </>
        )}
        {kind === "fast" &&
          [
            [170, 45],
            [214, 40],
            [258, 46],
            [292, 76],
            [192, 86],
            [236, 82],
            [170, 122],
            [214, 124],
            [262, 118],
          ].map(([x, y]) => <MiniCell key={`${x}-${y}`} x={x ?? 0} y={y ?? 0} r={19} chrom={4} />)}
        {kind === "arrestG2" && (
          <>
            <MiniCell x={206} y={75} r={38} chrom={8} />
            {stop(272, 30, tr("стоп: G2/M"))}
          </>
        )}
        {kind === "aneuploidy" && (
          <>
            <MiniCell x={190} y={75} r={30} chrom={5} damaged />
            <MiniCell x={264} y={75} r={30} chrom={3} damaged />
            <text x={190} y={128} textAnchor="middle" fontSize={11} fill="var(--warning)">2n + 1</text>
            <text x={264} y={128} textAnchor="middle" fontSize={11} fill="var(--warning)">2n − 1</text>
          </>
        )}
        {kind === "arrestG1" && (
          <>
            <MiniCell x={200} y={75} r={30} chrom={4} />
            {stop(270, 30, tr("стоп: G1"))}
          </>
        )}
      </svg>
      <figcaption className="text-center text-xs text-muted-foreground">{tr(OUTCOME_LABEL[kind])}</figcaption>
    </figure>
  );
}
