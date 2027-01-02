import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  input,
  viewChild,
} from '@angular/core';

/**
 * This component implements a link in the GOV.UK Design System footer component.
 * It provides a link within the footer links section.
 *
 * Place it inside `ngx-govuk-footer-links`, which renders it as a list item
 * holding a `govuk-footer__link` anchor. The element itself is not rendered, so
 * attributes and directives put on it do not reach the page; put markup such as
 * a `lang` attribute on an element inside it.
 *
 * @see https://design-system.service.gov.uk/components/footer/
 */
@Component({
  selector: 'ngx-govuk-footer-link',
  template: `<ng-template #content><ng-content /></ng-template>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GovUKFooterLinkComponent {
  /** The link's address; without one the anchor has no `href`. */
  readonly href = input<string>();

  /** The link's text, which `ngx-govuk-footer-links` renders inside the anchor. */
  readonly content = viewChild.required<TemplateRef<unknown>>('content');
}
