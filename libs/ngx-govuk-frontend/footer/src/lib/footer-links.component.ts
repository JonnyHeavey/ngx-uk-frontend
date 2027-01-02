import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  contentChildren,
} from '@angular/core';
import { GovUKFooterLinkComponent } from './footer-link.component';

/**
 * This component implements the links section of the GOV.UK Design System footer component.
 * It renders each `ngx-govuk-footer-link` it holds as an item of the footer's inline list.
 *
 * @see https://design-system.service.gov.uk/components/footer/
 */
@Component({
  selector: 'ngx-govuk-footer-links',
  imports: [NgTemplateOutlet],
  template: `<ul class="govuk-footer__inline-list">
    @for (link of links(); track link) {
      <li class="govuk-footer__inline-list-item">
        <a class="govuk-footer__link" [attr.href]="link.href() ?? null"
          ><ng-container [ngTemplateOutlet]="link.content()"
        /></a>
      </li>
    }
  </ul>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GovUKFooterLinksComponent {
  /** The links to render, in the order the consumer places them. */
  readonly links = contentChildren(GovUKFooterLinkComponent);
}
