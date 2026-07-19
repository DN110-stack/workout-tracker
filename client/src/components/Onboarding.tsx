import { useState } from 'react';
import { api } from '../api';
import type { Profile } from '../types';

const WORKOUT_TYPES = [
  'Strength Training',
  'Running',
  'Cycling',
  'HIIT / Cardio',
  'Yoga / Mobility',
  'Bodyweight / Calisthenics',
  'Rowing',
  'Swimming',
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

export default function Onboarding({ onDone }: { onDone: (p: Profile) => void }) {
  const [step, setStep] = useState(0);
  const [types, setTypes] = useState<string[]>([]);
  const [frequency, setFrequency] = useState(3);
  const [equipment, setEquipment] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const toggle = (list: string[], setList: (v: string[]) => void, item: string) => {
    setList(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const steps = ['Workout style', 'Training frequency', 'Equipment'];

  const canNext = step === 0 ? types.length > 0 : step === 2 ? equipment.length > 0 : true;

  const submit = async () => {
    setSaving(true);
    const profile = await api.saveProfile({
      workout_types: types,
      sessions_per_week: frequency,
      equipment,
      onboarded: true,
    });
    setSaving(false);
    onDone(profile);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-xl">
        <div className="mb-8 text-center">
          <p className="font-mono text-xs tracking-[0.3em] text-amber uppercase mb-2">Set up</p>
          <h1 className="font-display text-4xl text-bone uppercase">Load your profile</h1>
          <p className="text-bone-dim/70 mt-2 text-sm">
            Three quick questions so Iron Log can build the right plan around you.
          </p>
        </div>

        {/* progress: plate stack indicator */}
        <div className="flex items-center gap-2 mb-8 justify-center">
          {steps.map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <div
                className={`h-9 w-9 rounded-full border-2 flex items-center justify-center font-mono text-sm transition-colors ${
                  i <= step
                    ? 'bg-amber border-amber text-graphite-950'
                    : 'border-graphite-700 text-bone-dim/50'
                }`}
              >
                {i + 1}
              </div>
              {i < steps.length - 1 && (
                <div className={`h-0.5 w-8 ${i < step ? 'bg-amber' : 'bg-graphite-700'}`} />
              )}
            </div>
          ))}
        </div>

        <div className="bg-graphite-900 border border-graphite-700 rounded-lg p-6 sm:p-8">
          {step === 0 && (
            <div>
              <h2 className="font-display text-xl uppercase text-bone mb-1">What do you like training?</h2>
              <p className="text-bone-dim/60 text-sm mb-5">Pick as many as apply — you can change these later.</p>
              <div className="grid grid-cols-2 gap-2">
                {WORKOUT_TYPES.map((t) => (
                  <button
                    key={t}
                    onClick={() => toggle(types, setTypes, t)}
                    className={`text-left px-3 py-2.5 rounded-md border text-sm transition-colors ${
                      types.includes(t)
                        ? 'bg-amber/15 border-amber text-amber'
                        : 'border-graphite-700 text-bone-dim hover:border-steel'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 className="font-display text-xl uppercase text-bone mb-1">How often do you want to train?</h2>
              <p className="text-bone-dim/60 text-sm mb-6">Sessions per week — this sets your weekly goal.</p>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min={1}
                  max={7}
                  value={frequency}
                  onChange={(e) => setFrequency(Number(e.target.value))}
                  className="flex-1 accent-amber"
                />
                <div className="font-mono text-3xl text-amber w-16 text-center">{frequency}</div>
              </div>
              <div className="flex justify-between text-xs text-bone-dim/50 mt-2 font-mono">
                <span>1 / wk</span>
                <span>7 / wk</span>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="font-display text-xl uppercase text-bone mb-1">What equipment can you access?</h2>
              <p className="text-bone-dim/60 text-sm mb-5">
                We'll only suggest exercises you can actually do.
              </p>
              <div className="grid grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
                {EQUIPMENT_OPTIONS.map((eq) => (
                  <button
                    key={eq.key}
                    onClick={() => toggle(equipment, setEquipment, eq.key)}
                    className={`text-left px-3 py-2.5 rounded-md border text-sm transition-colors ${
                      equipment.includes(eq.key)
                        ? 'bg-amber/15 border-amber text-amber'
                        : 'border-graphite-700 text-bone-dim hover:border-steel'
                    }`}
                  >
                    {eq.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-between mt-8">
            <button
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="px-4 py-2 text-sm text-bone-dim/60 disabled:opacity-0 hover:text-bone transition-colors"
            >
              Back
            </button>
            {step < 2 ? (
              <button
                onClick={() => canNext && setStep((s) => s + 1)}
                disabled={!canNext}
                className="px-5 py-2 rounded-md bg-amber text-graphite-950 font-medium text-sm disabled:opacity-40 hover:bg-amber-dim transition-colors"
              >
                Continue
              </button>
            ) : (
              <button
                onClick={submit}
                disabled={!canNext || saving}
                className="px-5 py-2 rounded-md bg-amber text-graphite-950 font-medium text-sm disabled:opacity-40 hover:bg-amber-dim transition-colors"
              >
                {saving ? 'Saving…' : 'Start training'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
