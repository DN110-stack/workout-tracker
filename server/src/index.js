const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;

// ---------- Profile ----------
app.get('/api/profile', (req, res) => {
  let profile = db.prepare('SELECT * FROM profile WHERE id = 1').get();
  if (!profile) {
    db.prepare(
      `INSERT INTO profile (id, workout_types, sessions_per_week, equipment, onboarded) VALUES (1, '[]', 3, '[]', 0)`
    ).run();
    profile = db.prepare('SELECT * FROM profile WHERE id = 1').get();
  }
  res.json({
    ...profile,
    workout_types: JSON.parse(profile.workout_types),
    equipment: JSON.parse(profile.equipment),
    onboarded: !!profile.onboarded,
  });
});

app.put('/api/profile', (req, res) => {
  const { workout_types = [], sessions_per_week = 3, equipment = [], onboarded = true } = req.body;
  db.prepare(
    `INSERT INTO profile (id, workout_types, sessions_per_week, equipment, onboarded, updated_at)
     VALUES (1, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(id) DO UPDATE SET
       workout_types = excluded.workout_types,
       sessions_per_week = excluded.sessions_per_week,
       equipment = excluded.equipment,
       onboarded = excluded.onboarded,
       updated_at = datetime('now')`
  ).run(JSON.stringify(workout_types), sessions_per_week, JSON.stringify(equipment), onboarded ? 1 : 0);
  const profile = db.prepare('SELECT * FROM profile WHERE id = 1').get();
  res.json({
    ...profile,
    workout_types: JSON.parse(profile.workout_types),
    equipment: JSON.parse(profile.equipment),
    onboarded: !!profile.onboarded,
  });
});

// ---------- Exercises ----------
app.get('/api/exercises', (req, res) => {
  const { equipmentOnly } = req.query;
  let rows = db.prepare('SELECT * FROM exercises ORDER BY category, name').all();
  rows = rows.map((r) => ({ ...r, equipment: JSON.parse(r.equipment) }));

  if (equipmentOnly === 'true') {
    const profile = db.prepare('SELECT equipment FROM profile WHERE id = 1').get();
    const owned = new Set(JSON.parse(profile?.equipment || '[]'));
    owned.add('bodyweight');
    rows = rows.filter((r) => r.equipment.every((e) => owned.has(e)));
  }
  res.json(rows);
});

// ---------- Workouts ----------
app.get('/api/workouts', (req, res) => {
  const workouts = db.prepare('SELECT * FROM workouts ORDER BY date DESC, id DESC').all();
  const setStmt = db.prepare(
    `SELECT sets.*, exercises.name AS exercise_name, exercises.unit AS unit
     FROM sets JOIN exercises ON exercises.id = sets.exercise_id
     WHERE workout_id = ? ORDER BY sets.id ASC`
  );
  const full = workouts.map((w) => ({ ...w, sets: setStmt.all(w.id) }));
  res.json(full);
});

app.post('/api/workouts', (req, res) => {
  const { date, workout_type, duration_minutes, notes, sets = [] } = req.body;
  if (!date || !workout_type) {
    return res.status(400).json({ error: 'date and workout_type are required' });
  }

  const insertWorkout = db.prepare(
    `INSERT INTO workouts (date, workout_type, duration_minutes, notes) VALUES (?, ?, ?, ?)`
  );
  const insertSet = db.prepare(
    `INSERT INTO sets (workout_id, exercise_id, set_number, reps, weight_kg, distance_km, duration_seconds, rpe)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const tx = db.transaction(() => {
    const info = insertWorkout.run(date, workout_type, duration_minutes || null, notes || null);
    const workoutId = info.lastInsertRowid;
    sets.forEach((s, idx) => {
      insertSet.run(
        workoutId,
        s.exercise_id,
        idx + 1,
        s.reps ?? null,
        s.weight_kg ?? null,
        s.distance_km ?? null,
        s.duration_seconds ?? null,
        s.rpe ?? null
      );
    });
    return workoutId;
  });

  const workoutId = tx();
  const workout = db.prepare('SELECT * FROM workouts WHERE id = ?').get(workoutId);
  res.status(201).json(workout);
});

app.delete('/api/workouts/:id', (req, res) => {
  db.prepare('DELETE FROM workouts WHERE id = ?').run(req.params.id);
  res.status(204).end();
});

// ---------- Stats ----------
app.get('/api/stats/summary', (req, res) => {
  const totalWorkouts = db.prepare('SELECT COUNT(*) AS c FROM workouts').get().c;
  const last7 = db
    .prepare(`SELECT COUNT(*) AS c FROM workouts WHERE date >= date('now', '-7 days')`)
    .get().c;
  const totalVolume = db
    .prepare(
      `SELECT COALESCE(SUM(reps * weight_kg), 0) AS v FROM sets WHERE reps IS NOT NULL AND weight_kg IS NOT NULL`
    )
    .get().v;
  const streak = computeStreak();
  res.json({ totalWorkouts, sessionsLast7Days: last7, totalVolumeKg: totalVolume, currentStreakDays: streak });
});

function computeStreak() {
  const dates = db
    .prepare(`SELECT DISTINCT date FROM workouts ORDER BY date DESC`)
    .all()
    .map((r) => r.date);
  if (dates.length === 0) return 0;
  let streak = 0;
  let cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  const dateSet = new Set(dates);
  // allow today OR yesterday as the start so a streak isn't broken before today's workout is logged
  const todayStr = cursor.toISOString().slice(0, 10);
  if (!dateSet.has(todayStr)) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (dateSet.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

app.get('/api/stats/exercise/:exerciseId', (req, res) => {
  const rows = db
    .prepare(
      `SELECT workouts.date AS date, sets.reps, sets.weight_kg, sets.distance_km, sets.duration_seconds
       FROM sets JOIN workouts ON workouts.id = sets.workout_id
       WHERE sets.exercise_id = ?
       ORDER BY workouts.date ASC`
    )
    .all(req.params.exerciseId);
  res.json(rows);
});

app.get('/api/stats/volume-by-week', (req, res) => {
  const rows = db
    .prepare(
      `SELECT strftime('%Y-%W', workouts.date) AS week, SUM(COALESCE(sets.reps,0) * COALESCE(sets.weight_kg,0)) AS volume
       FROM workouts LEFT JOIN sets ON sets.workout_id = workouts.id
       GROUP BY week ORDER BY week ASC`
    )
    .all();
  res.json(rows);
});

app.listen(PORT, () => {
  console.log(`Workout tracker API running on http://localhost:${PORT}`);
});
