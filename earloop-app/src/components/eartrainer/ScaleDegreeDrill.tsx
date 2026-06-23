import { useCallback, useState } from 'react';
import { playNote, playRootReference, REFERENCE_CADENCE_MS } from '../../lib/audioEngine';
import { randomInt, SCALE_DEGREES } from '../../lib/theory';
import { useDrillStats } from '../../lib/useDrillStats';
import ChoiceGrid from './ChoiceGrid';
import StatRow from './StatRow';

interface Question {
  rootMidi: number;
  degreeIndex: number;
}

function generateQuestion(): Question {
  return {
    rootMidi: randomInt(48, 60),
    degreeIndex: randomInt(0, SCALE_DEGREES.length - 1),
  };
}

export default function ScaleDegreeDrill() {
  const [question, setQuestion] = useState<Question>(() => generateQuestion());
  const [selected, setSelected] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const { stats, recordAnswer, reset } = useDrillStats();

  const correct = SCALE_DEGREES[question.degreeIndex];

  const play = useCallback(() => {
    playRootReference(question.rootMidi);
    window.setTimeout(() => {
      playNote(question.rootMidi + correct.semitones);
    }, REFERENCE_CADENCE_MS);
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
        <h2>Scale Degree (Relative Pitch)</h2>
        <p className="muted">
          A short cadence establishes the key ("Do"), then a target note plays. Name its scale
          degree.
        </p>
        <StatRow stats={stats} />
        <div className="btn-row">
          <button className="btn btn-primary" onClick={play}>
            ▶ Play cadence + note
          </button>
          <button className="btn" onClick={reset}>
            Reset score
          </button>
        </div>
        <ChoiceGrid
          choices={SCALE_DEGREES.map((d) => ({ key: d.name, label: d.label }))}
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
