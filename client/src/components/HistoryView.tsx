import { useEffect, useState } from 'react';
import { Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { api } from '../api';
import type { Workout } from '../types';

export default function HistoryView({ refreshKey }: { refreshKey: number }) {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [expanded, setExpanded] = useState<number | null>(null);

  useEffect(() => {
    api.getWorkouts().then(setWorkouts);
  }, [refreshKey]);

  const remove = async (id: number) => {
    await api.deleteWorkout(id);
    setWorkouts((w) => w.filter((x) => x.id !== id));
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-4">
      <div>
        <p className="font-mono text-xs tracking-[0.3em] text-amber uppercase mb-1">Log book</p>
        <h1 className="font-display text-3xl uppercase text-bone">History</h1>
      </div>

      {workouts.length === 0 && (
        <p className="text-bone-dim/50 text-sm py-12 text-center">
          Nothing logged yet — head to "Log Workout" to add your first session.
        </p>
      )}

      <div className="space-y-2">
        {workouts.map((w) => {
          const isOpen = expanded === w.id;
          return (
            <div key={w.id} className="bg-graphite-900 border border-graphite-700 rounded-lg overflow-hidden">
              <button
                onClick={() => setExpanded(isOpen ? null : w.id)}
                className="w-full flex items-center justify-between p-4 text-left"
              >
                <div>
                  <div className="font-display uppercase text-bone">{w.workout_type}</div>
                  <div className="text-bone-dim/60 text-xs font-mono mt-0.5">
                    {w.date}{w.duration_minutes ? ` · ${w.duration_minutes} min` : ''} · {w.sets.length} set{w.sets.length === 1 ? '' : 's'}
                  </div>
                </div>
                {isOpen ? <ChevronUp size={18} className="text-bone-dim/50" /> : <ChevronDown size={18} className="text-bone-dim/50" />}
              </button>

              {isOpen && (
                <div className="border-t border-graphite-700 p-4 space-y-3">
                  {w.notes && <p className="text-sm text-bone-dim/80 italic">"{w.notes}"</p>}
                  {w.sets.length > 0 && (
                    <table className="w-full text-sm font-mono">
                      <thead>
                        <tr className="text-bone-dim/50 text-xs uppercase">
                          <th className="text-left font-normal pb-1">Exercise</th>
                          <th className="text-right font-normal pb-1">Detail</th>
                        </tr>
                      </thead>
                      <tbody>
                        {w.sets.map((s, i) => (
                          <tr key={i} className="border-t border-graphite-800">
                            <td className="py-1.5 text-bone">{s.exercise_name}</td>
                            <td className="py-1.5 text-right text-amber">{formatSet(s)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                  <button
                    onClick={() => remove(w.id)}
                    className="flex items-center gap-1.5 text-xs text-bone-dim/50 hover:text-rust transition-colors pt-1"
                  >
                    <Trash2 size={14} /> Delete workout
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function formatSet(s: Workout['sets'][number]) {
  const parts: string[] = [];
  if (s.reps != null) parts.push(`${s.reps} reps`);
  if (s.weight_kg != null) parts.push(`${s.weight_kg} kg`);
  if (s.distance_km != null) parts.push(`${s.distance_km} km`);
  if (s.duration_seconds != null) parts.push(`${s.duration_seconds}s`);
  return parts.join(' × ') || '—';
}
