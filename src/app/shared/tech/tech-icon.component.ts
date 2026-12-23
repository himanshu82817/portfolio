import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { techIcon } from './tech-icons';

/**
 * The logo of a platform, tool or language, sized to the text beside it:
 * `<app-tech-icon name="TypeScript" /> TypeScript`.
 *
 * Always decorative — the name is written next to it — so it is hidden from screen
 * readers. A name with no icon renders nothing and takes no space, so a list can
 * pass every item through without checking first.
 */
@Component({
  selector: 'app-tech-icon',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (icon(); as i) {
      @if (i.kind === 'logo') {
        <svg class="block size-full" viewBox="0 0 24 24" [attr.fill]="i.color" aria-hidden="true">
          <path [attr.d]="i.path" />
        </svg>
      } @else {
        <span
          class="material-symbols-outlined block size-full text-[1.15em] leading-none"
          aria-hidden="true"
          >{{ i.name }}</span
        >
      }
    }
  `,
  host: {
    class: 'shrink-0 size-[1.15em]',
    '[class.inline-block]': 'icon() !== null',
    '[class.hidden]': 'icon() === null',
  },
})
export class TechIconComponent {
  readonly name = input.required<string>();
  readonly icon = computed(() => techIcon(this.name()));
}
