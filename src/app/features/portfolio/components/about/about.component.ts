import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { SITE, yearsOfExperience } from '../../../../core/site.config';
import { contestStanding } from '../../activity/activity.data';
import { SectionLabelComponent } from '../../../../shared/components/section-label/section-label.component';
import { TechIconComponent } from '../../../../shared/tech/tech-icon.component';

interface SkillGroup {
  name: string;
  skills: string[];
}

/** The About section of the home page: one paragraph and the skills, as text. */
@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink, SectionLabelComponent, TechIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './about.component.html',
})
export class AboutComponent {
  readonly site = SITE;
  readonly years = yearsOfExperience();
  /** From the fetched LeetCode profile; null leaves the sentence out. */
  readonly contest = contestStanding();

  /**
   * Grouped, so someone scanning for "does he do backend" finds the answer without
   * reading every item. Leaves out what is assumed at this level (HTML, CSS) and
   * what is not a skill (an editor).
   */
  readonly skillGroups: readonly SkillGroup[] = [
    { name: 'Languages', skills: ['TypeScript', 'JavaScript', 'Go', 'SQL', 'C++'] },
    {
      name: 'Backend',
      skills: [
        'Node.js',
        'NestJS',
        'REST APIs',
        'Microservices',
        'Event-driven architecture',
        'WebSockets',
        'WebRTC',
      ],
    },
    {
      name: 'Data',
      skills: ['PostgreSQL', 'SQL Server', 'MongoDB', 'Redis', 'TypeORM'],
    },
    {
      name: 'Cloud',
      skills: [
        'GCP Cloud Run',
        'GCP Pub/Sub',
        'Cloud KMS',
        'Cloud Storage',
        'AWS (EC2, S3, CloudFront)',
        'Docker',
        'GitHub Actions',
      ],
    },
    {
      name: 'Front end',
      skills: ['Angular', 'RxJS', 'NgRx', 'Tailwind CSS', 'PWA and offline-first'],
    },
    {
      name: 'Foundations',
      skills: [
        'System design',
        'Data structures and algorithms',
        'Distributed systems',
        'Concurrency',
      ],
    },
  ];
}
