import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { calculateStreaks } from '../lib/streaks';
import type { Habit, HabitLog } from '../types';

const accentCardClassMap = {
  cool: 'border-accentCool bg-accentCool/10 text-accentCool',
  mid: 'border-accentMid bg-accentMid/10 text-accentMid',
  hot: 'border-accentHot bg-accentHot/10 text-accentHot',
  success: 'border-success bg-success/10 text-success',
  border: 'border-border bg-surface/80 text-text',
} as const;

export default function Stats() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<Record<string, HabitLog[]>>({});

  useEffect(() => {
    const loadStats = async () => {
      const { data: habitsData } = await supabase.from('habits').select('*');
      const nextHabits = (habitsData ?? []) as Habit[];
      setHabits(nextHabits);

      const nextLogs = {} as Record<string, HabitLog[]>;
      for (const habit of nextHabits) {
        const { data: habitLogs } = await supabase.from('habit_logs').select('*').eq('habit_id', habit.id);
        nextLogs[habit.id] = (habitLogs ?? []) as HabitLog[];
      }
      setLogs(nextLogs);
    };

    loadStats();
  }, []);

  const completionRate = useMemo(() => {
    const allLogs = Object.values(logs).flat();
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const recentLogs = allLogs.filter((log) => new Date(log.date) >= weekAgo && log.completed);
    const total = Object.values(logs).flat().filter((log) => new Date(log.date) >= weekAgo).length;
    return total === 0 ? 0 : Math.round((recentLogs.length / total) * 100);
  }, [logs]);

  const longestStreak = useMemo(() => {
    return Object.values(logs).reduce((best, habitLogs) => {
      return Math.max(best, calculateStreaks(habitLogs).longest);
    }, 0);
  }, [logs]);

  return (
    <div className="min-h-screen bg-bg px-4 py-6 text-text sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <header className="flex items-center justify-between rounded-2xl border border-border bg-surface/90 p-6">
          <div>
            <p className="font-mono text-sm uppercase tracking-[0.35em] text-accentCool">Stats</p>
            <h1 className="font-display text-3xl">Your progress snapshot</h1>
          </div>
          <Link to="/" className="rounded-xl border border-border px-4 py-2 text-sm text-text">Back to dashboard</Link>
        </header>

        <div className="grid gap-4 md:grid-cols-3">
          <div className={`rounded-2xl border p-6 ${accentCardClassMap.cool}`}>
            <p className="text-sm uppercase tracking-[0.3em]">Habits</p>
            <p className="mt-3 font-mono text-4xl">{habits.length}</p>
          </div>
          <div className={`rounded-2xl border p-6 ${accentCardClassMap.mid}`}>
            <p className="text-sm uppercase tracking-[0.3em]">This week</p>
            <p className="mt-3 font-mono text-4xl">{completionRate}%</p>
          </div>
          <div className={`rounded-2xl border p-6 ${accentCardClassMap.hot}`}>
            <p className="text-sm uppercase tracking-[0.3em]">Longest streak</p>
            <p className="mt-3 font-mono text-4xl">{longestStreak}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
