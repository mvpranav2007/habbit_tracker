import type { HabitLog } from '../types';

export function calculateStreaks(logs: HabitLog[]) {
  const sortedLogs = [...logs].sort((a, b) => a.date.localeCompare(b.date));
  const completedDates = new Set(sortedLogs.filter((log) => log.completed).map((log) => log.date));

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const checkDate = (date: Date) => date.toISOString().slice(0, 10);

  const startDate = new Date(today);
  const hasToday = completedDates.has(checkDate(startDate));
  if (!hasToday) {
    startDate.setDate(startDate.getDate() - 1);
  }

  let current = 0;
  let cursor = new Date(startDate);
  while (completedDates.has(checkDate(cursor))) {
    current += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  let longest = 0;
  let run = 0;
  for (let index = 0; index < 365; index += 1) {
    const marker = new Date(today);
    marker.setDate(today.getDate() - index);
    const key = checkDate(marker);
    if (completedDates.has(key)) {
      run += 1;
      longest = Math.max(longest, run);
    } else {
      run = 0;
    }
  }

  return { current, longest };
}
