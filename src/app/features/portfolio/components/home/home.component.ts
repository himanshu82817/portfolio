import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ActivityComponent } from '../../activity/activity.component';
import { AboutComponent } from '../about/about.component';
import { ContactComponent } from '../contact/contact.component';
import { ExperienceComponent } from '../experience/experience.component';
import { HeroComponent } from '../hero/hero.component';
import { SectionLabelComponent } from '../../../../shared/components/section-label/section-label.component';
import { TechIconComponent } from '../../../../shared/tech/tech-icon.component';

/** A case study as it is listed on the home page: enough to decide whether to open it. */
export interface FeaturedWork {
  slug: string;
  title: string;
  kind: string;
  /** The main technologies, shown as chips with their logos. */
  tech: string[];
  summary: string;
}

/**
 * The home page's own short list of case studies.
 *
 * Written out here rather than read from the case-study registry, which would pull
 * every case study's full text into the first page a visitor loads. home.component.spec.ts
 * checks that each slug is a published case study, so this list cannot link to a
 * draft or to a page that no longer exists.
 */
export const FEATURED_WORK: readonly FeaturedWork[] = [
  {
    slug: 'lifeboard',
    title: 'LifeBoard',
    kind: 'Product',
    tech: ['NestJS', 'MongoDB', 'Angular', 'GCP Cloud Run'],
    summary:
      'A scrapbook for your days. A NestJS API on Cloud Run with per-user encryption ' +
      'and reliable reminders, and an offline-first Angular client.',
  },
  {
    slug: 'fliptoe',
    title: 'Fliptoe platform',
    kind: 'Live social video',
    tech: ['Go', 'Node.js', 'WebRTC', 'MongoDB'],
    summary:
      'The backend for a live video app: a real-time server in Go, a Node.js API that ' +
      'owns money, and settlement that stays correct when requests repeat.',
  },
  {
    slug: 'fliptoeface',
    title: 'FliptoeFace',
    kind: 'On-device AR',
    tech: ['React Native', 'MediaPipe', 'OpenGL'],
    summary:
      'Real-time face effects rendered on the phone with MediaPipe tracking and an ' +
      'OpenGL warp, working inside live WebRTC calls.',
  },
];

/**
 * The whole introduction on one page: who, what, where, the work, and how to get
 * in touch. It used to be four routes; a visitor now scrolls instead of navigating,
 * and a search engine reads one page with all of it. The case studies and posts
 * keep their own pages, because each one is about a different subject.
 */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    RouterLink,
    HeroComponent,
    AboutComponent,
    ExperienceComponent,
    ActivityComponent,
    ContactComponent,
    SectionLabelComponent,
    TechIconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.component.html',
})
export class HomeComponent {
  readonly work = FEATURED_WORK;
}
