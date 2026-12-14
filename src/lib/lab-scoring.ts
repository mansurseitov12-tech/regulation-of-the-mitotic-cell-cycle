// Правила начисления баллов (максимум 100). Чистые функции — покрыты тестом.
import {
  S1_CARDS,
  S2_COMPLEXES,
  S2_QUESTIONS,
  S3_STEPS,
  S4_OUTCOMES,
  S4_QUESTION,
  S4_SEQUENCE,
  S5_EXPERIMENTS,
  S6_COLS,
  S6_ROWS,
  S7_QUESTIONS,
  S8_QUIZ,
} from "./lab-content";

export type ItemStatus = { done: boolean; mistakes: number };
export type LabState = {
  items: Record<string, ItemStatus>;
  /** Итоговый тест: выбранный вариант, одна попытка на вопрос. */
  quiz: Record<string, number>;
  conclusion: string;
};
export const EMPTY_STATE: LabState = { items: {}, quiz: {}, conclusion: "" };

export type ItemDef = { id: string; screen: number; points: number };

export const S3_STEP_POINTS = 2;
export const S3_FINISH_BONUS = 2;
export const QUIZ_POINTS = 1;
export const CONCLUSION_FULL = 2;

export const ITEMS: ItemDef[] = [
  ...S1_CARDS.map((_, i) => ({ id: `s1-${i}`, screen: 1, points: 1 })),
  ...S2_COMPLEXES.map((c) => ({ id: `s2-m-${c.id}`, screen: 2, points: 3 })),
  ...S2_QUESTIONS.map((q) => ({ id: q.id, screen: 2, points: q.points })),
  ...S3_STEPS.map((_, i) => ({ id: `s3-${i}`, screen: 3, points: S3_STEP_POINTS })),
  ...S4_SEQUENCE.map((_, i) => ({ id: `s4-${i}`, screen: 4, points: 0 })),
  ...S4_OUTCOMES.map((q) => ({ id: q.id, screen: 4, points: 0 })),
  { id: S4_QUESTION.id, screen: 4, points: 0 },
  ...S5_EXPERIMENTS.map((e) => ({ id: `s5-run-${e.id}`, screen: 5, points: 0 })),
  ...S5_EXPERIMENTS.flatMap((e) => (e.question ? [{ id: e.question.id, screen: 5, points: e.question.points }] : [])),
  ...S6_ROWS.flatMap((r) => S6_COLS.map((c) => ({ id: `s6-${r.id}-${c.id}`, screen: 6, points: 1 }))),
  ...S7_QUESTIONS.map((q) => ({ id: q.id, screen: 7, points: q.points })),
];

export const SCREEN_MAX: Record<number, number> = { 1: 10, 2: 15, 3: 20, 4: 0, 5: 20, 6: 15, 7: 10, 8: 10 };
export const SCORED_SCREENS = [1, 2, 3, 5, 6, 7, 8];
export const TOTAL_MAX = 100;

/** Верно с первой попытки — полный балл; верно после ошибки — половина. */
export function itemScore(state: LabState, item: ItemDef): number {
  const s = state.items[item.id];
  if (!s?.done) return 0;
  return s.mistakes === 0 ? item.points : item.points / 2;
}

export function countSentences(text: string): number {
  return text.split(/[.!?…]+/).filter((s) => s.trim().split(/\s+/).filter(Boolean).length >= 3).length;
}

/** Вывод: 5 и более предложений — 2 балла, 3–4 предложения — 1 балл. */
export function conclusionScore(text: string): number {
  const n = countSentences(text);
  if (n >= 5) return CONCLUSION_FULL;
  if (n >= 3) return CONCLUSION_FULL / 2;
  return 0;
}

export function quizScore(state: LabState): number {
  return S8_QUIZ.filter((q) => state.quiz[q.id] === q.correct).length * QUIZ_POINTS;
}

export function screenScore(state: LabState, screen: number): number {
  if (screen === 8) return quizScore(state) + conclusionScore(state.conclusion);
  const items = ITEMS.filter((i) => i.screen === screen);
  let sum = items.reduce((acc, i) => acc + itemScore(state, i), 0);
  if (screen === 3 && items.every((i) => state.items[i.id]?.done)) sum += S3_FINISH_BONUS;
  return sum;
}

export function totalScore(state: LabState): number {
  return SCORED_SCREENS.reduce((acc, s) => acc + screenScore(state, s), 0);
}

export function isScreenComplete(state: LabState, screen: number): boolean {
  if (screen === 8) {
    return S8_QUIZ.every((q) => state.quiz[q.id] !== undefined) && countSentences(state.conclusion) >= 5;
  }
  const items = ITEMS.filter((i) => i.screen === screen);
  return items.length > 0 && items.every((i) => state.items[i.id]?.done);
}

export function doneCount(state: LabState, prefix: string, total: number): number {
  let n = 0;
  for (let i = 0; i < total; i++) if (state.items[`${prefix}${i}`]?.done) n++;
  return n;
}

export function formatPoints(n: number): string {
  return String(Math.round(n * 10) / 10).replace(".", ",");
}
