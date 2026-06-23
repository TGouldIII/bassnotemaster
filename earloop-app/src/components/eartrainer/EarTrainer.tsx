import { useState } from 'react';
import ChordDrill from './ChordDrill';
import IntervalDrill from './IntervalDrill';
import ScaleDegreeDrill from './ScaleDegreeDrill';

type DrillKey = 'interval' | 'scaleDegree' | 'chord';

const DRILLS: { key: DrillKey; label: string }[] = [
  { key: 'interval', label: 'Intervals' },
  { key: 'scaleDegree', label: 'Scale Degrees' },
  { key: 'chord', label: 'Chords' },
];

export default function EarTrainer() {
  const [drill, setDrill] = useState<DrillKey>('interval');

  return (
    <div>
      <div className="sub-tabs">
        {DRILLS.map((d) => (
          <button
            key={d.key}
            className={`sub-tab${drill === d.key ? ' active' : ''}`}
            onClick={() => setDrill(d.key)}
          >
            {d.label}
          </button>
        ))}
      </div>
      {drill === 'interval' && <IntervalDrill />}
      {drill === 'scaleDegree' && <ScaleDegreeDrill />}
      {drill === 'chord' && <ChordDrill />}
    </div>
  );
}
