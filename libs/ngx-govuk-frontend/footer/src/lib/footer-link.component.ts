import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * This component implements a link in the GOV.UK Design System footer component.
 * It provides a link within the footer links section.
 *
 * @see https://design-system.service.gov.uk/components/footer/
 */
@Component({
  selector: 'ngx-govuk-footer-link',
  template: `<li class="govuk-footer__inline-list-item">
    <a class="govuk-footer__link" [attr.href]="href() ?? null"
      ><ng-content
    /></a>
  </li>`,
  styles: [
    `
      :host {
        cursor: pointer;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GovUKFooterLinkComponent {
  /** The link's address; without one the anchor has no `href`. */
  readonly href = input<string>();
}
