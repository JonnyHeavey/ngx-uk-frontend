import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { PaginationDirective } from '@ngx-uk-frontend/core/pagination';

/**
 * Pagination mode - defines layout and behavior
 */
export type PaginationMode = 'block' | 'list';

/**
 * This component implements the GOV.UK Design System pagination component.
 * It helps users navigate between pages in a collection of content.
 *
 * Each link is a router link to the current address with its `page` query
 * parameter set to the page it leads to; other query parameters are kept.
 * The outputs still emit when a link is followed in the current view.
 *
 * @see https://design-system.service.gov.uk/components/pagination/
 */
@Component({
  selector: 'ngx-govuk-pagination',
  imports: [RouterLink],
  templateUrl: './pagination.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GovUKPaginationComponent extends PaginationDirective {
  /** Pagination mode - 'block' or 'list' */
  readonly mode = input<PaginationMode>('list');

  /** Accessible name of the pagination landmark (the `nav` element) */
  readonly landmarkLabel = input<string>('Pagination');

  /** Computed check if mode is block */
  readonly isBlockMode = computed(() => this.mode() === 'block');

  /** Page number the previous link leads to */
  readonly previousPage = computed(() => this.currentPage() - 1);

  /** Page number the next link leads to */
  readonly nextPage = computed(() => this.currentPage() + 1);

  /**
   * Whether a click follows the link in the current view. A click with a
   * modifier key opens the address elsewhere (a new tab or window), as
   * `RouterLink` does, so the outputs do not emit for it.
   */
  protected followsHere(event: MouseEvent): boolean {
    return (
      event.button === 0 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.shiftKey &&
      !event.altKey
    );
  }
}
