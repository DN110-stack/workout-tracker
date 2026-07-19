import type { Profile, Exercise, Workout, StatsSummary } from './types';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  getProfile: () => request<Profile>('/profile'),
  saveProfile: (profile: Partial<Profile>) =>
    request<Profile>('/profile', { method: 'PUT', body: JSON.stringify(profile) }),

  getExercises: (equipmentOnly = false) =>
    request<Exercise[]>(`/exercises${equipmentOnly ? '?equipmentOnly=true' : ''}`),

  getWorkouts: () => request<Workout[]>('/workouts'),
  createWorkout: (payload: Partial<Workout>) =>
    request<Workout>('/workouts', { method: 'POST', body: JSON.stringify(payload) }),
  deleteWorkout: (id: number) => request<void>(`/workouts/${id}`, { method: 'DELETE' }),

  getSummary: () => request<StatsSummary>('/stats/summary'),
  getExerciseHistory: (exerciseId: number) => request<any[]>(`/stats/exercise/${exerciseId}`),
  getVolumeByWeek: () => request<{ week: string; volume: number }[]>('/stats/volume-by-week'),
};
