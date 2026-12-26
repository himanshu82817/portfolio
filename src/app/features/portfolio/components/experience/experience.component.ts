import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, PLATFORM_ID, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { SITE } from '../../../../core/site.config';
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
 * The Experience section of the home page: a timeline, newest first, with one
 * role open at a time. A closed role shows when, where, the title and the
 * company; opening it adds the summary, the highlights, the technologies and its
 * case studies. That is what lets the whole career be one of the home page's
 * screens (see "Home page screens" in styles.css).
 */
@Component({
  selector: 'app-experience',
  standalone: true,
  imports: [RouterLink, TechIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './experience.component.html',
})
export class ExperienceComponent {
  readonly site = SITE;

  /**
   * Which role is open, by position; null when all are closed.
   *
   * The newest role starts open wherever an open role still leaves the section
   * on one screen: from the md width up, and in the prerendered HTML. On a phone an
   * open role is taller than the screen, so there the timeline starts closed —
   * four rows that fit — and the reader opens what they want; the section then
   * grows and scrolls inside itself.
   */
  readonly open = signal<number | null>(
    !isPlatformBrowser(inject(PLATFORM_ID)) || window.matchMedia('(min-width: 768px)').matches
      ? 0
      : null
  );

  /**
   * Keeps `open` in step with the browser, which is what actually opens and
   * closes a <details> (and closes the others in the group). Without this the
   * next render would push a stale state back onto the elements.
   */
  onToggle(index: number, event: Event): void {
    if ((event.target as HTMLDetailsElement).open) {
      this.open.set(index);
    } else if (this.open() === index) {
      this.open.set(null);
    }
  }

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
}
