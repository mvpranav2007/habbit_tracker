export interface Habit {
  id: string;
  user_id: string;
  name: string;
  color: string;
  created_at: string;
}

export interface HabitLog {
  id: string;
  habit_id: string;
  date: string;
  completed: boolean;
}

export interface StreakInfo {
  current: number;
  longest: number;
}
