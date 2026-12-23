import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { SITE, yearsOfExperience } from '../../../../core/site.config';
import { contestStanding } from '../../activity/activity.data';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hero.component.html',
})
export class HeroComponent {
  readonly site = SITE;

  /**
   * Both are derived, so neither can quietly go stale: the years from
   * SITE.careerStart, and the contest standing from the LeetCode profile that is
   * fetched before every build. Without a standing on file, that stat is left out.
   */
  readonly stats = [
    {
      label: 'Years experience',
      value: `${yearsOfExperience()}+`,
      icon: 'dns',
      iconClass: 'bg-tertiary/10 text-tertiary',
    },
    ...leetcodeStat(),
  ];
}

function leetcodeStat() {
  const standing = contestStanding();
  if (!standing) return [];
  return [
    {
      label: standing.badge ? `LeetCode ${standing.badge}` : 'LeetCode contests',
      value: `Top ${standing.topPercent}%`,
      icon: 'emoji_events',
      iconClass: 'bg-primary/20 text-yellow-700 dark:text-primary',
    },
  ];
}
