import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgClass } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { ThemeService } from '../../../core/services/theme.service';
import { visiblePosts } from '../../../features/writing/registry';

interface NavItem {
  path: string;
  /** A section of the home page. Set together with `path: '/'`. */
  fragment?: string;
  label: string;
  icon: string;
  /** Classes applied while this route is active. The foreground is paired with
   *  the background deliberately — white fails contrast on the yellow. Section
   *  links have none: they scroll the home page and are never "the current page". */
  activeClass?: string;
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [NgClass, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './navbar.component.html',
})
export class NavbarComponent {
  readonly themeService = inject(ThemeService);

  private readonly allItems: readonly NavItem[] = [
    { path: '/', fragment: 'experience', label: 'Experience', icon: 'work_history' },
    {
      path: '/projects',
      label: 'Projects',
      icon: 'grid_view',
      // Dark ink on the yellow: white would land at ~1.9:1.
      activeClass: 'bg-[#fabc05] text-[#181811] shadow-elevation-1',
    },
    {
      path: '/writing',
      label: 'Writing',
      icon: 'article',
      activeClass: 'bg-[#7b61ff] text-white shadow-elevation-1',
    },
    { path: '/', fragment: 'contact', label: 'Contact', icon: 'send' },
  ];

  /** Writing appears only while there is a post to read in this build. */
  readonly allVisible: readonly NavItem[] = this.allItems.filter(
    item => item.path !== '/writing' || visiblePosts().length > 0
  );

  /** Links to a page of their own, which can be the current page. */
  readonly inactiveClass = 'text-gray-700 dark:text-gray-200 hover:text-tertiary custom-hover';

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }
}
