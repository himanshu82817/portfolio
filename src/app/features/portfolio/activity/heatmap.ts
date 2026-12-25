/** One day on a heatmap. `level` is 0 (nothing) to 4 (the most). */
export interface HeatmapCell {
  date: string;
  level: number;
  /** Column (week) and row (weekday, Sunday first) in the grid. */
  x: number;
  y: number;
}

export interface Heatmap {
  weeks: number;
  cells: HeatmapCell[];
  /** A month's name over the column where that month begins. */
  months: { x: number; name: string }[];
}

const DAY_MS = 86_400_000;
const WEEKS = 53;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);
const iso = (date: Date) => date.toISOString().slice(0, 10);

/**
 * Lays a year of days out as a grid of weeks, the way GitHub and LeetCode draw
 * theirs: one column per week, Sunday at the top, ending in the week of `through`.
 *
 * `through` is the day the data was fetched, not today. A build that could not
 * refresh the data then still ends on the last day it knows about, instead of
 * showing a run of empty days that only mean "not fetched".
 */
export function buildHeatmap(through: string, levelOf: (date: string) => number): Heatmap {
  const end = utc(through);
  // The Sunday that starts the first of the 53 columns.
  const start = new Date(end.getTime() - (end.getUTCDay() + (WEEKS - 1) * 7) * DAY_MS);

  const cells: HeatmapCell[] = [];
  for (let time = start.getTime(), index = 0; time <= end.getTime(); time += DAY_MS, index++) {
    const date = iso(new Date(time));
    cells.push({ date, level: levelOf(date), x: Math.floor(index / 7), y: index % 7 });
  }
  // A label wherever a column's first day falls in a new month — except in the
  // first column, where a partial month's name would collide with the next one.
  const months: Heatmap['months'] = [];
  for (let x = 1; x < WEEKS; x++) {
    const first = cells[x * 7];
    const before = cells[(x - 1) * 7];
    if (first && first.date.slice(0, 7) !== before.date.slice(0, 7)) {
      months.push({ x, name: MONTHS[Number(first.date.slice(5, 7)) - 1] });
    }
  }
  return { weeks: WEEKS, cells, months };
}

/**
 * Shading for a count of LeetCode submissions in a day. GitHub supplies its own
 * levels; LeetCode gives only the count, so the steps are chosen here.
 */
export function submissionLevel(count: number | undefined): number {
  if (!count) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}
