import type { DrillResult } from '../../types';

export default function StatRow({ stats }: { stats: DrillResult }) {
  const accuracy = stats.total ? Math.round((stats.correct / stats.total) * 100) : 0;
  return (
    <div className="stat-row">
      <div className="stat">
        <div className="num">{stats.correct}/{stats.total}</div>
        <div className="label">Score</div>
      </div>
      <div className="stat">
        <div className="num">{accuracy}%</div>
        <div className="label">Accuracy</div>
      </div>
      <div className="stat">
        <div className="num">{stats.streak}</div>
        <div className="label">Streak</div>
      </div>
      <div className="stat">
        <div className="num">{stats.bestStreak}</div>
        <div className="label">Best</div>
      </div>
    </div>
  );
}
