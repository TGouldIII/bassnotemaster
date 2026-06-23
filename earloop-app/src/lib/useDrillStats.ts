import { useCallback, useState } from 'react';
import type { DrillResult } from '../types';

const INITIAL: DrillResult = { correct: 0, total: 0, streak: 0, bestStreak: 0 };

export function useDrillStats() {
  const [stats, setStats] = useState<DrillResult>(INITIAL);

  const recordAnswer = useCallback((isCorrect: boolean) => {
    setStats((prev) => {
      const streak = isCorrect ? prev.streak + 1 : 0;
      return {
        correct: prev.correct + (isCorrect ? 1 : 0),
        total: prev.total + 1,
        streak,
        bestStreak: Math.max(prev.bestStreak, streak),
      };
    });
  }, []);

  const reset = useCallback(() => setStats(INITIAL), []);

  return { stats, recordAnswer, reset };
}
