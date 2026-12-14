import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { EMPTY_STATE, type LabState } from "@/lib/lab-scoring";

const STORAGE_KEY = "cell-cycle-lab-v1";

type LabContextValue = {
  state: LabState;
  /** Засчитать попытку: верная закрывает задание, неверная увеличивает счётчик ошибок. */
  attempt: (id: string, correct: boolean) => void;
  answerQuiz: (id: string, option: number) => void;
  setConclusion: (text: string) => void;
  reset: () => void;
};

const LabContext = createContext<LabContextValue | null>(null);

export function LabProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LabState>(EMPTY_STATE);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setState({ ...EMPTY_STATE, ...(JSON.parse(raw) as Partial<LabState>) });
    } catch {
      // повреждённое сохранение — начинаем с чистого листа
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // хранилище недоступно — работаем без сохранения
    }
  }, [state, loaded]);

  const attempt = useCallback((id: string, correct: boolean) => {
    setState((prev) => {
      const cur = prev.items[id] ?? { done: false, mistakes: 0 };
      if (cur.done) return prev;
      const next = correct ? { done: true, mistakes: cur.mistakes } : { done: false, mistakes: cur.mistakes + 1 };
      return { ...prev, items: { ...prev.items, [id]: next } };
    });
  }, []);

  const answerQuiz = useCallback((id: string, option: number) => {
    setState((prev) => (prev.quiz[id] !== undefined ? prev : { ...prev, quiz: { ...prev.quiz, [id]: option } }));
  }, []);

  const setConclusion = useCallback((text: string) => setState((prev) => ({ ...prev, conclusion: text })), []);
  const reset = useCallback(() => setState(EMPTY_STATE), []);

  const value = useMemo(
    () => ({ state, attempt, answerQuiz, setConclusion, reset }),
    [state, attempt, answerQuiz, setConclusion, reset],
  );
  return <LabContext.Provider value={value}>{children}</LabContext.Provider>;
}

export function useLab(): LabContextValue {
  const ctx = useContext(LabContext);
  if (!ctx) throw new Error("useLab must be used inside LabProvider");
  return ctx;
}
