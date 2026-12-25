import data from './activity.data.json';

/**
 * The shape of activity.data.json, which scripts/fetch-activity.mjs rewrites before
 * every build. Either source is null when it has never been fetched.
 */
export interface GithubData {
  total: number | null;
  /** date → [level 0–4, contributions or null]. */
  days: Record<string, (number | null)[]>;
  fetchedOn: string;
  profile?: GithubProfile | null;
}

export interface GithubProfile {
  /** Own public repositories, forks excluded. */
  publicRepos: number;
  /** Main language of those repositories, most used first. */
  languages: { name: string; repos: number }[];
}

export interface LeetcodeProfile {
  easy: number | null;
  medium: number | null;
  hard: number | null;
  contestRating: number | null;
  contestTopPercent: number | null;
  contestGlobalRank: number | null;
  contestsAttended: number | null;
  contestBadge: string | null;
  badges: number | null;
  languages: { name: string; solved: number }[];
  topics: { name: string; solved: number }[];
}

export interface LeetcodeData {
  streak: number | null;
  activeDays: number;
  solved: number | null;
  /** date → submissions that day. */
  days: Record<string, number>;
  fetchedOn: string;
  profile?: LeetcodeProfile | null;
}

export const GITHUB = data.github as GithubData | null;
export const LEETCODE = data.leetcode as LeetcodeData | null;

/**
 * The LeetCode contest standing as the hero and the About paragraph state it, e.g.
 * { badge: 'Knight', topPercent: 2.88 }. Read from the fetched profile so the claim
 * on the page is whatever LeetCode says today, not a figure typed in months ago.
 * Null when the profile has no contest standing, and the page then says nothing.
 */
export function contestStanding(
  leetcode: LeetcodeData | null = LEETCODE
): { badge: string | null; topPercent: number } | null {
  const profile = leetcode?.profile;
  if (!profile || profile.contestTopPercent === null) return null;
  return { badge: profile.contestBadge, topPercent: profile.contestTopPercent };
}
