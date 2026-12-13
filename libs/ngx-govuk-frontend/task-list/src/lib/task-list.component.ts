import {
  ChangeDetectionStrategy,
  Component,
  contentChildren,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { injectUniqueId } from '@ngx-uk-frontend/core/form-utils';
import { GovUKTagComponent } from 'ngx-govuk-frontend/tag';
import { GovUKTaskListItemDirective } from './task-list-item.directive';

/**
 * Component for displaying a GOV.UK task list.
 *
 * A task list helps users understand:
 * - the tasks they need to complete
 * - the order they need to complete tasks in
 * - when they have completed a task
 *
 * This component implements the GOV.UK Design System task list pattern.
 *
 * @see https://design-system.service.gov.uk/components/task-list/
 */
@Component({
  selector: 'ngx-govuk-task-list',
  templateUrl: './task-list.component.html',
  imports: [GovUKTagComponent, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GovUKTaskListComponent {
  /**
   * Query for all task list item directives using signal-based query.
   * This allows the component to iterate through the child task list items.
   */
  readonly taskItems = contentChildren(GovUKTaskListItemDirective);

  /** Base of the item ids, generated so that two task lists never share one. */
  readonly listId = injectUniqueId('ngx-uk-task-list');

  /**
   * Id of an item's hint or status, `{listId}-{n}-hint` or `{listId}-{n}-status`
   * where `n` counts the items from 1, as the reference's ids do.
   */
  itemId(index: number, part: 'hint' | 'status'): string {
    return `${this.listId()}-${index + 1}-${part}`;
  }

  /**
   * Whether an item's title is a link: it has an address (`href` or
   * `routerLink`) and is not `noLink`. The reference renders the link, and
   * `govuk-task-list__item--with-link`, only for an item with an address.
   */
  hasLink(item: GovUKTaskListItemDirective): boolean {
    return !item.noLink() && !!(item.routerLink() || item.href());
  }
}
