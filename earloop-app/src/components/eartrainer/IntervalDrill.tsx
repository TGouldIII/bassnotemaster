import { useCallback, useState } from 'react';
import { playSequence } from '../../lib/audioEngine';
import { INTERVALS, randomInt } from '../../lib/theory';
import { useDrillStats } from '../../lib/useDrillStats';
import ChoiceGrid from './ChoiceGrid';
import StatRow from './StatRow';

interface Question {
  rootMidi: number;
  intervalIndex: number;
}

function generateQuestion(): Question {
  return {
    rootMidi: randomInt(48, 64),
    intervalIndex: randomInt(0, INTERVALS.length - 1),
  };
}

export default function IntervalDrill() {
  const [question, setQuestion] = useState<Question>(() => generateQuestion());
  const [selected, setSelected] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const { stats, recordAnswer, reset } = useDrillStats();

  const correct = INTERVALS[question.intervalIndex];

  const play = useCallback(() => {
    playSequence([question.rootMidi, question.rootMidi + correct.semitones]);
  }, [question, correct]);

  const next = useCallback(() => {
    setQuestion(generateQuestion());
    setSelected(null);
    setRevealed(false);
  }, []);

  const onSelect = useCallback(
    (key: string) => {
      if (revealed) return;
      setSelected(key);
      setRevealed(true);
      recordAnswer(key === correct.name);
    },
    [revealed, correct, recordAnswer]
  );

  return (
    <div>
      <div className="card">
        <h2>Interval Recognition</h2>
        <p className="muted">Two notes play in sequence. Identify the interval between them.</p>
        <StatRow stats={stats} />
        <div className="btn-row">
          <button className="btn btn-primary" onClick={play}>
            ▶ Play interval
          </button>
          <button className="btn" onClick={reset}>
            Reset score
          </button>
        </div>
        <ChoiceGrid
          choices={INTERVALS.map((i) => ({ key: i.name, label: `${i.name} · ${i.label}` }))}
          correctKey={correct.name}
          selectedKey={selected}
          revealed={revealed}
          onSelect={onSelect}
        />
        {revealed && (
          <div className="btn-row" style={{ marginTop: '0.75rem' }}>
            <button className="btn btn-good" onClick={next}>
              Next question →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
