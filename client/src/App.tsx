import { useEffect, useState } from 'react';
import { api } from './api';
import type { Profile } from './types';
import Onboarding from './components/Onboarding';
import Nav, { type Tab } from './components/Nav';
import Dashboard from './components/Dashboard';
import LogWorkout from './components/LogWorkout';
import HistoryView from './components/HistoryView';
import SettingsView from './components/SettingsView';

export default function App() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('dashboard');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    api.getProfile().then((p) => {
      setProfile(p);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="font-mono text-bone-dim/50 text-sm">Loading…</p>
      </div>
    );
  }

  if (!profile || !profile.onboarded) {
    return <Onboarding onDone={setProfile} />;
  }

  return (
    <div className="min-h-screen">
      <Nav active={tab} onChange={setTab} />
      {tab === 'dashboard' && <Dashboard profile={profile} key={refreshKey} />}
      {tab === 'log' && (
        <LogWorkout
          profile={profile}
          onSaved={() => {
            setRefreshKey((k) => k + 1);
            setTab('dashboard');
          }}
        />
      )}
      {tab === 'history' && <HistoryView refreshKey={refreshKey} />}
      {tab === 'settings' && <SettingsView profile={profile} onUpdated={setProfile} />}
    </div>
  );
}
