import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * The small numbered label above a home page section: "02 —", or on a section's
 * later screens "02 — Experience", so a screen that does not carry the section's
 * heading still says where the reader is.
 *
 * Hidden from assistive technology: the section's own heading already names it,
 * and a screen reader has no use for "02". The numbers follow the order the
 * sections are written in on the home page (About is 01).
 */
@Component({
  selector: 'app-section-label',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block', 'aria-hidden': 'true' },
  template: `
    <p
      class="mb-3 flex items-center gap-3 text-sm font-bold uppercase tracking-[0.2em] text-gray-600 dark:text-gray-400"
    >
      <span class="text-tertiary">{{ index() }}</span>
      <span class="h-px w-8 bg-current opacity-40"></span>
      @if (text(); as t) {
        <span>{{ t }}</span>
      }
    </p>
  `,
})
export class SectionLabelComponent {
  readonly index = input.required<string>();
  /** The section's name, on screens that do not show its heading. */
  readonly text = input<string>();
}
