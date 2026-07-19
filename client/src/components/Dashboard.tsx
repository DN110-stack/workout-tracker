import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Flame, Calendar, Weight, Target } from 'lucide-react';
import { api } from '../api';
import type { Profile, StatsSummary } from '../types';
import TallyStreak from './TallyStreak';

export default function Dashboard({ profile }: { profile: Profile }) {
  const [summary, setSummary] = useState<StatsSummary | null>(null);
  const [volumeData, setVolumeData] = useState<{ week: string; volume: number }[]>([]);

  useEffect(() => {
    api.getSummary().then(setSummary);
    api.getVolumeByWeek().then((rows) =>
      setVolumeData(rows.slice(-8).map((r) => ({ ...r, week: formatWeek(r.week) })))
    );
  }, []);

  const goalProgress = summary ? Math.min(1, summary.sessionsLast7Days / profile.sessions_per_week) : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <div>
        <p className="font-mono text-xs tracking-[0.3em] text-amber uppercase mb-1">Overview</p>
        <h1 className="font-display text-3xl uppercase text-bone">Your training log</h1>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard icon={Calendar} label="This week" value={`${summary?.sessionsLast7Days ?? '—'}/${profile.sessions_per_week}`} />
        <StatCard icon={Flame} label="Current streak" value={`${summary?.currentStreakDays ?? '—'} day${summary?.currentStreakDays === 1 ? '' : 's'}`} />
        <StatCard icon={Target} label="Total sessions" value={`${summary?.totalWorkouts ?? '—'}`} />
        <StatCard icon={Weight} label="Total volume" value={`${Math.round(summary?.totalVolumeKg ?? 0).toLocaleString()} kg`} />
      </div>

      <section className="bg-graphite-900 border border-graphite-700 rounded-lg p-5">
        <h2 className="font-display text-lg uppercase text-bone mb-1">Weekly goal</h2>
        <p className="text-bone-dim/60 text-sm mb-4">
          {summary?.sessionsLast7Days ?? 0} of {profile.sessions_per_week} sessions in the last 7 days
        </p>
        <div className="h-3 rounded-full bg-graphite-800 overflow-hidden">
          <div
            className="h-full bg-amber transition-all duration-500"
            style={{ width: `${goalProgress * 100}%` }}
          />
        </div>
      </section>

      <section className="bg-graphite-900 border border-graphite-700 rounded-lg p-5">
        <h2 className="font-display text-lg uppercase text-bone mb-1">Streak</h2>
        <p className="text-bone-dim/60 text-sm mb-4">Consecutive training days, tallied like a gym whiteboard.</p>
        <TallyStreak count={summary?.currentStreakDays ?? 0} />
      </section>

      <section className="bg-graphite-900 border border-graphite-700 rounded-lg p-5">
        <h2 className="font-display text-lg uppercase text-bone mb-1">Volume by week</h2>
        <p className="text-bone-dim/60 text-sm mb-4">Total reps × weight lifted, last 8 weeks.</p>
        {volumeData.length === 0 ? (
          <p className="text-bone-dim/50 text-sm py-8 text-center">
            Log a strength workout with weights to see volume here.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={volumeData} margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#3a3f45" vertical={false} />
              <XAxis dataKey="week" tick={{ fill: '#e7e1d4', fontSize: 12 }} axisLine={{ stroke: '#3a3f45' }} tickLine={false} />
              <YAxis tick={{ fill: '#e7e1d4', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#1f2225', border: '1px solid #3a3f45', borderRadius: 6, color: '#f3efe7' }}
                labelStyle={{ color: '#e3a33b' }}
              />
              <Bar dataKey="volume" fill="#e3a33b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </section>

      {profile.workout_types.length > 0 && (
        <section className="bg-graphite-900 border border-graphite-700 rounded-lg p-5">
          <h2 className="font-display text-lg uppercase text-bone mb-3">Your training styles</h2>
          <div className="flex flex-wrap gap-2">
            {profile.workout_types.map((t) => (
              <span key={t} className="px-3 py-1 rounded-full text-xs font-mono border border-steel text-bone-dim">
                {t}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: React.ComponentType<{ size?: number; className?: string }>; label: string; value: string }) {
  return (
    <div className="bg-graphite-900 border border-graphite-700 rounded-lg p-4">
      <Icon size={18} className="text-amber mb-2" />
      <div className="font-mono text-2xl text-bone">{value}</div>
      <div className="text-bone-dim/60 text-xs mt-0.5">{label}</div>
    </div>
  );
}

function formatWeek(isoWeek: string) {
  // isoWeek like "2026-28" (year-week)
  const [, week] = isoWeek.split('-');
  return `Wk ${Number(week)}`;
}
