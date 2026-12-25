import {
  siAngular,
  siApachekafka,
  siCplusplus,
  siCss,
  siDocker,
  siExpress,
  siFfmpeg,
  siGithub,
  siGithubactions,
  siGo,
  siGooglecloud,
  siGooglecloudstorage,
  siGooglepubsub,
  siGraphql,
  siHtml5,
  siJavascript,
  siJest,
  siKotlin,
  siKubernetes,
  siLeetcode,
  siMediapipe,
  siMongodb,
  siMongoose,
  siMysql,
  siNestjs,
  siNgrx,
  siNodedotjs,
  siOpengl,
  siPassport,
  siPostgresql,
  siPwa,
  siReact,
  siReactivex,
  siRedis,
  siSocketdotio,
  siTailwindcss,
  siTypeorm,
  siTypescript,
  siVitest,
  siWebrtc,
} from 'simple-icons';

/** How a technology is drawn: its logo, or a generic symbol from the icon font. */
export type TechIcon =
  | { kind: 'logo'; path: string; color: string }
  | { kind: 'symbol'; name: string };

interface Logo {
  path: string;
  hex: string;
}

/** The icon set dropped LinkedIn's mark; this is the one the footer already drew. */
const LINKEDIN: Logo = {
  hex: '0A66C2',
  path: 'M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z',
};

/**
 * Name patterns, most specific first: the first one that matches wins. Names are
 * matched as written on the site — "NestJS 11", "GCP (Cloud Run, Pub/Sub)",
 * "React Native" — so nothing has to be renamed to get its icon.
 *
 * Only platforms, tools and languages are here. A practice such as "REST APIs" or
 * "System design" has no logo and gets no icon, rather than a made-up one. Two
 * products whose logos the icon set does not carry (AWS, SQL Server) use a plain
 * symbol for what they are.
 */
const RULES: readonly [RegExp, Logo | string][] = [
  [/^typescript/, siTypescript],
  [/^javascript/, siJavascript],
  [/^(go|golang)\b/, siGo],
  [/^c\+\+/, siCplusplus],
  [/^kotlin/, siKotlin],
  [/^html/, siHtml5],
  [/^css/, siCss],
  [/node\.?js/, siNodedotjs],
  [/nestjs/, siNestjs],
  [/^express/, siExpress],
  [/socket\.io/, siSocketdotio],
  [/graphql/, siGraphql],
  [/passport/, siPassport],
  [/mongoose/, siMongoose],
  [/mongodb/, siMongodb],
  [/postgres/, siPostgresql],
  [/mysql/, siMysql],
  [/redis/, siRedis],
  [/typeorm/, siTypeorm],
  [/^(sql server|sql)\b/, 'database'],
  [/pub\/sub/, siGooglepubsub],
  [/^(google )?cloud storage/, siGooglecloudstorage],
  [/^(gcp|google cloud|cloud (run|kms|scheduler))/, siGooglecloud],
  [/^aws\b/, 'cloud'],
  [/docker/, siDocker],
  [/kubernetes/, siKubernetes],
  [/kafka/, siApachekafka],
  [/github actions/, siGithubactions],
  [/^github/, siGithub],
  [/^leetcode/, siLeetcode],
  [/^linkedin/, LINKEDIN],
  [/^ngrx/, siNgrx],
  [/^rxjs/, siReactivex],
  [/^angular/, siAngular],
  [/^react/, siReact],
  [/tailwind/, siTailwindcss],
  [/^pwa/, siPwa],
  [/webrtc/, siWebrtc],
  [/ffmpeg/, siFfmpeg],
  [/mediapipe/, siMediapipe],
  [/opengl/, siOpengl],
  [/^jest/, siJest],
  [/^vitest/, siVitest],
];

/** Relative luminance of an "RRGGBB" colour, 0 (black) to 1 (white). */
function luminance(hex: string): number {
  const channel = (index: number) => {
    const value = parseInt(hex.slice(index, index + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
}

/**
 * A logo keeps its brand colour unless that colour is close to black or white —
 * GitHub's, Express's — where it would vanish on one of the two themes. Those are
 * drawn in the surrounding text colour instead.
 */
function colour(hex: string): string {
  const light = luminance(hex);
  return light < 0.06 || light > 0.9 ? 'currentColor' : `#${hex}`;
}

/** The icon for a technology as it is named on the site, or null when it has none. */
export function techIcon(name: string): TechIcon | null {
  const key = name.trim().toLowerCase();
  for (const [pattern, icon] of RULES) {
    if (!pattern.test(key)) continue;
    return typeof icon === 'string'
      ? { kind: 'symbol', name: icon }
      : { kind: 'logo', path: icon.path, color: colour(icon.hex) };
  }
  return null;
}
