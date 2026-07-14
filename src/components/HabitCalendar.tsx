import { useMemo } from 'react';
import type { Habit, HabitLog } from '../types';

interface HabitCalendarProps {
  habit: Habit;
  logs: HabitLog[];
  onToggle: (date: string) => Promise<void>;
}

const baseCellClass = 'flex h-8 w-8 items-center justify-center rounded-lg border text-[10px] font-medium sm:h-9 sm:w-9';

function getDayLabel(date: Date) {
  return date.toLocaleDateString('en', { month: 'short', day: 'numeric' });
}

export default function HabitCalendar({ habit, logs, onToggle }: HabitCalendarProps) {
  const dayEntries = useMemo(() => {
    const entries = [] as Array<{ date: string; label: string }>;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let index = 29; index >= 0; index -= 1) {
      const date = new Date(today);
      date.setDate(today.getDate() - index);
      entries.push({
        date: date.toISOString().slice(0, 10),
        label: getDayLabel(date),
      });
    }

    return entries;
  }, []);

  const streakClassMap = {
    cool: 'border-accentCool bg-accentCool text-bg',
    mid: 'border-accentMid bg-accentMid text-bg',
    hot: 'border-accentHot bg-accentHot text-bg',
    success: 'border-success bg-success text-bg',
    border: 'border-border bg-surface text-text',
  } as const;

  const completedDates = new Set(logs.filter((log) => log.completed).map((log) => log.date));

  const getStreakLength = (dateKey: string) => {
    const target = new Date(`${dateKey}T00:00:00`);
    let streak = 0;
    let cursor = new Date(target);

    while (completedDates.has(cursor.toISOString().slice(0, 10))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    return streak;
  };

  return (
    <div className="mt-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-semibold text-text">Last 30 days</p>
        <p className="font-mono text-xs text-muted">{habit.name}</p>
      </div>
      <div className="grid grid-cols-10 gap-2">
        {dayEntries.map((day) => {
          const isComplete = completedDates.has(day.date);
          const streakLength = isComplete ? getStreakLength(day.date) : 0;
          const colorClass = isComplete
            ? streakLength >= 7
              ? streakClassMap.hot
              : streakLength >= 3
                ? streakClassMap.mid
                : streakClassMap[habit.color as keyof typeof streakClassMap]
            : 'border-border bg-bg/60 text-muted';

          return (
            <button
              key={day.date}
              type="button"
              aria-label={`${habit.name} on ${day.date}`}
              onClick={() => onToggle(day.date)}
              className={`${baseCellClass} ${colorClass}`}
              title={day.label}
            >
              {day.label.split(' ')[1] ?? ''}
            </button>
          );
        })}
      </div>
    </div>
  );
}
