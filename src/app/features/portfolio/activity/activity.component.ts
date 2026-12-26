import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';

import { SITE } from '../../../core/site.config';
import { GITHUB, GithubData, LEETCODE, LeetcodeData } from './activity.data';
import { calendarStats } from './calendar-stats';
import { Heatmap, buildHeatmap, submissionLevel } from './heatmap';
import { SectionLabelComponent } from '../../../shared/components/section-label/section-label.component';
import { TechIconComponent } from '../../../shared/tech/tech-icon.component';

/** One figure in a card's grid: "Longest streak — 12 days". */
interface Stat {
  label: string;
  value: string;
  /** A few words under the value: a date, a breakdown. */
  note?: string;
}

interface Panel {
  name: string;
  url: string;
  /** The headline number and what it counts. */
  figure: number | null;
  figureLabel: string;
  stats: Stat[];
  /** Short ranked lists: languages, topics. */
  lists: { label: string; items: string[] }[];
  heatmap: Heatmap;
  /** What the picture shows, for someone who cannot see it. */
  description: string;
}

/** Size of one day's square and the gap between squares, in SVG units. */
const CELL = 10;
const GAP = 3;
/** Room above the grid for the month names. */
const LABELS = 14;

const number = new Intl.NumberFormat('en-IN');
const days = (count: number) => `${number.format(count)} ${count === 1 ? 'day' : 'days'}`;
const longDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

/**
 * The Consistency section of the home page: a year of GitHub contributions and of
 * LeetCode submissions as heatmaps, each with the figures its platform publishes
 * about the same profile.
 *
 * Everything comes from activity.data.json, which scripts/fetch-activity.mjs
 * rewrites before every build — so the page is as current as its last build, and a
 * visitor's browser never calls either service. A source with no data on file is
 * left out; with neither, the section is not rendered at all. A single figure the
 * platform did not return is simply not shown.
 */
@Component({
  selector: 'app-activity',
  standalone: true,
  imports: [DecimalPipe, SectionLabelComponent, TechIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './activity.component.html',
})
export class ActivityComponent {
  readonly step = CELL + GAP;
  readonly cell = CELL;
  readonly labels = LABELS;

  /**
   * Fill for each level, emptiest first: green that deepens with activity on the
   * light theme and brightens with it on the dark one, as on GitHub's own calendar.
   * Whole class names, so Tailwind keeps them.
   */
  readonly levelClass = [
    'fill-gray-900/[0.07] dark:fill-white/10',
    'fill-green-300 dark:fill-green-900',
    'fill-green-500 dark:fill-green-700',
    'fill-green-600 dark:fill-green-500',
    'fill-green-800 dark:fill-green-300',
  ];

  readonly panels: readonly Panel[] = [githubPanel(GITHUB), leetcodePanel(LEETCODE)].filter(
    (panel): panel is Panel => panel !== null
  );

  viewBox(heatmap: Heatmap): string {
    return `0 0 ${heatmap.weeks * this.step - GAP} ${LABELS + 7 * this.step - GAP}`;
  }
}

export function githubPanel(github: GithubData | null): Panel | null {
  if (!github) return null;

  const counts: Record<string, number> = {};
  for (const [date, [level, count]] of Object.entries(github.days)) {
    // A day with a shade but no tooltip still counts as active.
    counts[date] = count ?? (level ? 1 : 0);
  }
  const summary = calendarStats(counts, github.fetchedOn);
  const profile = github.profile ?? null;

  const stats: Stat[] = [
    { label: 'Active days', value: number.format(summary.activeDays) },
    { label: 'Longest streak', value: days(summary.longestStreak) },
    { label: 'Current streak', value: days(summary.currentStreak) },
  ];
  if (summary.busiest) {
    stats.push({
      label: 'Busiest day',
      value: `${number.format(summary.busiest.count)} contributions`,
      note: longDate(summary.busiest.date),
    });
  }

  return {
    name: 'GitHub',
    url: SITE.social.github,
    figure: github.total,
    figureLabel: 'contributions in the last year',
    stats,
    lists: profile?.languages.length
      ? [
          {
            label: `Languages across ${number.format(profile.publicRepos)} public repositories`,
            items: profile.languages.map(language => language.name),
          },
        ]
      : [],
    heatmap: buildHeatmap(github.fetchedOn, date => github.days[date]?.[0] ?? 0),
    description:
      github.total === null
        ? 'GitHub contributions by day over the last year.'
        : `${number.format(github.total)} GitHub contributions over the last year, by day, ` +
          `on ${number.format(summary.activeDays)} active days.`,
  };
}

export function leetcodePanel(leetcode: LeetcodeData | null): Panel | null {
  if (!leetcode) return null;
  const profile = leetcode.profile ?? null;

  const stats: Stat[] = [];
  if (leetcode.solved !== null) {
    const split =
      profile && profile.easy !== null && profile.medium !== null && profile.hard !== null
        ? `${number.format(profile.easy)} easy · ${number.format(profile.medium)} medium · ${number.format(profile.hard)} hard`
        : undefined;
    stats.push({ label: 'Problems solved', value: number.format(leetcode.solved), note: split });
  }
  if (profile?.contestRating != null) {
    const standing = [
      profile.contestBadge,
      profile.contestTopPercent !== null ? `top ${profile.contestTopPercent}%` : null,
    ].filter(Boolean);
    stats.push({
      label: 'Contest rating',
      value: number.format(profile.contestRating),
      note: standing.join(' · ') || undefined,
    });
  }
  if (profile?.contestsAttended != null) {
    stats.push({
      label: 'Contests',
      value: number.format(profile.contestsAttended),
      note:
        profile.contestGlobalRank !== null
          ? `global rank ${number.format(profile.contestGlobalRank)}`
          : undefined,
    });
  }
  if (leetcode.streak) stats.push({ label: 'Longest streak', value: days(leetcode.streak) });
  if (profile?.badges) stats.push({ label: 'Badges', value: number.format(profile.badges) });

  // The languages LeetCode reports are fetched and kept in the data file but not
  // shown: nearly every problem here was solved in C++, which says little on a page
  // about backend work in TypeScript and Go.
  const topics = (profile?.topics ?? []).map(row => `${row.name} ${number.format(row.solved)}`);
  const lists = topics.length ? [{ label: 'Most solved topics', items: topics }] : [];

  return {
    name: 'LeetCode',
    url: 'https://leetcode.com/u/himanshu82817',
    figure: leetcode.activeDays,
    figureLabel: 'active days in the last year',
    stats,
    lists,
    heatmap: buildHeatmap(leetcode.fetchedOn, date => submissionLevel(leetcode.days[date])),
    description: `LeetCode submissions by day: active on ${number.format(leetcode.activeDays)} days in the last year.`,
  };
}
