import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { calculateStreaks } from '../lib/streaks';
import type { Habit, HabitLog } from '../types';
import AddHabitForm from './AddHabitForm';
import HabitCalendar from './HabitCalendar';

interface HabitListProps {
  onHabitCountChange?: (count: number) => void;
}

const colorDotClassMap = {
  cool: 'bg-accentCool',
  mid: 'bg-accentMid',
  hot: 'bg-accentHot',
  success: 'bg-success',
  border: 'bg-border',
} as const;

export default function HabitList({ onHabitCountChange }: HabitListProps) {
  const { user } = useAuth();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<Record<string, HabitLog[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHabits = async () => {
      const { data: habitsData, error: habitsError } = await supabase.from('habits').select('*').order('created_at', { ascending: true });
      if (habitsError) {
        console.error(habitsError);
        setLoading(false);
        return;
      }

      const nextHabits = habitsData ?? [];
      setHabits(nextHabits as Habit[]);
      onHabitCountChange?.(nextHabits.length);

      const logsByHabit = {} as Record<string, HabitLog[]>;
      for (const habit of nextHabits) {
        const { data: habitLogs, error: logsError } = await supabase.from('habit_logs').select('*').eq('habit_id', habit.id).order('date', { ascending: true });
        if (!logsError) {
          logsByHabit[habit.id] = (habitLogs ?? []) as HabitLog[];
        }
      }
      setLogs(logsByHabit);
      setLoading(false);
    };

    loadHabits();
  }, [onHabitCountChange]);

  const handleAddHabit = async (habit: Habit) => {
    if (!user?.id) return;

    const payload = { ...habit, user_id: user.id };
    const { data, error } = await supabase.from('habits').insert(payload).select().single();
    if (error) {
      console.error(error);
      return;
    }
    const createdHabit = data as Habit;
    setHabits((current) => {
      const nextHabits = [...current, createdHabit];
      onHabitCountChange?.(nextHabits.length);
      return nextHabits;
    });
    setLogs((current) => ({ ...current, [createdHabit.id]: [] }));
  };

  const handleDeleteHabit = async (habitId: string) => {
    const { error } = await supabase.from('habits').delete().eq('id', habitId);
    if (error) {
      console.error(error);
      return;
    }
    setHabits((current) => {
      const nextHabits = current.filter((habit) => habit.id !== habitId);
      onHabitCountChange?.(nextHabits.length);
      return nextHabits;
    });
    setLogs((current) => {
      const next = { ...current };
      delete next[habitId];
      return next;
    });
  };

  const handleToggleLog = async (habitId: string, date: string) => {
    const currentLogs = logs[habitId] ?? [];
    const existing = currentLogs.find((log) => log.date === date);

    if (existing) {
      const { error } = await supabase.from('habit_logs').delete().eq('id', existing.id);
      if (error) {
        console.error(error);
        return;
      }
      setLogs((current) => ({
        ...current,
        [habitId]: (current[habitId] ?? []).filter((log) => log.id !== existing.id),
      }));
      return;
    }

    const { data, error } = await supabase.from('habit_logs').insert({ habit_id: habitId, date, completed: true }).select().single();
    if (error) {
      console.error(error);
      return;
    }

    setLogs((current) => ({
      ...current,
      [habitId]: [...(current[habitId] ?? []), data as HabitLog],
    }));
  };

  const habitCards = useMemo(
    () =>
      habits.map((habit) => {
        const habitLogs = logs[habit.id] ?? [];
        const streakInfo = calculateStreaks(habitLogs);
        return (
          <div key={habit.id} className="rounded-2xl border border-border bg-surface/90 p-5 shadow-lg shadow-black/20">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className={`h-3 w-3 rounded-full ${colorDotClassMap[habit.color as keyof typeof colorDotClassMap]}`} />
                <div>
                  <h3 className="text-lg font-semibold text-text">{habit.name}</h3>
                  <p className="font-mono text-xs text-muted">Streak {streakInfo.current}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteHabit(habit.id)}
                className="rounded-lg border border-border px-2 py-1 text-xs text-muted transition hover:border-accentHot hover:text-accentHot"
              >
                Delete
              </button>
            </div>
            <HabitCalendar habit={habit} logs={habitLogs} onToggle={(date) => handleToggleLog(habit.id, date)} />
          </div>
        );
      }),
    [habits, logs],
  );

  if (loading) {
    return <div className="flex justify-center py-10 text-muted">Loading habits…</div>;
  }

  return (
    <div className="space-y-6">
      <AddHabitForm onAdd={handleAddHabit} />
      {habits.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface/60 p-8 text-center text-muted">
          No habits yet. Start by adding your first routine.
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">{habitCards}</div>
      )}
    </div>
  );
}
