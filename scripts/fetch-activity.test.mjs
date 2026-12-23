/**
 * The two parsers in fetch-activity.mjs, against markup and data in the shape the
 * services returned on 23 Dec 2026. If either service changes its format these
 * still pass — they only prove the parsers do what they were written to do — but
 * the script's own check (too few days found) then keeps the last good data.
 *
 * Run from the repo root:  npm run test:scripts
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { parseGithub, parseLeetcode } from './fetch-activity.mjs';

const cell = (date, id, level) =>
  `<td tabindex="0" data-ix="1" aria-selected="false" style="width: 10px" data-date="${date}" id="${id}" data-level="${level}" role="gridcell" class="ContributionCalendar-day">`;
const tip = (id, text) =>
  `<tool-tip style="pointer-events: none;" id="tooltip-x" for="${id}" popover="manual" class="sr-only position-absolute">${text}</tool-tip>`;

test('GitHub: reads each day’s level and count, in date order', () => {
  const html = `
    <h2 tabindex="-1" class="f4 text-normal mb-2">
      1,794
      contributions
        in the last year
    </h2>
    ${cell('2026-01-03', 'day-6-1', 1)}${tip('day-6-1', '4 contributions on January 3rd.')}
    ${cell('2026-01-01', 'day-4-1', 0)}${tip('day-4-1', 'No contributions on January 1st.')}
    ${cell('2026-01-02', 'day-5-1', 4)}${tip('day-5-1', '1 contribution on January 2nd.')}`;

  const parsed = parseGithub(html);
  assert.equal(parsed.total, 1794);
  assert.deepEqual(Object.keys(parsed.days), ['2026-01-01', '2026-01-02', '2026-01-03']);
  assert.deepEqual(parsed.days, {
    '2026-01-01': [0, 0],
    '2026-01-02': [4, 1],
    '2026-01-03': [1, 4],
  });
});

test('GitHub: without the heading, the total is the sum of the days', () => {
  const html =
    cell('2026-01-01', 'a', 2) + tip('a', '3 contributions on January 1st.') +
    cell('2026-01-02', 'b', 1) + tip('b', '2 contributions on January 2nd.');
  assert.equal(parseGithub(html).total, 5);
});

test('GitHub: a page with no calendar gives no days, which the script treats as a failure', () => {
  assert.deepEqual(parseGithub('<html><body>Sign in</body></html>').days, {});
});

const seconds = iso => String(Date.parse(`${iso}T00:00:00Z`) / 1000);

test('LeetCode: merges two calendar years and counts the last twelve months', () => {
  const parsed = parseLeetcode(
    {
      previous: {
        submissionCalendar: JSON.stringify({
          [seconds('2025-06-01')]: 9, // more than a year back: left out
          [seconds('2026-12-30')]: 2,
          [seconds('2026-12-31')]: 1,
        }),
      },
      current: {
        submissionCalendar: JSON.stringify({
          [seconds('2027-01-01')]: 3,
          [seconds('2027-01-02')]: 0, // a day with nothing is not an active day
          [seconds('2027-01-05')]: 4,
        }),
      },
      submitStatsGlobal: { acSubmissionNum: [{ difficulty: 'All', count: 1118 }, { difficulty: 'Easy', count: 332 }] },
    },
    new Date('2027-01-06T10:00:00Z')
  );

  assert.deepEqual(parsed.days, {
    '2026-12-30': 2,
    '2026-12-31': 1,
    '2027-01-01': 3,
    '2027-01-05': 4,
  });
  assert.equal(parsed.activeDays, 4);
  assert.equal(parsed.streak, 3, 'the run that crosses the new year, not the single day after the gap');
  assert.equal(parsed.solved, 1118);
});
