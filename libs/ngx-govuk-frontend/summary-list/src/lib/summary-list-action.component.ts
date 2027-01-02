import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  input,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * This component implements an action link in a GOV.UK Design System summary list component.
 * It provides a link for changing information in a summary list item.
 *
 * @see https://design-system.service.gov.uk/components/summary-list/
 */
@Component({
  selector: 'ngx-govuk-summary-list-action',
  templateUrl: './summary-list-action.component.html',
  imports: [NgTemplateOutlet, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GovUKSummaryListActionComponent {
  /**
   * The URL for the action link, which the browser loads.
   * Use either href or link; link wins when both are set.
   */
  readonly href = input<string>();

  /**
   * The Angular router link for the action, which the router follows.
   * Use either href or link; link wins when both are set. The input is not
   * called `routerLink`, so Angular's `RouterLink` does not also match the
   * host element.
   */
  readonly link = input<RouterLink['routerLink']>();

  /**
   * Optional visually hidden text for improved accessibility
   * This is used to provide context for screen readers, e.g. "Change name"
   */
  readonly visuallyHiddenText = input<string>();

  /**
   * Template reference for the action
   * This is used by parent components to render the action link in the appropriate context
   * (either directly or as part of a list)
   */
  readonly actionTemplate =
    viewChild.required<TemplateRef<unknown>>('actionTemplate');
}
