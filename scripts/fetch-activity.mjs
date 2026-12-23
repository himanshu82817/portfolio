/**
 * Refreshes the data behind the two activity heatmaps on the home page.
 *
 * Runs before every build (the `prebuild` scripts in package.json). It reads two
 * public profile pages — the same ones the page links to — and rewrites
 * src/app/features/portfolio/activity/activity.data.json:
 *
 *   - GitHub:   github.com/users/<login>/contributions, the calendar on a profile,
 *               and the list of public repositories with each one's main language
 *   - LeetCode: the submission calendar from leetcode.com/graphql, and in a second
 *               request the rest of the public profile: problems solved by
 *               difficulty, contest rating and standing, badges, languages, topics
 *
 * Neither needs a login or a key, and neither can be called from a visitor's
 * browser (no cross-origin access), which is why this happens at build time.
 *
 * It never fails a build. Each source is tried on its own; if one cannot be
 * reached, or answers with something that does not look like a year of days, the
 * data already in the file for that source is kept and the reason is printed. The
 * file is committed, so there is always a last good copy to fall back on.
 *
 * Run from the repo root:  node scripts/fetch-activity.mjs
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'src', 'app', 'features', 'portfolio', 'activity', 'activity.data.json');

const GITHUB_LOGIN = 'himanshu82817';
const LEETCODE_USER = 'himanshu82817';

const TIMEOUT_MS = 12_000;
/** Fewer days than this is not a year's calendar; treat the answer as a failure. */
const MIN_DAYS = 300;
const USER_AGENT = 'portfolio-build (activity heatmaps)';

const isoDay = date => date.toISOString().slice(0, 10);

async function get(url, init = {}) {
  const response = await fetch(url, {
    ...init,
    headers: { 'User-Agent': USER_AGENT, ...init.headers },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response;
}

/**
 * The profile calendar is HTML: one cell per day carrying data-date and
 * data-level (0–4, GitHub's own shading), and a tooltip per cell with the count.
 * Exported for the unit test in scripts/fetch-activity.test.mjs.
 */
export function parseGithub(html) {
  const days = {};
  const cellIds = {};
  for (const [tag] of html.matchAll(/<td\b[^>]*\bdata-date="\d{4}-\d{2}-\d{2}"[^>]*>/g)) {
    const date = /data-date="([^"]+)"/.exec(tag)[1];
    const level = Number(/data-level="(\d)"/.exec(tag)?.[1] ?? 0);
    const id = /\bid="([^"]+)"/.exec(tag)?.[1];
    days[date] = { level, count: null };
    if (id) cellIds[id] = date;
  }

  // "5 contributions on January 3rd." / "No contributions on January 4th."
  for (const [, id, text] of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    const date = cellIds[id];
    if (!date) continue;
    const count = /^\s*([\d,]+)\s+contribution/.exec(text)?.[1];
    days[date].count = count ? Number(count.replace(/,/g, '')) : 0;
  }

  const stated = /([\d,]+)\s+contributions?\s+in the last year/.exec(html)?.[1];
  const counted = Object.values(days).every(day => day.count !== null);
  const total = stated
    ? Number(stated.replace(/,/g, ''))
    : counted
      ? Object.values(days).reduce((sum, day) => sum + day.count, 0)
      : null;

  return {
    total,
    // date → [level, count]; count is null when the page gave no tooltip for the day
    days: Object.fromEntries(
      Object.keys(days).sort().map(date => [date, [days[date].level, days[date].count]])
    ),
  };
}

async function github() {
  const response = await get(`https://github.com/users/${GITHUB_LOGIN}/contributions`, {
    headers: { Accept: 'text/html', 'X-Requested-With': 'XMLHttpRequest' },
  });
  const parsed = parseGithub(await response.text());
  const found = Object.keys(parsed.days).length;
  if (found < MIN_DAYS) throw new Error(`only ${found} days found in the page`);
  return parsed;
}

/** Shown as a repository's "language" on GitHub, but markup or a file format. */
const NOT_A_LANGUAGE = new Set(['HTML', 'CSS', 'SCSS', 'Jupyter Notebook']);

/**
 * Counts own public repositories by main language, most used first.
 *
 * `repos` must be ordered most recently pushed first: languages used in the same
 * number of repositories keep that order, so the one worked in lately leads.
 * Forks are left out — a fork's language says what someone else wrote.
 */
export function summariseRepos(repos) {
  const own = repos.filter(repo => !repo.fork);
  const counts = new Map();
  for (const repo of own) {
    if (!repo.language || NOT_A_LANGUAGE.has(repo.language)) continue;
    counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
  }
  // Map keeps first-seen order and sort is stable, so ties stay most-recent-first.
  const languages = [...counts].sort((a, b) => b[1] - a[1]).map(([name, repos]) => ({ name, repos }));
  return { publicRepos: own.length, languages: languages.slice(0, 5) };
}

/** The repository list as GitHub's API gives it. Uses GITHUB_TOKEN when the build has one. */
async function reposFromApi() {
  const token = process.env.GITHUB_TOKEN;
  const response = await get(
    `https://api.github.com/users/${GITHUB_LOGIN}/repos?per_page=100&type=owner&sort=pushed`,
    { headers: { Accept: 'application/vnd.github+json', ...(token ? { Authorization: `Bearer ${token}` } : {}) } }
  );
  const repos = await response.json();
  if (!Array.isArray(repos)) throw new Error('unexpected answer');
  return repos.map(repo => ({ language: repo.language, fork: repo.fork }));
}

/** The same list read from the profile's Repositories tab, which lists them most recently updated first. */
export function parseRepoPage(html) {
  return [...html.matchAll(/<li\b[^>]*itemprop="owns"[\s\S]*?<\/li>/g)].map(([item]) => ({
    language: /itemprop="programmingLanguage">([^<]+)</.exec(item)?.[1]?.trim() ?? null,
    fork: /Forked from/.test(item),
  }));
}

async function reposFromPage() {
  const repos = [];
  for (let page = 1; page <= 5; page++) {
    const response = await get(`https://github.com/${GITHUB_LOGIN}?tab=repositories&page=${page}`, {
      headers: { Accept: 'text/html' },
    });
    const html = await response.text();
    repos.push(...parseRepoPage(html));
    if (!/rel="next"/.test(html)) break;
  }
  if (!repos.length) throw new Error('no repositories found in the page');
  return repos;
}

/**
 * The API is tried first because its answer is structured. Without a token it
 * allows only a few requests an hour per address, and build machines share
 * addresses, so the profile page is the fallback.
 */
async function githubProfile() {
  try {
    return summariseRepos(await reposFromApi());
  } catch (error) {
    console.warn(`fetch-activity: github API not used (${error.message}); reading the profile page instead`);
    return summariseRepos(await reposFromPage());
  }
}

/**
 * Turns LeetCode's calendars — { "<unix seconds, UTC midnight>": submissions } —
 * into date → count for the last year, and counts from those days.
 *
 * LeetCode serves one calendar year at a time, so this year's and last year's are
 * merged; in January this year's alone would be an almost empty picture. The
 * active days and the longest streak are counted here from the merged days rather
 * than taken from LeetCode's per-year figures, so they describe the same twelve
 * months the heatmap shows.
 */
export function parseLeetcode(matchedUser, today = new Date()) {
  const all = {};
  for (const calendar of [matchedUser.previous, matchedUser.current]) {
    if (!calendar?.submissionCalendar) continue;
    for (const [seconds, count] of Object.entries(JSON.parse(calendar.submissionCalendar))) {
      all[isoDay(new Date(Number(seconds) * 1000))] = count;
    }
  }

  const from = isoDay(new Date(today.getTime() - 371 * 86_400_000));
  const dates = Object.keys(all).filter(date => date >= from && all[date] > 0).sort();

  let streak = 0;
  let run = 0;
  let last = null;
  for (const date of dates) {
    const time = Date.parse(date);
    run = last !== null && time - last === 86_400_000 ? run + 1 : 1;
    streak = Math.max(streak, run);
    last = time;
  }

  const solved = matchedUser.submitStatsGlobal?.acSubmissionNum?.find(row => row.difficulty === 'All');
  return {
    streak,
    activeDays: dates.length,
    solved: solved?.count ?? null,
    days: Object.fromEntries(dates.map(date => [date, all[date]])),
  };
}

async function leetcode() {
  const year = new Date().getUTCFullYear();
  const query = `query calendar($username: String!, $year: Int!, $lastYear: Int!) {
    matchedUser(username: $username) {
      current: userCalendar(year: $year) { submissionCalendar }
      previous: userCalendar(year: $lastYear) { submissionCalendar }
      submitStatsGlobal { acSubmissionNum { difficulty count } }
    }
  }`;
  const response = await get('https://leetcode.com/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com' },
    body: JSON.stringify({ query, variables: { username: LEETCODE_USER, year, lastYear: year - 1 } }),
  });
  const matchedUser = (await response.json())?.data?.matchedUser;
  if (!matchedUser?.current?.submissionCalendar) throw new Error('no calendar in the answer');
  const parsed = parseLeetcode(matchedUser);
  if (!Object.keys(parsed.days).length) throw new Error('the calendar is empty');
  return parsed;
}

const round = (value, places) => (typeof value === 'number' ? Number(value.toFixed(places)) : null);
const top = (rows, name, limit) =>
  (rows ?? [])
    .filter(row => row?.problemsSolved > 0)
    .sort((a, b) => b.problemsSolved - a.problemsSolved)
    .slice(0, limit)
    .map(row => ({ name: row[name], solved: row.problemsSolved }));

/**
 * The rest of the public LeetCode profile, as the plain facts the page shows.
 * Anything LeetCode leaves out comes through as null or an empty list, and the
 * page simply does not show that line.
 */
export function parseLeetcodeProfile(data) {
  const user = data?.matchedUser ?? {};
  const contest = data?.userContestRanking ?? null;
  const solved = Object.fromEntries(
    (user.submitStatsGlobal?.acSubmissionNum ?? []).map(row => [row.difficulty.toLowerCase(), row.count])
  );
  const tags = user.tagProblemCounts ?? {};
  return {
    easy: solved.easy ?? null,
    medium: solved.medium ?? null,
    hard: solved.hard ?? null,
    contestRating: contest ? Math.round(contest.rating) : null,
    contestTopPercent: contest ? round(contest.topPercentage, 2) : null,
    contestGlobalRank: contest?.globalRanking ?? null,
    contestsAttended: contest?.attendedContestsCount ?? null,
    contestBadge: contest?.badge?.name ?? null,
    badges: user.badges?.length ?? null,
    languages: top(user.languageProblemCount, 'languageName', 3),
    topics: top([...(tags.advanced ?? []), ...(tags.intermediate ?? []), ...(tags.fundamental ?? [])], 'tagName', 6),
  };
}

async function leetcodeProfile() {
  const query = `query profile($username: String!) {
    matchedUser(username: $username) {
      badges { displayName }
      languageProblemCount { languageName problemsSolved }
      tagProblemCounts {
        advanced { tagName problemsSolved }
        intermediate { tagName problemsSolved }
        fundamental { tagName problemsSolved }
      }
      submitStatsGlobal { acSubmissionNum { difficulty count } }
    }
    userContestRanking(username: $username) {
      attendedContestsCount rating globalRanking topPercentage badge { name }
    }
  }`;
  const response = await get('https://leetcode.com/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com' },
    body: JSON.stringify({ query, variables: { username: LEETCODE_USER } }),
  });
  const body = await response.json();
  if (!body?.data?.matchedUser) throw new Error(body?.errors?.[0]?.message ?? 'no profile in the answer');
  return parseLeetcodeProfile(body.data);
}

async function main() {
  const previous = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : {};
  const today = isoDay(new Date());
  const next = { ...previous };

  for (const [name, load] of [['github', github], ['leetcode', leetcode]]) {
    try {
      next[name] = { ...(await load()), fetchedOn: today };
      console.log(`fetch-activity: ${name} refreshed (${Object.keys(next[name].days).length} days)`);
    } catch (error) {
      const kept = previous[name] ? `keeping the copy from ${previous[name].fetchedOn}` : 'none on file, so its heatmap is left out';
      console.warn(`fetch-activity: ${name} not refreshed (${error.message}); ${kept}`);
      next[name] = previous[name] ?? null;
    }
  }

  // The profile facts are separate requests, so a change to one of those fields
  // cannot cost a heatmap its calendar. They ride along with the calendar's entry.
  if (next.github) {
    try {
      next.github = { ...next.github, profile: await githubProfile() };
      console.log('fetch-activity: github repositories refreshed');
    } catch (error) {
      const profile = previous.github?.profile ?? null;
      console.warn(`fetch-activity: github repositories not refreshed (${error.message}); ${profile ? 'keeping the copy on file' : 'none on file'}`);
      next.github = { ...next.github, profile };
    }
  }
  if (next.leetcode) {
    try {
      next.leetcode = { ...next.leetcode, profile: await leetcodeProfile() };
      console.log('fetch-activity: leetcode profile refreshed');
    } catch (error) {
      const profile = previous.leetcode?.profile ?? null;
      console.warn(`fetch-activity: leetcode profile not refreshed (${error.message}); ${profile ? 'keeping the copy on file' : 'none on file'}`);
      next.leetcode = { ...next.leetcode, profile };
    }
  }

  writeFileSync(OUT, JSON.stringify(next, null, 0) + '\n');
}

// Only when run as a script — the test imports the parsers without fetching.
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await main();
