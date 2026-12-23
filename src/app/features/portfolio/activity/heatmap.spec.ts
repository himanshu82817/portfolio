import { buildHeatmap, submissionLevel } from './heatmap';

describe('buildHeatmap', () => {
  // 23 Dec 2026 is a Wednesday.
  const heatmap = buildHeatmap('2026-12-23', date => (date === '2026-12-22' ? 3 : 0));

  it('ends on the day the data was fetched, in the last of 53 columns', () => {
    const last = heatmap.cells.at(-1)!;
    expect(heatmap.weeks).toBe(53);
    expect(last.date).toBe('2026-12-23');
    expect(last.x).toBe(52);
    expect(last.y).withContext('Wednesday is the fourth row, Sunday first').toBe(3);
  });

  it('starts on a Sunday, 52 weeks before the last column', () => {
    const first = heatmap.cells[0];
    expect(first.date).toBe('2025-12-21');
    expect(new Date(`${first.date}T00:00:00Z`).getUTCDay()).toBe(0);
    expect(first.x).toBe(0);
    expect(first.y).toBe(0);
  });

  it('has one cell per day, with no day repeated or skipped', () => {
    expect(heatmap.cells.length).toBe(52 * 7 + 4);
    const dates = heatmap.cells.map(cell => cell.date);
    expect(new Set(dates).size).toBe(dates.length);
    heatmap.cells.forEach((cell, index) => {
      expect(cell.x).toBe(Math.floor(index / 7));
      expect(cell.y).toBe(index % 7);
    });
  });

  it('names each month once, over the column where it begins', () => {
    const names = heatmap.months.map(month => month.name);
    expect(names).toEqual(['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']);
    for (const month of heatmap.months) {
      const column = heatmap.cells.filter(cell => cell.x === month.x);
      expect(column.some(cell => cell.date.endsWith('-01')) || column[0].date.slice(8) <= '07')
        .withContext(`${month.name} is labelled within a week of its first day`)
        .toBeTrue();
    }
  });

  it('takes each day’s level from the data', () => {
    expect(heatmap.cells.find(cell => cell.date === '2026-12-22')!.level).toBe(3);
    expect(heatmap.cells.filter(cell => cell.level > 0).length).toBe(1);
  });
});

describe('submissionLevel', () => {
  it('maps a day’s submissions onto five shades', () => {
    expect([undefined, 0, 1, 2, 3, 5, 6, 9, 10, 40].map(submissionLevel)).toEqual([
      0, 0, 1, 1, 2, 2, 3, 3, 4, 4,
    ]);
  });
});
