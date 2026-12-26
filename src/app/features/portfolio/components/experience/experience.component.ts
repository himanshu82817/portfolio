import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { SITE } from '../../../../core/site.config';
import { SectionLabelComponent } from '../../../../shared/components/section-label/section-label.component';
import { TechIconComponent } from '../../../../shared/tech/tech-icon.component';

interface Highlight {
  /** Two or three words naming the thing — what a reader scanning the page lands on. */
  lead: string;
  detail: string;
}

interface Job {
  role: string;
  company: string;
  period: string;
  /** Employment type and place, e.g. "Full-time · Delhi". */
  terms: string;
  current?: boolean;
  /** One sentence: what the job was. Read before any of the highlights. */
  summary: string;
  highlights: Highlight[];
  tags: string[];
  /** Case studies that go deeper into this role's work. */
  caseStudies?: { label: string; slug: string }[];
}

/**
 * The Experience section of the home page, newest first. Each role is one card
 * with the same shape — when and where on the left, what on the right. The two
 * current roles carry highlights; the earlier ones are a sentence each.
 *
 * The section is several of the home page's screens (see "Home page screens" in
 * styles.css), because four roles do not fit one: a role with highlights has a
 * screen to itself, and the short roles next to each other share one. On a phone
 * every role has its own screen.
 */
@Component({
  selector: 'app-experience',
  standalone: true,
  imports: [NgTemplateOutlet, RouterLink, SectionLabelComponent, TechIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './experience.component.html',
})
export class ExperienceComponent {
  readonly site = SITE;

  /** The roles as they are laid out from md up: one inner list per screen. */

  readonly experiences: readonly Job[] = [
    {
      role: 'Software Developer',
      company: 'SMC Finance',
      period: 'Oct 2023 – Present',
      terms: 'Full-time · Delhi',
      current: true,
      summary:
        'I design and build the systems behind loan origination and credit decisioning, ' +
        'and the Angular client the credit teams work in every day.',
      highlights: [
        {
          lead: 'Workflow engine',
          detail:
            'A configuration-driven engine for a multi-stage loan pipeline that processes ' +
            'thousands of applications a month. Business teams change stage flows and ' +
            'validation rules without a release.',
        },
        {
          lead: 'Underwriting engine',
          detail:
            'Concurrent state transitions across multi-stage approvals, each in an isolated ' +
            'transaction on SQL Server.',
        },
        {
          lead: 'Event-driven services',
          detail:
            'NestJS and GCP Pub/Sub workers that automate collateral initiation, replacing ' +
            'manual credit-verification steps.',
        },
        {
          lead: 'Front end',
          detail:
            'Cut client network I/O 60% with an RxJS caching tier and First Contentful Paint ' +
            '40% on the loan system’s Angular client, with 90% Jest coverage on critical modules.',
        },
      ],
      tags: ['NestJS', 'TypeScript', 'SQL Server', 'TypeORM', 'GCP Pub/Sub', 'Angular', 'RxJS'],
    },
    {
      role: 'Freelance Backend Engineer',
      company: 'Fliptoe',
      period: 'Sep 2025 – Present',
      terms: 'Freelance, part-time · Remote',
      current: true,
      summary:
        'Sole backend engineer for a live social video app: architecture, API design, the ' +
        'real-time presence layer and data modelling, end to end.',
      highlights: [
        {
          lead: 'Streaming server',
          detail:
            'Live video in Go — RTMP ingest, FFmpeg transcoding, HLS delivery — with one ' +
            'goroutine per stream and channel-based fan-out.',
        },
        {
          lead: 'WebRTC signalling',
          detail:
            'Call-state management in Go for multi-party sessions, handling reconnection and ' +
            'graceful degradation under network loss.',
        },
        {
          lead: 'AR face filters',
          detail:
            'An on-device ML pipeline in native C++ with MediaPipe face tracking, bridged to ' +
            'React Native.',
        },
      ],
      tags: ['Go', 'WebRTC', 'WebSockets', 'FFmpeg', 'MongoDB', 'C++', 'React Native'],
      caseStudies: [
        { label: 'Fliptoe platform', slug: 'fliptoe' },
        { label: 'FliptoeFace', slug: 'fliptoeface' },
      ],
    },
    {
      role: 'Solution Developer',
      company: 'iTech Mission Pvt. Ltd.',
      period: 'Sep 2022 – Aug 2023',
      terms: 'Full-time · Delhi',
      summary:
        'Built a WebSocket pipeline streaming 10,000+ live data points with sub-second ' +
        'updates, and led the move from legacy UI code to a decoupled component architecture.',
      highlights: [],
      tags: ['WebSockets', 'TypeScript', 'Angular', 'Data visualisation'],
    },
    {
      role: 'Full Stack Developer',
      company: 'Almondz Global Securities Ltd.',
      period: 'Jun 2021 – Sep 2022',
      terms: 'Full-time · Delhi',
      summary:
        'Built a Learning Management System from the ground up with role-based access ' +
        'control, and optimised SQL reporting over large operational datasets.',
      highlights: [],
      tags: ['Node.js', 'SQL', 'RBAC', 'Angular'],
    },
  ];

  /** The roles as they are laid out from md up: one inner list per screen. */
  readonly screens = groupIntoScreens(this.experiences);
}

/**
 * Splits the roles into screens: a role with highlights is a tall card and stands
 * alone; consecutive roles without any are short enough to share a screen.
 */
export function groupIntoScreens<T extends { highlights: readonly unknown[] }>(
  jobs: readonly T[]
): T[][] {
  const screens: T[][] = [];
  let shortRun: T[] | null = null;
  for (const job of jobs) {
    if (job.highlights.length) {
      screens.push([job]);
      shortRun = null;
    } else if (shortRun) {
      shortRun.push(job);
    } else {
      shortRun = [job];
      screens.push(shortRun);
    }
  }
  return screens;
}
