import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  inject,
  Signal,
  signal,
} from '@angular/core';
import {
  isActive,
  IsActiveMatchOptions,
  NavigationEnd,
  Router,
  RouterLink,
  UrlTree,
} from '@angular/router';
import { injectUniqueId } from '@ngx-uk-frontend/core/form-utils';
import { GovUKServiceNavigationItemDirective } from './item/navigation-item.directive';

/** The GOV.UK Frontend tablet breakpoint, used when the stylesheet does not set it. */
const DEFAULT_TABLET_BREAKPOINT = '40.0625rem';

/** An item is the current page at its own path, whatever the query string says (a page of results is still the page). */
const PAGE_MATCH: IsActiveMatchOptions = {
  paths: 'exact',
  queryParams: 'ignored',
  fragment: 'ignored',
  matrixParams: 'ignored',
};

/** An item is in the current section at or below the address of its section. */
const SECTION_MATCH: IsActiveMatchOptions = {
  paths: 'subset',
  queryParams: 'subset',
  fragment: 'ignored',
  matrixParams: 'ignored',
};

/** What the item is to the page the router is at: the page itself, its section, or neither. */
type ItemState = 'page' | 'section' | null;

/**
 * This component implements the GOV.UK Design System service navigation component.
 * It provides a way for users to navigate between different sections of a service.
 *
 * With more than one item, screens narrower than the GOV.UK tablet breakpoint
 * collapse the list behind a "Menu" button, as the `govuk-frontend` 5.x script
 * does. Until the browser has rendered the component (and where it cannot match
 * media queries), the button stays hidden and the list shows.
 *
 * An item marks itself as the current page when the router is at its `link`,
 * and as the current section when the router is at or below its `section`;
 * `current` and `active` set either by hand.
 *
 * @see https://design-system.service.gov.uk/components/service-navigation/
 */
@Component({
  selector: 'ngx-govuk-service-navigation',
  imports: [RouterLink],
  templateUrl: './navigation.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GovUKServiceNavigationComponent {
  /** Collection of navigation items that are children of this component. */
  readonly items = contentChildren(GovUKServiceNavigationItemDirective);

  /** The `id` of the list, which the menu button controls. */
  protected readonly listId = injectUniqueId('ngx-govuk-service-navigation');

  /**
   * For each item, in the order of `items`, signals of whether the router is at
   * its `link` and within its `section`. The list is built from the items alone
   * and does not track the router's address, so a navigation does not rebuild it.
   */
  private readonly matchers = computed(() =>
    this.items().map((item) => ({
      item,
      page: this.activeSignal(item.link(), PAGE_MATCH),
      section: this.activeSignal(item.section(), SECTION_MATCH),
    })),
  );

  /** What each item is to the page the router is at, in the order of `items`. */
  protected readonly states = computed(() =>
    this.matchers().map(({ item, page, section }): ItemState => {
      if (item.current() ?? page?.() ?? false) {
        return 'page';
      }
      return (item.active() ?? section?.() ?? false) ? 'section' : null;
    }),
  );

  /** Whether the list collapses on a narrow screen: only with more than one item. */
  protected readonly collapsible = computed(() => this.items().length > 1);

  /** Whether the screen is narrower than the tablet breakpoint. */
  protected readonly narrowScreen = signal(false);

  /** Whether the user has opened the menu on a narrow screen. */
  protected readonly menuOpen = signal(false);

  /** Whether the list is hidden: collapsed and closed on a narrow screen. */
  protected readonly listHidden = computed(
    () => this.collapsible() && this.narrowScreen() && !this.menuOpen(),
  );

  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);

  constructor() {
    // A single-page app does not reload when an item is followed, so the menu
    // the user opened must close itself once the new page has loaded.
    const subscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.menuOpen.set(false);
      }
    });
    this.destroyRef.onDestroy(() => subscription.unsubscribe());
    afterNextRender(() => this.watchScreenWidth());
  }

  /** Opens the menu when it is closed, and closes it when it is open. */
  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  /**
   * Closes the menu. Following the item for the current address sends the
   * router no `NavigationEnd`, so the item link closes it directly.
   */
  protected closeMenu(): void {
    this.menuOpen.set(false);
  }

  /** A signal of whether the router is at the link; `undefined` when there is no link to match. */
  private activeSignal(
    link: RouterLink['routerLink'],
    options: IsActiveMatchOptions,
  ): Signal<boolean> | undefined {
    if (link === undefined || link === null) {
      return undefined;
    }
    let tree: UrlTree;
    if (link instanceof UrlTree) {
      tree = link;
    } else if (typeof link === 'string') {
      tree = this.router.parseUrl(link.startsWith('/') ? link : `/${link}`);
    } else {
      tree = this.router.createUrlTree(link);
    }
    return isActive(tree, this.router, options);
  }

  private watchScreenWidth(): void {
    const view = this.document.defaultView;
    if (typeof view?.matchMedia !== 'function') {
      return;
    }

    const breakpoint =
      view
        .getComputedStyle(this.document.documentElement)
        .getPropertyValue('--govuk-breakpoint-tablet')
        .trim() || DEFAULT_TABLET_BREAKPOINT;
    const wideScreen = view.matchMedia(`(min-width: ${breakpoint})`);
    const update = () => this.narrowScreen.set(!wideScreen.matches);

    update();
    wideScreen.addEventListener('change', update);
    this.destroyRef.onDestroy(() =>
      wideScreen.removeEventListener('change', update),
    );
  }
}
