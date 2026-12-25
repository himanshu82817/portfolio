export interface CalendarStats {
  /** Days with at least one contribution. */
  activeDays: number;
  /** The longest run of consecutive active days. */
  longestStreak: number;
  /** The run of active days that reaches the last day, or the day before it. */
  currentStreak: number;
  /** The day with the most, or null when nothing was counted. */
  busiest: { date: string; count: number } | null;
}

const DAY_MS = 86_400_000;

/**
 * What a year of daily counts says beyond its total. Worked out here from the same
 * days the heatmap draws, so the figures beside a heatmap always describe it.
 *
 * `through` is the last day the data covers. The current streak may end the day
 * before it: on the morning the data is fetched, that day has usually not had its
 * contribution yet, and a streak is not broken until a whole day is missed.
 */
export function calendarStats(counts: Record<string, number>, through: string): CalendarStats {
  const active = Object.keys(counts)
    .filter(date => counts[date] > 0)
    .sort();

  let longestStreak = 0;
  let run = 0;
  let previous: number | null = null;
  let busiest: CalendarStats['busiest'] = null;

  for (const date of active) {
    const time = Date.parse(date);
    run = previous !== null && time - previous === DAY_MS ? run + 1 : 1;
    longestStreak = Math.max(longestStreak, run);
    previous = time;
    if (!busiest || counts[date] > busiest.count) busiest = { date, count: counts[date] };
  }

  // `run` is now the length of the final run; it is current only if it is recent.
  const end = Date.parse(through);
  const currentStreak = previous !== null && end - previous <= DAY_MS ? run : 0;

  return { activeDays: active.length, longestStreak, currentStreak, busiest };
}
