import { ChangeDetectionStrategy, Component } from '@angular/core';

import { SITE } from '../../../../core/site.config';
import { SectionLabelComponent } from '../../../../shared/components/section-label/section-label.component';
import { TechIconComponent } from '../../../../shared/tech/tech-icon.component';

/**
 * The Contact section of the home page: the ways to reach me, as plain links.
 *
 * There used to be a form here. With no form provider configured it only opened
 * the visitor's mail client, which the email link already does — so the form, its
 * validation and the HTTP client behind it were removed.
 */
@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [SectionLabelComponent, TechIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './contact.component.html',
})
export class ContactComponent {
  readonly site = SITE;
}
