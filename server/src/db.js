const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(path.join(dataDir, 'workout.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
CREATE TABLE IF NOT EXISTS profile (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  workout_types TEXT NOT NULL DEFAULT '[]',
  sessions_per_week INTEGER NOT NULL DEFAULT 3,
  equipment TEXT NOT NULL DEFAULT '[]',
  onboarded INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS exercises (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,           -- strength | cardio | mobility
  muscle_group TEXT,
  equipment TEXT NOT NULL,          -- json array of equipment tags required
  unit TEXT NOT NULL DEFAULT 'weight' -- weight | time | distance | bodyweight
);

CREATE TABLE IF NOT EXISTS workouts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,               -- ISO date
  workout_type TEXT NOT NULL,       -- e.g. Strength, Running, Yoga
  duration_minutes INTEGER,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  workout_id INTEGER NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
  exercise_id INTEGER NOT NULL REFERENCES exercises(id),
  set_number INTEGER NOT NULL,
  reps INTEGER,
  weight_kg REAL,
  distance_km REAL,
  duration_seconds INTEGER,
  rpe REAL
);
`);

// Seed exercise library once
const count = db.prepare('SELECT COUNT(*) AS c FROM exercises').get().c;
if (count === 0) {
  const seed = db.prepare(
    `INSERT INTO exercises (name, category, muscle_group, equipment, unit) VALUES (?, ?, ?, ?, ?)`
  );
  const insertMany = db.transaction((rows) => {
    for (const r of rows) seed.run(r.name, r.category, r.muscle_group, JSON.stringify(r.equipment), r.unit);
  });
  insertMany([
    { name: 'Barbell Back Squat', category: 'strength', muscle_group: 'Legs', equipment: ['barbell', 'rack'], unit: 'weight' },
    { name: 'Barbell Bench Press', category: 'strength', muscle_group: 'Chest', equipment: ['barbell', 'bench'], unit: 'weight' },
    { name: 'Deadlift', category: 'strength', muscle_group: 'Back', equipment: ['barbell'], unit: 'weight' },
    { name: 'Overhead Press', category: 'strength', muscle_group: 'Shoulders', equipment: ['barbell'], unit: 'weight' },
    { name: 'Barbell Row', category: 'strength', muscle_group: 'Back', equipment: ['barbell'], unit: 'weight' },
    { name: 'Dumbbell Lunge', category: 'strength', muscle_group: 'Legs', equipment: ['dumbbells'], unit: 'weight' },
    { name: 'Dumbbell Shoulder Press', category: 'strength', muscle_group: 'Shoulders', equipment: ['dumbbells'], unit: 'weight' },
    { name: 'Goblet Squat', category: 'strength', muscle_group: 'Legs', equipment: ['dumbbells'], unit: 'weight' },
    { name: 'Kettlebell Swing', category: 'strength', muscle_group: 'Full Body', equipment: ['kettlebell'], unit: 'weight' },
    { name: 'Pull-up', category: 'strength', muscle_group: 'Back', equipment: ['pull-up bar'], unit: 'bodyweight' },
    { name: 'Push-up', category: 'strength', muscle_group: 'Chest', equipment: ['bodyweight'], unit: 'bodyweight' },
    { name: 'Bodyweight Squat', category: 'strength', muscle_group: 'Legs', equipment: ['bodyweight'], unit: 'bodyweight' },
    { name: 'Plank', category: 'strength', muscle_group: 'Core', equipment: ['bodyweight'], unit: 'time' },
    { name: 'Lat Pulldown', category: 'strength', muscle_group: 'Back', equipment: ['cable machine'], unit: 'weight' },
    { name: 'Leg Press', category: 'strength', muscle_group: 'Legs', equipment: ['machine'], unit: 'weight' },
    { name: 'Cable Row', category: 'strength', muscle_group: 'Back', equipment: ['cable machine'], unit: 'weight' },
    { name: 'Resistance Band Row', category: 'strength', muscle_group: 'Back', equipment: ['resistance bands'], unit: 'bodyweight' },
    { name: 'Running', category: 'cardio', muscle_group: 'Full Body', equipment: ['bodyweight'], unit: 'distance' },
    { name: 'Cycling', category: 'cardio', muscle_group: 'Legs', equipment: ['bike'], unit: 'distance' },
    { name: 'Rowing Machine', category: 'cardio', muscle_group: 'Full Body', equipment: ['rowing machine'], unit: 'distance' },
    { name: 'Jump Rope', category: 'cardio', muscle_group: 'Full Body', equipment: ['jump rope'], unit: 'time' },
    { name: 'Yoga Flow', category: 'mobility', muscle_group: 'Full Body', equipment: ['bodyweight', 'yoga mat'], unit: 'time' },
    { name: 'Mobility / Stretching', category: 'mobility', muscle_group: 'Full Body', equipment: ['bodyweight'], unit: 'time' },
  ]);
}

module.exports = db;
