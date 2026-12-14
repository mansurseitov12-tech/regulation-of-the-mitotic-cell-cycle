import { describe, expect, it } from "vitest";
import { S8_QUIZ } from "@/lib/lab-content";
import {
  EMPTY_STATE,
  ITEMS,
  SCREEN_MAX,
  SCORED_SCREENS,
  conclusionScore,
  screenScore,
  totalScore,
  type LabState,
} from "@/lib/lab-scoring";

const FIVE = "Циклины активируют киназы CDK. Контрольные точки проверяют ДНК. Белок p53 запускает p21. Белок p21 тормозит CDK. Поломки ведут к опухолям.";

function perfect(): LabState {
  return {
    items: Object.fromEntries(ITEMS.map((i) => [i.id, { done: true, mistakes: 0 }])),
    quiz: Object.fromEntries(S8_QUIZ.map((q) => [q.id, q.correct])),
    conclusion: FIVE,
  };
}

describe("баллы лаборатории", () => {
  it("безошибочное прохождение даёт ровно 100 баллов с распределением из задания", () => {
    const s = perfect();
    expect(totalScore(s)).toBe(100);
    expect(SCORED_SCREENS.map((n) => screenScore(s, n))).toEqual([10, 15, 20, 20, 15, 10, 10]);
    expect(SCORED_SCREENS.map((n) => SCREEN_MAX[n])).toEqual([10, 15, 20, 20, 15, 10, 10]);
  });

  it("пустая работа даёт 0, сценарий повреждения ДНК не оценивается", () => {
    expect(totalScore(EMPTY_STATE)).toBe(0);
    expect(screenScore(perfect(), 4)).toBe(0);
  });

  it("верный ответ после ошибки даёт половину балла", () => {
    const s = perfect();
    s.items["s7-2"] = { done: true, mistakes: 2 };
    expect(screenScore(s, 7)).toBe(8);
  });

  it("в итоговом тесте неверный ответ не приносит баллов", () => {
    const s = perfect();
    s.quiz["q1"] = 0;
    expect(screenScore(s, 8)).toBe(9);
  });

  it("вывод: 5 предложений — 2 балла, 3 — 1 балл, меньше — 0", () => {
    expect(conclusionScore(FIVE)).toBe(2);
    expect(conclusionScore("Циклины активируют киназы CDK. Контрольные точки проверяют ДНК. Белок p53 запускает p21.")).toBe(1);
    expect(conclusionScore("Клеточный цикл регулируется.")).toBe(0);
  });
});
