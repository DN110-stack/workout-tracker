import { Dumbbell, LayoutDashboard, PlusCircle, History, Settings } from 'lucide-react';

export type Tab = 'dashboard' | 'log' | 'history' | 'settings';

const TABS: { key: Tab; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'log', label: 'Log Workout', icon: PlusCircle },
  { key: 'history', label: 'History', icon: History },
  { key: 'settings', label: 'Settings', icon: Settings },
];

export default function Nav({ active, onChange }: { active: Tab; onChange: (t: Tab) => void }) {
  return (
    <header className="border-b border-graphite-700 bg-graphite-900 sticky top-0 z-10">
      <div className="max-w-4xl mx-auto px-4 flex items-center justify-between h-16">
        <div className="flex items-center gap-2">
          <Dumbbell size={22} className="text-amber" />
          <span className="font-display text-xl uppercase tracking-wide text-bone">Iron Log</span>
        </div>
        <nav className="flex gap-1">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => onChange(key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-colors ${
                active === key
                  ? 'bg-amber/15 text-amber'
                  : 'text-bone-dim/70 hover:text-bone hover:bg-graphite-800'
              }`}
            >
              <Icon size={16} />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
