import { useState } from 'react';
import { api } from '../api';
import type { Profile } from '../types';

const WORKOUT_TYPES = [
  'Strength Training', 'Running', 'Cycling', 'HIIT / Cardio',
  'Yoga / Mobility', 'Bodyweight / Calisthenics', 'Rowing', 'Swimming',
];

const EQUIPMENT_OPTIONS: { key: string; label: string }[] = [
  { key: 'barbell', label: 'Barbell' },
  { key: 'rack', label: 'Squat Rack' },
  { key: 'bench', label: 'Bench' },
  { key: 'dumbbells', label: 'Dumbbells' },
  { key: 'kettlebell', label: 'Kettlebell' },
  { key: 'cable machine', label: 'Cable Machine' },
  { key: 'machine', label: 'Leg / Weight Machines' },
  { key: 'resistance bands', label: 'Resistance Bands' },
  { key: 'pull-up bar', label: 'Pull-up Bar' },
  { key: 'bike', label: 'Bike / Spin Bike' },
  { key: 'rowing machine', label: 'Rowing Machine' },
  { key: 'jump rope', label: 'Jump Rope' },
  { key: 'yoga mat', label: 'Yoga Mat' },
  { key: 'bodyweight', label: 'Just my bodyweight' },
];

export default function SettingsView({ profile, onUpdated }: { profile: Profile; onUpdated: (p: Profile) => void }) {
  const [types, setTypes] = useState(profile.workout_types);
  const [frequency, setFrequency] = useState(profile.sessions_per_week);
  const [equipment, setEquipment] = useState(profile.equipment);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const toggle = (list: string[], setList: (v: string[]) => void, item: string) => {
    setList(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const save = async () => {
    setSaving(true);
    const updated = await api.saveProfile({ workout_types: types, sessions_per_week: frequency, equipment, onboarded: true });
    setSaving(false);
    setSaved(true);
    onUpdated(updated);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <div>
        <p className="font-mono text-xs tracking-[0.3em] text-amber uppercase mb-1">Preferences</p>
        <h1 className="font-display text-3xl uppercase text-bone">Settings</h1>
      </div>

      <section className="bg-graphite-900 border border-graphite-700 rounded-lg p-5">
        <h2 className="font-display text-lg uppercase text-bone mb-3">Workout styles</h2>
        <div className="grid grid-cols-2 gap-2">
          {WORKOUT_TYPES.map((t) => (
            <button
              key={t}
              onClick={() => toggle(types, setTypes, t)}
              className={`text-left px-3 py-2 rounded-md border text-sm transition-colors ${
                types.includes(t) ? 'bg-amber/15 border-amber text-amber' : 'border-graphite-700 text-bone-dim hover:border-steel'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </section>

      <section className="bg-graphite-900 border border-graphite-700 rounded-lg p-5">
        <h2 className="font-display text-lg uppercase text-bone mb-3">Sessions per week</h2>
        <div className="flex items-center gap-4">
          <input type="range" min={1} max={7} value={frequency} onChange={(e) => setFrequency(Number(e.target.value))} className="flex-1 accent-amber" />
          <div className="font-mono text-2xl text-amber w-12 text-center">{frequency}</div>
        </div>
      </section>

      <section className="bg-graphite-900 border border-graphite-700 rounded-lg p-5">
        <h2 className="font-display text-lg uppercase text-bone mb-3">Equipment access</h2>
        <div className="grid grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
          {EQUIPMENT_OPTIONS.map((eq) => (
            <button
              key={eq.key}
              onClick={() => toggle(equipment, setEquipment, eq.key)}
              className={`text-left px-3 py-2 rounded-md border text-sm transition-colors ${
                equipment.includes(eq.key) ? 'bg-amber/15 border-amber text-amber' : 'border-graphite-700 text-bone-dim hover:border-steel'
              }`}
            >
              {eq.label}
            </button>
          ))}
        </div>
      </section>

      <div className="flex items-center gap-3">
        <button
          onClick={save}
          disabled={saving}
          className="px-5 py-2.5 rounded-md bg-amber text-graphite-950 font-medium text-sm hover:bg-amber-dim transition-colors disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save changes'}
        </button>
        {saved && <span className="text-sm text-amber font-mono">Saved ✓</span>}
      </div>
    </div>
  );
}
