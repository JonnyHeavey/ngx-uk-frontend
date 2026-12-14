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
  /**
   * Where the item's section starts, as a router link. The item marks the
   * section as current (`aria-current="true"`) on that address and on every
   * address below it. Without it the item has no section.
   */
  readonly section = input<RouterLink['routerLink']>();
  /**
   * Marks the item as the current page (`aria-current="page"`) by hand. Left
   * unset, the item is the current page when the router is at its `link`;
   * `false` switches that off.
   */
  readonly current = input<boolean>();
  /**
   * Marks the item as the current section (`aria-current="true"`) by hand.
   * Left unset, the item is in the current section when the router is at or
   * below its `section`; `false` switches that off. The current page wins.
   */
  readonly active = input<boolean>();
}
