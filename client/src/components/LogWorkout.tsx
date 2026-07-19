import { useEffect, useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import { api } from '../api';
import type { Exercise, Profile, SetEntry } from '../types';

const todayIso = () => new Date().toISOString().slice(0, 10);

export default function LogWorkout({ profile, onSaved }: { profile: Profile; onSaved: () => void }) {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [date, setDate] = useState(todayIso());
  const [workoutType, setWorkoutType] = useState(profile.workout_types[0] || 'Strength Training');
  const [duration, setDuration] = useState<number | ''>('');
  const [notes, setNotes] = useState('');
  const [sets, setSets] = useState<SetEntry[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);

  useEffect(() => {
    api.getExercises(true).then(setExercises);
  }, []);

  const addSet = () => {
    if (exercises.length === 0) return;
    setSets((s) => [...s, { exercise_id: exercises[0].id }]);
  };

  const updateSet = (idx: number, patch: Partial<SetEntry>) => {
    setSets((s) => s.map((row, i) => (i === idx ? { ...row, ...patch } : row)));
  };

  const removeSet = (idx: number) => {
    setSets((s) => s.filter((_, i) => i !== idx));
  };

  const exerciseFor = (id: number) => exercises.find((e) => e.id === id);

  const submit = async () => {
    setSaving(true);
    try {
      await api.createWorkout({
        date,
        workout_type: workoutType,
        duration_minutes: duration === '' ? null : Number(duration),
        notes: notes || null,
        sets: sets.map((s) => ({
          exercise_id: s.exercise_id,
          reps: s.reps ?? null,
          weight_kg: s.weight_kg ?? null,
          distance_km: s.distance_km ?? null,
          duration_seconds: s.duration_seconds ?? null,
          rpe: s.rpe ?? null,
        })),
      });
      setSets([]);
      setNotes('');
      setDuration('');
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 2000);
      onSaved();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <div>
        <p className="font-mono text-xs tracking-[0.3em] text-amber uppercase mb-1">New entry</p>
        <h1 className="font-display text-3xl uppercase text-bone">Log a workout</h1>
      </div>

      <div className="bg-graphite-900 border border-graphite-700 rounded-lg p-5 space-y-4">
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Date">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="input"
            />
          </Field>
          <Field label="Type">
            <select value={workoutType} onChange={(e) => setWorkoutType(e.target.value)} className="input">
              {(profile.workout_types.length ? profile.workout_types : ['Strength Training']).map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </Field>
          <Field label="Duration (min)">
            <input
              type="number"
              min={0}
              value={duration}
              onChange={(e) => setDuration(e.target.value === '' ? '' : Number(e.target.value))}
              placeholder="45"
              className="input"
            />
          </Field>
        </div>
        <Field label="Notes">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="How did it feel?"
            rows={2}
            className="input resize-none"
          />
        </Field>
      </div>

      <div className="bg-graphite-900 border border-graphite-700 rounded-lg p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg uppercase text-bone">Sets</h2>
          <button
            onClick={addSet}
            disabled={exercises.length === 0}
            className="flex items-center gap-1.5 text-sm text-amber hover:text-amber-dim transition-colors disabled:opacity-40"
          >
            <Plus size={16} /> Add set
          </button>
        </div>

        {exercises.length === 0 && (
          <p className="text-bone-dim/50 text-sm">
            No exercises match your equipment yet — check Settings to update what you have access to.
          </p>
        )}

        {sets.length === 0 && exercises.length > 0 && (
          <p className="text-bone-dim/50 text-sm">No sets added yet.</p>
        )}

        <div className="space-y-2">
          {sets.map((set, idx) => {
            const ex = exerciseFor(set.exercise_id);
            return (
              <div key={idx} className="flex flex-wrap items-center gap-2 bg-graphite-800 rounded-md p-3">
                <select
                  value={set.exercise_id}
                  onChange={(e) => updateSet(idx, { exercise_id: Number(e.target.value) })}
                  className="input flex-1 min-w-[180px]"
                >
                  {exercises.map((e) => (
                    <option key={e.id} value={e.id}>{e.name}</option>
                  ))}
                </select>

                {(ex?.unit === 'weight') && (
                  <>
                    <NumInput placeholder="reps" value={set.reps} onChange={(v) => updateSet(idx, { reps: v })} />
                    <NumInput placeholder="kg" value={set.weight_kg} onChange={(v) => updateSet(idx, { weight_kg: v })} />
                  </>
                )}
                {ex?.unit === 'bodyweight' && (
                  <NumInput placeholder="reps" value={set.reps} onChange={(v) => updateSet(idx, { reps: v })} />
                )}
                {ex?.unit === 'distance' && (
                  <NumInput placeholder="km" step="0.1" value={set.distance_km} onChange={(v) => updateSet(idx, { distance_km: v })} />
                )}
                {ex?.unit === 'time' && (
                  <NumInput placeholder="seconds" value={set.duration_seconds} onChange={(v) => updateSet(idx, { duration_seconds: v })} />
                )}

                <button onClick={() => removeSet(idx)} className="text-bone-dim/50 hover:text-rust transition-colors ml-auto">
                  <Trash2 size={16} />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={submit}
          disabled={saving}
          className="px-5 py-2.5 rounded-md bg-amber text-graphite-950 font-medium text-sm hover:bg-amber-dim transition-colors disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save workout'}
        </button>
        {savedFlash && <span className="text-sm text-amber font-mono">Saved ✓</span>}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs text-bone-dim/60 mb-1.5 font-mono uppercase tracking-wide">{label}</span>
      {children}
    </label>
  );
}

function NumInput({
  placeholder,
  value,
  onChange,
  step,
}: {
  placeholder: string;
  value: number | null | undefined;
  onChange: (v: number | null) => void;
  step?: string;
}) {
  return (
    <input
      type="number"
      step={step}
      placeholder={placeholder}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
      className="input w-24 font-mono"
    />
  );
}
