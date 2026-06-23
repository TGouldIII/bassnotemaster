import type { TabKey } from './TabBar';

export default function Home({ onNavigate }: { onNavigate: (tab: TabKey) => void }) {
  return (
    <div>
      <div className="card">
        <h2>Welcome to EarLoop</h2>
        <p className="muted">
          Train your ear with interval, scale-degree, and chord drills — then drop a recording
          of a solo into the Looper to slow it down, loop the tricky bits, and learn it phrase by
          phrase.
        </p>
      </div>

      <div className="card">
        <h2>🎧 Ear Trainer</h2>
        <p className="muted">Sharpen relative pitch with quick, repeatable drills.</p>
        <div className="btn-row">
          <button className="btn btn-primary" onClick={() => onNavigate('ear')}>
            Start training
          </button>
        </div>
      </div>

      <div className="card">
        <h2>🔁 Looper</h2>
        <p className="muted">
          Import an audio file or record live, then slow it down without changing pitch and loop
          any section to learn it by ear.
        </p>
        <div className="btn-row">
          <button className="btn btn-primary" onClick={() => onNavigate('looper')}>
            Open looper
          </button>
        </div>
      </div>

      <div className="card">
        <h2>📚 Library</h2>
        <p className="muted">Revisit saved tracks and the phrase chunks you've marked for practice.</p>
        <div className="btn-row">
          <button className="btn" onClick={() => onNavigate('library')}>
            View library
          </button>
        </div>
      </div>
    </div>
  );
}
