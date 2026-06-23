import { useState } from 'react';
import EarTrainer from './components/eartrainer/EarTrainer';
import Home from './components/Home';
import Library from './components/library/Library';
import Looper from './components/looper/Looper';
import TabBar from './components/TabBar';
import type { TabKey } from './components/TabBar';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [looperOpenTrackId, setLooperOpenTrackId] = useState<string | null>(null);

  function openTrackInLooper(trackId: string) {
    setLooperOpenTrackId(trackId);
    setActiveTab('looper');
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>EarLoop</h1>
      </header>
      <main className="app-main">
        {activeTab === 'home' && <Home onNavigate={setActiveTab} />}
        {activeTab === 'ear' && <EarTrainer />}
        {activeTab === 'looper' && (
          <Looper openTrackId={looperOpenTrackId} onOpened={() => setLooperOpenTrackId(null)} />
        )}
        {activeTab === 'library' && <Library onOpenTrack={openTrackInLooper} />}
      </main>
      <TabBar active={activeTab} onChange={setActiveTab} />
    </div>
  );
}
