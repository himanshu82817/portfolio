import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActivityComponent, githubPanel, leetcodePanel } from './activity.component';
import { contestStanding, LeetcodeData } from './activity.data';

describe('ActivityComponent', () => {
  let fixture: ComponentFixture<ActivityComponent>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ActivityComponent] }).compileComponents();
    fixture = TestBed.createComponent(ActivityComponent);
    fixture.detectChanges();
    el = fixture.nativeElement;
  });

  it('draws a heatmap for each source that has data on file', () => {
    const panels = fixture.componentInstance.panels;
    expect(panels.length).withContext('the committed data file has both').toBe(2);
    expect(el.querySelectorAll('article').length).toBe(panels.length);
    expect(el.querySelector('section#activity h2')).toBeTruthy();
  });

  it('describes each picture once instead of exposing hundreds of squares', () => {
    const charts = Array.from(el.querySelectorAll('svg[role="img"]'));
    expect(charts.length).toBe(2);
    for (const chart of charts) {
      expect(chart.getAttribute('aria-label')!.length).toBeGreaterThan(20);
      expect(chart.querySelectorAll('rect').length).toBeGreaterThan(360);
    }
  });

  it('links each heatmap to the profile it came from', () => {
    const links = Array.from(el.querySelectorAll<HTMLAnchorElement>('h3 a'));
    for (const link of links) expect(link.target).withContext('profiles open in a new tab').toBe('_blank');
    const hrefs = Array.from(el.querySelectorAll<HTMLAnchorElement>('h3 a')).map(a => a.href);
    expect(hrefs.some(href => href.includes('github.com/'))).toBeTrue();
    expect(hrefs.some(href => href.includes('leetcode.com/'))).toBeTrue();
  });

  it('gives each card the figures its platform publishes', () => {
    const [github, leetcode] = Array.from(el.querySelectorAll('article'));
    const labels = (card: Element) => Array.from(card.querySelectorAll('dt')).map(dt => dt.textContent!.trim());

    expect(labels(github)).toEqual(['Active days', 'Longest streak', 'Current streak', 'Busiest day']);
    expect(labels(leetcode)).toContain('Problems solved');
    expect(labels(leetcode)).toContain('Contest rating');
    expect(leetcode.textContent).toContain('Most solved topics');
    expect(leetcode.textContent)
      .withContext('LeetCode languages are deliberately not shown')
      .not.toContain('Languages');
    expect(github.textContent).toMatch(/Languages across \d+ public repositories/);
  });

  it('draws the heatmaps in green, with no legend', () => {
    expect(fixture.componentInstance.levelClass.slice(1).every(c => c.includes('fill-green-'))).toBeTrue();
    expect(el.textContent).not.toContain('Less');
    expect(el.querySelectorAll('svg[role="img"]').length).withContext('only the two heatmaps').toBe(2);
  });

  it('shows each platform’s logo beside its name, and a logo on every language', () => {
    for (const title of Array.from(el.querySelectorAll('h3 a'))) {
      expect(title.querySelector('app-tech-icon svg')).withContext(title.textContent!.trim()).toBeTruthy();
    }
    const github = el.querySelector('article')!;
    const languages = Array.from(github.querySelectorAll('ul li'));
    expect(languages.length).toBeGreaterThan(0);
    for (const item of languages) {
      expect(item.querySelector('app-tech-icon svg')).withContext(item.textContent!.trim()).toBeTruthy();
    }
  });

  it('shades every square with one of the five levels', () => {
    const levels = fixture.componentInstance.levelClass;
    el.querySelectorAll('svg[role="img"] rect').forEach(rect => {
      expect(levels).toContain(rect.getAttribute('class')!);
    });
  });

  describe('with partial data', () => {
    const calendarOnly: LeetcodeData = {
      streak: 5,
      activeDays: 9,
      solved: 120,
      days: { '2026-12-20': 3 },
      fetchedOn: '2026-12-23',
      profile: null,
    };

    it('still draws LeetCode from the calendar alone when the profile request failed', () => {
      const panel = leetcodePanel(calendarOnly)!;
      expect(panel.figure).toBe(9);
      expect(panel.stats.map(stat => stat.label)).toEqual(['Problems solved', 'Longest streak']);
      expect(panel.stats[0].note).withContext('no difficulty split without the profile').toBeUndefined();
      expect(panel.lists).toEqual([]);
    });

    it('leaves a source out entirely when there is nothing on file for it', () => {
      expect(githubPanel(null)).toBeNull();
      expect(leetcodePanel(null)).toBeNull();
    });

    it('states a contest standing only when LeetCode returned one', () => {
      expect(contestStanding(calendarOnly)).toBeNull();
      expect(contestStanding(null)).toBeNull();
      expect(
        contestStanding({
          ...calendarOnly,
          profile: {
            easy: 1, medium: 1, hard: 1, contestRating: 1987, contestTopPercent: 2.88,
            contestGlobalRank: 24903, contestsAttended: 37, contestBadge: 'Knight', badges: 42,
            languages: [], topics: [],
          },
        })
      ).toEqual({ badge: 'Knight', topPercent: 2.88 });
    });
  });
});
