import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * The small label at the top of a home page screen that continues a section but
 * does not show its heading — the Skills screen on a phone says "About", the
 * second half of a role says "Experience" — so every screen says where the
 * reader is. A section's first screen has the heading itself and no label.
 *
 * Hidden from assistive technology: the section's heading already names it once,
 * and hearing it again on every screen would be noise.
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
      <span class="h-px w-8 bg-current opacity-40"></span>
      <span>{{ text() }}</span>
    </p>
  `,
})
export class SectionLabelComponent {
  /** The name of the section this screen belongs to. */
  readonly text = input.required<string>();
}
