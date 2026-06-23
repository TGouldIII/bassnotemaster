import { useCallback, useState } from 'react';
import { playChord } from '../../lib/audioEngine';
import { CHORDS, randomInt } from '../../lib/theory';
import { useDrillStats } from '../../lib/useDrillStats';
import ChoiceGrid from './ChoiceGrid';
import StatRow from './StatRow';

interface Question {
  rootMidi: number;
  chordIndex: number;
}

function generateQuestion(): Question {
  return {
    rootMidi: randomInt(45, 57),
    chordIndex: randomInt(0, CHORDS.length - 1),
  };
}

export default function ChordDrill() {
  const [question, setQuestion] = useState<Question>(() => generateQuestion());
  const [selected, setSelected] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const { stats, recordAnswer, reset } = useDrillStats();

  const correct = CHORDS[question.chordIndex];

  const play = useCallback(() => {
    playChord(correct.intervals.map((semi) => question.rootMidi + semi));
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
        <h2>Chord Quality</h2>
        <p className="muted">A chord plays as a block. Identify its quality.</p>
        <StatRow stats={stats} />
        <div className="btn-row">
          <button className="btn btn-primary" onClick={play}>
            ▶ Play chord
          </button>
          <button className="btn" onClick={reset}>
            Reset score
          </button>
        </div>
        <ChoiceGrid
          choices={CHORDS.map((c) => ({ key: c.name, label: c.label }))}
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
