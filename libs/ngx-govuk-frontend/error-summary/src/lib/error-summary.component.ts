import { DOCUMENT, Location } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { ErrorSummaryDirective } from '@ngx-uk-frontend/core/error-summary';
import { GovUKErrorSummaryItemDirective } from './error-summary-item.directive';

/**
 * Component for displaying a GOV.UK error summary
 *
 * Use this component at the top of a page to summarise any errors a user has made.
 * When a user makes an error, you should show both an error summary and an error message
 * next to each answer that contains an error.
 *
 * This component implements the GOV.UK Design System error summary component.
 * It helps users understand what went wrong and how to fix it.
 *
 * @see https://design-system.service.gov.uk/components/error-summary/
 *
 * ## Router Configuration
 *
 * Each link's address is the current route with the field's fragment and the
 * current query parameters. It is built from the Angular router, so it follows
 * the route as it changes, and the component needs no anchor scrolling setup.
 *
 * As the `govuk-frontend` script does, a plain click on a link to a field
 * scrolls the field's legend (a radio or checkbox in a fieldset) or label into
 * view, then focuses the field without scrolling, so the question stays on
 * screen. The address gains the field's fragment. Only when the field, or its
 * legend or label, is missing does the click fall back to the router's
 * navigation to the fragment, which needs anchor scrolling enabled to scroll.
 * A click with a modifier key is left to the browser.
 */
@Component({
  selector: 'ngx-govuk-error-summary',
  templateUrl: './error-summary.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GovUKErrorSummaryComponent extends ErrorSummaryDirective {
  /**
   * Override the base errorItems query to use GovUK-specific directive
   */
  override readonly errorItems = contentChildren(
    GovUKErrorSummaryItemDirective,
  );

  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly location = inject(Location);
  private readonly document = inject(DOCUMENT);

  /** Counts finished navigations, so the addresses are read again after each. */
  private readonly navigations = signal(0);

  constructor() {
    super();
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.navigations.update((count) => count + 1);
      }
    });
  }

  /** Each item with the address of the current page and the item's fragment. */
  protected readonly links = computed(() => {
    this.navigations();
    return this.errorItems().map((item) => ({
      item,
      href: this.href(item.targetId()),
    }));
  });

  /** The address of the current page with the field's fragment. */
  private href(targetId: string): string {
    return this.location.prepareExternalUrl(
      this.router.serializeUrl(this.fragmentTree(targetId)),
    );
  }

  /** Brings the field and its legend or label into view and focuses the field. */
  protected follow(event: MouseEvent, targetId: string): void {
    if (
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();

    const field = this.document.getElementById(targetId);
    const legendOrLabel = field && this.legendOrLabel(field);
    if (!field || !legendOrLabel) {
      void this.router.navigateByUrl(this.fragmentTree(targetId));
      return;
    }

    legendOrLabel.scrollIntoView();
    field.focus({ preventScroll: true });
    this.location.go(this.router.serializeUrl(this.fragmentTree(targetId)));
  }

  private fragmentTree(targetId: string) {
    return this.router.createUrlTree([], {
      relativeTo: this.route,
      fragment: targetId,
      queryParamsHandling: 'preserve',
    });
  }

  /** The legend or label that `govuk-frontend` scrolls to for this field. */
  private legendOrLabel(field: HTMLElement): HTMLElement | null {
    const legend = field.closest('fieldset')?.getElementsByTagName('legend')[0];
    if (legend) {
      if (
        field instanceof HTMLInputElement &&
        ['checkbox', 'radio'].includes(field.type)
      ) {
        return legend;
      }
      const height = field.getBoundingClientRect().height;
      const view = this.document.defaultView;
      if (
        height &&
        view?.innerHeight &&
        field.getBoundingClientRect().bottom -
          legend.getBoundingClientRect().top <
          view.innerHeight / 2
      ) {
        return legend;
      }
    }
    return (
      this.document.querySelector<HTMLElement>(`label[for='${field.id}']`) ??
      field.closest('label')
    );
  }
}
