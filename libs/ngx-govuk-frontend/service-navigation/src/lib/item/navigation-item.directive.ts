import { Directive, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * One item of the GOV.UK service navigation. It renders nothing itself: the
 * parent service navigation renders each item as a list item with a link.
 *
 * @see https://design-system.service.gov.uk/components/service-navigation/
 */
@Directive({
  selector: 'ngx-govuk-service-navigation-item',
})
export class GovUKServiceNavigationItemDirective {
  /** Text of the navigation link. */
  readonly label = input.required<string>();
  /** Where the item links to, as a router link. */
  readonly link = input<RouterLink['routerLink']>();
}
