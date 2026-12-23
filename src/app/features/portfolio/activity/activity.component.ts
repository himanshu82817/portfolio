import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';

import { SITE } from '../../../core/site.config';
import data from './activity.data.json';
import { Heatmap, buildHeatmap, submissionLevel } from './heatmap';

interface GithubData {
  total: number | null;
  /** date → [level 0–4, contributions or null]. */
  days: Record<string, (number | null)[]>;
  fetchedOn: string;
}

interface LeetcodeData {
  streak: number | null;
  activeDays: number;
  solved: number | null;
  /** date → submissions that day. */
  days: Record<string, number>;
  fetchedOn: string;
}

interface Panel {
  name: string;
  url: string;
  /** The headline number and what it counts. */
  figure: number | null;
  figureLabel: string;
  /** Smaller facts shown beside it. */
  facts: string[];
  heatmap: Heatmap;
  /** What the picture shows, for someone who cannot see it. */
  description: string;
}

/** Size of one day's square and the gap between squares, in SVG units. */
const CELL = 10;
const GAP = 3;

const number = new Intl.NumberFormat('en-IN');

/**
 * The Consistency section of the home page: a year of GitHub contributions and of
 * LeetCode submissions, drawn as heatmaps.
 *
 * The numbers come from activity.data.json, which scripts/fetch-activity.mjs
 * rewrites before every build — so the page is as current as its last build, and a
 * visitor's browser never calls either service. A source with no data on file is
 * left out; with neither, the section is not rendered at all.
 */
@Component({
  selector: 'app-activity',
  standalone: true,
  imports: [DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './activity.component.html',
})
export class ActivityComponent {
  readonly step = CELL + GAP;
  readonly cell = CELL;

  /** Fill for each level, lightest first. Whole class names, so Tailwind keeps them. */
  readonly levelClass = [
    'fill-gray-900/[0.07] dark:fill-white/10',
    'fill-tertiary/30',
    'fill-tertiary/55',
    'fill-tertiary/80',
    'fill-tertiary',
  ];

  readonly panels: readonly Panel[] = [
    githubPanel(data.github as GithubData | null),
    leetcodePanel(data.leetcode as LeetcodeData | null),
  ].filter((panel): panel is Panel => panel !== null);

  viewBox(heatmap: Heatmap): string {
    return `0 0 ${heatmap.weeks * this.step - GAP} ${7 * this.step - GAP}`;
  }
}

function githubPanel(github: GithubData | null): Panel | null {
  if (!github) return null;
  const total = github.total;
  return {
    name: 'GitHub',
    url: SITE.social.github,
    figure: total,
    figureLabel: 'contributions in the last year',
    facts: [],
    heatmap: buildHeatmap(github.fetchedOn, date => github.days[date]?.[0] ?? 0),
    description:
      total === null
        ? 'GitHub contributions by day over the last year.'
        : `${number.format(total)} GitHub contributions over the last year, by day.`,
  };
}

function leetcodePanel(leetcode: LeetcodeData | null): Panel | null {
  if (!leetcode) return null;
  const facts: string[] = [];
  if (leetcode.streak) facts.push(`longest streak ${number.format(leetcode.streak)} days`);
  if (leetcode.solved) facts.push(`${number.format(leetcode.solved)} problems solved`);
  return {
    name: 'LeetCode',
    url: 'https://leetcode.com/u/himanshu82817',
    figure: leetcode.activeDays,
    figureLabel: 'active days in the last year',
    facts,
    heatmap: buildHeatmap(leetcode.fetchedOn, date => submissionLevel(leetcode.days[date])),
    description: `LeetCode submissions by day: active on ${number.format(leetcode.activeDays)} days in the last year.`,
  };
}
