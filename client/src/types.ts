export interface Profile {
  id: number;
  workout_types: string[];
  sessions_per_week: number;
  equipment: string[];
  onboarded: boolean;
  updated_at: string;
}

export interface Exercise {
  id: number;
  name: string;
  category: 'strength' | 'cardio' | 'mobility';
  muscle_group: string;
  equipment: string[];
  unit: 'weight' | 'time' | 'distance' | 'bodyweight';
}

export interface SetEntry {
  id?: number;
  exercise_id: number;
  exercise_name?: string;
  unit?: string;
  set_number?: number;
  reps?: number | null;
  weight_kg?: number | null;
  distance_km?: number | null;
  duration_seconds?: number | null;
  rpe?: number | null;
}

export interface Workout {
  id: number;
  date: string;
  workout_type: string;
  duration_minutes: number | null;
  notes: string | null;
  created_at: string;
  sets: SetEntry[];
}

export interface StatsSummary {
  totalWorkouts: number;
  sessionsLast7Days: number;
  totalVolumeKg: number;
  currentStreakDays: number;
}
