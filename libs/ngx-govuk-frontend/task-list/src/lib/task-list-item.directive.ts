import { booleanAttribute, Directive, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GovUKTagColor } from 'ngx-govuk-frontend/tag';

/**
 * Directive for an individual task list item
 *
 * This directive is used declaratively and rendered by the parent task list component.
 * It doesn't render anything itself - it just provides a declarative API for the task list.
 */
@Directive({
  selector: 'ngx-govuk-task-list-item',
})
export class GovUKTaskListItemDirective {
  /**
   * The title of the task to display
   * Required field that will be displayed as the main text for the task
   */
  readonly title = input.required<string>();

  /**
   * Text to display as the status of the task
   * This will be shown either as plain text or within a tag depending on whether tagColor is provided
   */
  readonly statusText = input.required<string>();

  /**
   * Optional hint text to display below the task title
   * Provides additional context or guidance for the task
   */
  readonly hint = input<string>();

  /**
   * Optional URL for the task link, which the browser loads
   * If provided and noLink is false, the task title will be rendered as a link to this URL.
   * With neither href nor link, the title is plain text, as the reference renders it
   */
  readonly href = input<string>();

  /**
   * Optional Angular router link for the task, which the router follows
   * If provided and noLink is false, the task title will be rendered as a link to this URL.
   * It wins over href when both are set. The input is not called `routerLink`,
   * so Angular's `RouterLink` does not also match the host element.
   */
  readonly link = input<RouterLink['routerLink']>();

  /**
   * Color of the tag to use for the status
   * If provided, the status will be shown as a tag with this color
   * If not provided, the status will be shown as plain text
   */
  readonly tagColor = input<GovUKTagColor>();

  /**
   * When true, the task item will not be rendered as a link, and its status
   * is shown in grey with `govuk-task-list__status--cannot-start-yet`, as the
   * reference shows a task that cannot start yet
   * @default false
   */
  readonly noLink = input(false, { transform: booleanAttribute });
}
