// Renders a streak as chalk-style tally marks, grouped in fives (4 verticals + 1 diagonal strike)
export default function TallyStreak({ count }: { count: number }) {
  const groups = Math.floor(count / 5);
  const remainder = count % 5;

  const Group = ({ n, key }: { n: number; key: number }) => (
    <div key={key} className="relative flex items-end gap-[3px] h-8">
      {Array.from({ length: Math.min(n, 4) }).map((_, i) => (
        <div key={i} className="tally-mark h-8 bg-bone-dim/80" />
      ))}
      {n === 5 && (
        <div className="absolute left-[-2px] right-[-2px] top-1/2 h-[3px] bg-amber rotate-[-28deg]" />
      )}
    </div>
  );

  if (count === 0) {
    return <p className="text-bone-dim/50 text-sm">No streak yet — log a workout to start one.</p>;
  }

  return (
    <div className="flex flex-wrap items-end gap-3">
      {Array.from({ length: groups }).map((_, i) => (
        <Group n={5} key={i} />
      ))}
      {remainder > 0 && <Group n={remainder} key={groups} />}
    </div>
  );
}
