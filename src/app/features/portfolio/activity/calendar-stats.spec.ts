import { calendarStats } from './calendar-stats';

describe('calendarStats', () => {
  const counts = {
    '2026-12-01': 2,
    '2026-12-02': 0,
    '2026-12-10': 1,
    '2026-12-11': 9,
    '2026-12-12': 3,
    '2026-12-20': 4,
    '2026-12-21': 4,
  };

  it('counts active days, the longest run and the busiest day', () => {
    const stats = calendarStats(counts, '2026-12-21');
    expect(stats.activeDays).withContext('a day with zero is not active').toBe(6);
    expect(stats.longestStreak).toBe(3);
    expect(stats.busiest).toEqual({ date: '2026-12-11', count: 9 });
  });

  it('counts the current streak when it reaches the last day', () => {
    expect(calendarStats(counts, '2026-12-21').currentStreak).toBe(2);
  });

  it('keeps the streak on the morning after, before that day’s first contribution', () => {
    expect(calendarStats(counts, '2026-12-22').currentStreak).toBe(2);
  });

  it('reports no current streak once a whole day has been missed', () => {
    expect(calendarStats(counts, '2026-12-23').currentStreak).toBe(0);
  });

  it('handles a year with nothing in it', () => {
    expect(calendarStats({ '2026-12-01': 0 }, '2026-12-21')).toEqual({
      activeDays: 0,
      longestStreak: 0,
      currentStreak: 0,
      busiest: null,
    });
  });
});
