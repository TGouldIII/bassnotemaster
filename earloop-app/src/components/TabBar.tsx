export type TabKey = 'home' | 'ear' | 'looper' | 'library';

const TABS: { key: TabKey; label: string; icon: string }[] = [
  { key: 'home', label: 'Home', icon: '🏠' },
  { key: 'ear', label: 'Ear Trainer', icon: '🎧' },
  { key: 'looper', label: 'Looper', icon: '🔁' },
  { key: 'library', label: 'Library', icon: '📚' },
];

export default function TabBar({ active, onChange }: { active: TabKey; onChange: (key: TabKey) => void }) {
  return (
    <nav className="tab-bar">
      {TABS.map((tab) => (
        <button
          key={tab.key}
          className={`tab-btn${active === tab.key ? ' active' : ''}`}
          onClick={() => onChange(tab.key)}
        >
          <span className="tab-icon">{tab.icon}</span>
          {tab.label}
        </button>
      ))}
    </nav>
  );
}
