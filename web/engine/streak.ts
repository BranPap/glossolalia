export interface Streak {
  days: number;
  /** Local "yyyy-MM-dd", or "" before the first round. */
  lastDay: string;
}

function dayKey(at: number, offset = 0): string {
  const date = new Date(at);
  date.setHours(12, 0, 0, 0); // noon, so clock changes can't move the day
  date.setDate(date.getDate() + offset);
  const pad = (value: number, length: number) => String(value).padStart(length, "0");
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1, 2)}-${pad(date.getDate(), 2)}`;
}

export const today = (at: number) => dayKey(at);

/** A day counts once at least one question has been answered on it. */
export function recordPlay(streak: Streak, at: number): Streak {
  const lastDay = dayKey(at);
  if (streak.lastDay === lastDay) return { days: Math.max(streak.days, 1), lastDay };
  if (streak.lastDay === dayKey(at, -1)) return { days: streak.days + 1, lastDay };
  return { days: 1, lastDay };
}

/** 0 once a whole day has been missed. */
export function displayedStreak(streak: Streak, at: number): number {
  return streak.lastDay === dayKey(at) || streak.lastDay === dayKey(at, -1) ? streak.days : 0;
}
