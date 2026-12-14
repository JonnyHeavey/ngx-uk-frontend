import {
  ChangeDetectionStrategy,
  Component,
  signal,
  viewChild,
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { expectNoAxeViolations } from '../../../src/testing/axe';
import { createZonelessFixture } from '../../../src/testing/zoneless';
import { GovUKServiceNavigationItemDirective } from './item/navigation-item.directive';
import { GovUKServiceNavigationComponent } from './navigation.component';

interface NavigationItem {
  text: string;
  link: string;
}

const THREE_ITEMS: NavigationItem[] = [
  { text: 'Item 1', link: '/item1' },
  { text: 'Item 2', link: '/item2' },
  { text: 'Item 3', link: '/item3' },
];

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <ngx-govuk-service-navigation>
      @for (item of items(); track item.text) {
        <ngx-govuk-service-navigation-item
          [link]="item.link"
          [label]="item.text"
        />
      }
    </ngx-govuk-service-navigation>
  `,
  imports: [
    GovUKServiceNavigationComponent,
    GovUKServiceNavigationItemDirective,
  ],
})
class TestHostComponent {
  readonly items = signal<NavigationItem[]>(THREE_ITEMS);
  readonly component = viewChild.required(GovUKServiceNavigationComponent);
}

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <ngx-govuk-service-navigation>
      <ngx-govuk-service-navigation-item label="One" link="/one" />
      <ngx-govuk-service-navigation-item label="Two" link="/two" />
    </ngx-govuk-service-navigation>
    <ngx-govuk-service-navigation>
      <ngx-govuk-service-navigation-item label="Three" link="/three" />
      <ngx-govuk-service-navigation-item label="Four" link="/four" />
    </ngx-govuk-service-navigation>
  `,
  imports: [
    GovUKServiceNavigationComponent,
    GovUKServiceNavigationItemDirective,
  ],
})
class TwoNavigationsHostComponent {}

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <ngx-govuk-service-navigation>
      <ngx-govuk-service-navigation-item label="Home" link="/" />
      <ngx-govuk-service-navigation-item
        label="Apply"
        link="/apply"
        section="/apply"
        [active]="applyActive()"
      />
      <ngx-govuk-service-navigation-item
        label="Guidance"
        link="/guidance"
        [current]="forceCurrent()"
        [active]="forceActive()"
      />
    </ngx-govuk-service-navigation>
  `,
  imports: [
    GovUKServiceNavigationComponent,
    GovUKServiceNavigationItemDirective,
  ],
})
class SectionHostComponent {
  readonly forceCurrent = signal<boolean | undefined>(undefined);
  readonly forceActive = signal<boolean | undefined>(undefined);
  readonly applyActive = signal<boolean | undefined>(undefined);
}

@Component({ template: '' })
class RouteStubComponent {}

/**
 * A stand-in for `window.matchMedia` that jsdom lacks: every query matches
 * while the screen is "wide", and `setWide` notifies the change listeners as a
 * browser does when the viewport crosses the breakpoint.
 */
class FakeScreen {
  readonly queries: string[] = [];
  private wide: boolean;
  private readonly listeners = new Set<() => void>();

  constructor(wide: boolean) {
    this.wide = wide;
  }

  get listenerCount(): number {
    return this.listeners.size;
  }

  readonly matchMedia = (query: string): MediaQueryList => {
    this.queries.push(query);
    const isWide = () => this.wide;
    return {
      media: query,
      get matches() {
        return isWide();
      },
      addEventListener: (_type: string, listener: () => void) =>
        this.listeners.add(listener),
      removeEventListener: (_type: string, listener: () => void) =>
        this.listeners.delete(listener),
    } as unknown as MediaQueryList;
  };

  setWide(wide: boolean): void {
    this.wide = wide;
    this.listeners.forEach((listener) => listener());
  }
}

const originalMatchMedia = window.matchMedia;

function useScreen(wide: boolean): FakeScreen {
  const screen = new FakeScreen(wide);
  window.matchMedia = screen.matchMedia;
  return screen;
}

function query<T extends Element>(
  fixture: ComponentFixture<unknown>,
  selector: string,
): T | null {
  return (fixture.nativeElement as HTMLElement).querySelector<T>(selector);
}

function toggle(fixture: ComponentFixture<unknown>): HTMLButtonElement | null {
  return query<HTMLButtonElement>(
    fixture,
    'button.govuk-service-navigation__toggle',
  );
}

function list(fixture: ComponentFixture<unknown>): HTMLUListElement {
  return query<HTMLUListElement>(
    fixture,
    'ul.govuk-service-navigation__list',
  ) as HTMLUListElement;
}

/**
 * The component reads the screen width after its first render. An application
 * renders again on its own; a fixture outside the zoneless test needs a second
 * `detectChanges()` to show what the first render read.
 */
function renderTwice(fixture: ComponentFixture<unknown>): void {
  fixture.detectChanges();
  fixture.detectChanges();
}

function links(fixture: ComponentFixture<unknown>): HTMLAnchorElement[] {
  return Array.from(
    (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLAnchorElement>(
      'a.govuk-service-navigation__link',
    ),
  );
}

describe('GovUKServiceNavigationComponent', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let screen: FakeScreen;

  function render(wide: boolean): void {
    screen = useScreen(wide);
    fixture = TestBed.createComponent(TestHostComponent);
    renderTwice(fixture);
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'item1', component: RouteStubComponent },
          { path: 'item2', component: RouteStubComponent },
          { path: 'item3', component: RouteStubComponent },
          { path: '', pathMatch: 'full', component: RouteStubComponent },
          { path: 'apply', component: RouteStubComponent },
          { path: 'apply/:page', component: RouteStubComponent },
          { path: 'guidance', component: RouteStubComponent },
        ]),
      ],
    });
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  describe('items', () => {
    beforeEach(() => render(true));

    it('should create', () => {
      expect(fixture.componentInstance.component()).toBeTruthy();
    });

    it('renders each ngx-govuk-service-navigation-item as a link', () => {
      expect(links(fixture).length).toBe(3);
    });

    it('should display correct text for each navigation item', () => {
      expect(links(fixture).map((link) => link.textContent?.trim())).toEqual([
        'Item 1',
        'Item 2',
        'Item 3',
      ]);
    });

    it('should have correct href attributes', () => {
      expect(links(fixture).map((link) => link.getAttribute('href'))).toEqual([
        '/item1',
        '/item2',
        '/item3',
      ]);
    });
  });

  describe('the current page and the current section', () => {
    let section: ComponentFixture<SectionHostComponent>;

    async function visit(url: string): Promise<void> {
      useScreen(true);
      section = TestBed.createComponent(SectionHostComponent);
      await TestBed.inject(Router).navigateByUrl(url);
      renderTwice(section);
    }

    function itemFor(text: string): HTMLLIElement {
      return links(section)
        .find((link) => link.textContent?.trim() === text)
        ?.closest('li') as HTMLLIElement;
    }

    function linkFor(text: string): HTMLAnchorElement {
      return itemFor(text).querySelector('a') as HTMLAnchorElement;
    }

    it('marks the item for the exact page with aria-current="page"', async () => {
      await visit('/guidance');
      expect(linkFor('Guidance').getAttribute('aria-current')).toBe('page');
      expect(itemFor('Guidance').classList).toContain(
        'govuk-service-navigation__item--active',
      );
      expect(
        linkFor('Guidance').querySelector(
          'strong.govuk-service-navigation__active-fallback',
        )?.textContent,
      ).toBe('Guidance');
    });

    it('keeps the item as the current page when the address has a query string', async () => {
      await visit('/guidance?page=2');
      expect(linkFor('Guidance').getAttribute('aria-current')).toBe('page');
    });

    it('marks no other item', async () => {
      await visit('/guidance');
      for (const text of ['Home', 'Apply']) {
        expect(linkFor(text).hasAttribute('aria-current')).toBe(false);
        expect(itemFor(text).classList).not.toContain(
          'govuk-service-navigation__item--active',
        );
        expect(linkFor(text).querySelector('strong')).toBeNull();
      }
    });

    it('marks an item with aria-current="true" on a page within its section', async () => {
      await visit('/apply/about-you');
      expect(linkFor('Apply').getAttribute('aria-current')).toBe('true');
      expect(itemFor('Apply').classList).toContain(
        'govuk-service-navigation__item--active',
      );
      expect(
        linkFor('Apply').querySelector(
          'strong.govuk-service-navigation__active-fallback',
        ),
      ).not.toBeNull();
      expect(linkFor('Home').hasAttribute('aria-current')).toBe(false);
    });

    it('prefers the exact page over the section for the same item', async () => {
      await visit('/apply');
      expect(linkFor('Apply').getAttribute('aria-current')).toBe('page');
    });

    it('does not treat a page outside the section as within it', async () => {
      await visit('/guidance');
      expect(linkFor('Apply').hasAttribute('aria-current')).toBe(false);
    });

    it('follows the router when the page changes', async () => {
      await visit('/guidance');
      await TestBed.inject(Router).navigateByUrl('/apply/bees');
      section.detectChanges();
      expect(linkFor('Guidance').hasAttribute('aria-current')).toBe(false);
      expect(linkFor('Apply').getAttribute('aria-current')).toBe('true');
    });

    it('does not read the links of the items again when the page changes', async () => {
      await visit('/guidance');
      const router = TestBed.inject(Router);
      const apply = router.parseUrl('/apply');
      const bees = router.parseUrl('/apply/bees');
      const parseUrl = jest.spyOn(router, 'parseUrl');

      await router.navigateByUrl(apply);
      section.detectChanges();
      await router.navigateByUrl(bees);
      section.detectChanges();

      expect(linkFor('Apply').getAttribute('aria-current')).toBe('true');
      expect(parseUrl).not.toHaveBeenCalled();
    });

    it('lets current=true mark an item as the page by hand', async () => {
      await visit('/apply/bees');
      section.componentInstance.forceCurrent.set(true);
      section.detectChanges();
      expect(linkFor('Guidance').getAttribute('aria-current')).toBe('page');
    });

    it('lets active=true mark an item as the section by hand', async () => {
      await visit('/apply/bees');
      section.componentInstance.forceActive.set(true);
      section.detectChanges();
      expect(linkFor('Guidance').getAttribute('aria-current')).toBe('true');
      expect(itemFor('Guidance').classList).toContain(
        'govuk-service-navigation__item--active',
      );
    });

    it('lets active=false switch off the section match inside the section', async () => {
      await visit('/apply/bees');
      section.componentInstance.applyActive.set(false);
      section.detectChanges();
      expect(linkFor('Apply').hasAttribute('aria-current')).toBe(false);
      expect(itemFor('Apply').classList).not.toContain(
        'govuk-service-navigation__item--active',
      );
    });

    it('lets current=false switch off the exact match', async () => {
      await visit('/guidance');
      section.componentInstance.forceCurrent.set(false);
      section.detectChanges();
      expect(linkFor('Guidance').hasAttribute('aria-current')).toBe(false);
    });

    it('has no accessibility violations on the page or in a section', async () => {
      await visit('/apply/bees');
      await expectNoAxeViolations(section.nativeElement);
      await TestBed.inject(Router).navigateByUrl('/guidance');
      section.detectChanges();
      await expectNoAxeViolations(section.nativeElement);
    });
  });

  describe('on a narrow screen', () => {
    beforeEach(() => render(false));

    it('shows a Menu button that controls the list', () => {
      const button = toggle(fixture);
      expect(button).not.toBeNull();
      expect(button?.hidden).toBe(false);
      expect(button?.hasAttribute('aria-hidden')).toBe(false);
      expect(button?.getAttribute('type')).toBe('button');
      expect(button?.textContent?.trim()).toBe('Menu');
      expect(list(fixture).id).not.toBe('');
      expect(button?.getAttribute('aria-controls')).toBe(list(fixture).id);
    });

    it('starts collapsed, with the list hidden', () => {
      expect(toggle(fixture)?.getAttribute('aria-expanded')).toBe('false');
      expect(list(fixture).hidden).toBe(true);
    });

    it('opens and closes the list on each click', () => {
      toggle(fixture)?.click();
      fixture.detectChanges();

      expect(toggle(fixture)?.getAttribute('aria-expanded')).toBe('true');
      expect(list(fixture).hidden).toBe(false);

      toggle(fixture)?.click();
      fixture.detectChanges();

      expect(toggle(fixture)?.getAttribute('aria-expanded')).toBe('false');
      expect(list(fixture).hidden).toBe(true);
    });

    it('closes the open menu when a navigation finishes', async () => {
      toggle(fixture)?.click();
      fixture.detectChanges();
      expect(toggle(fixture)?.getAttribute('aria-expanded')).toBe('true');

      await TestBed.inject(Router).navigateByUrl('/item2');
      fixture.detectChanges();

      expect(toggle(fixture)?.getAttribute('aria-expanded')).toBe('false');
      expect(list(fixture).hidden).toBe(true);
    });

    it('closes the open menu when an item link is followed', async () => {
      toggle(fixture)?.click();
      fixture.detectChanges();

      links(fixture)[1].click();
      await fixture.whenStable();
      fixture.detectChanges();

      expect(toggle(fixture)?.getAttribute('aria-expanded')).toBe('false');
    });

    it('closes the open menu when the item for the current address is followed', async () => {
      await TestBed.inject(Router).navigateByUrl('/item2');
      toggle(fixture)?.click();
      fixture.detectChanges();
      expect(toggle(fixture)?.getAttribute('aria-expanded')).toBe('true');

      links(fixture)[1].click();
      await fixture.whenStable();
      fixture.detectChanges();

      expect(toggle(fixture)?.getAttribute('aria-expanded')).toBe('false');
      expect(list(fixture).hidden).toBe(true);
    });

    it('asks for the GOV.UK tablet breakpoint', () => {
      expect(screen.queries).toEqual(['(min-width: 40.0625rem)']);
    });

    it('takes the breakpoint the GOV.UK stylesheet sets', () => {
      const root = document.documentElement;
      root.style.setProperty('--govuk-breakpoint-tablet', '40.0625em');
      try {
        render(false);
      } finally {
        root.style.removeProperty('--govuk-breakpoint-tablet');
      }

      expect(screen.queries).toEqual(['(min-width: 40.0625em)']);
    });

    it('shows the list and hides the button when the screen becomes wide', () => {
      screen.setWide(true);
      fixture.detectChanges();

      expect(toggle(fixture)?.hidden).toBe(true);
      expect(toggle(fixture)?.getAttribute('aria-hidden')).toBe('true');
      expect(list(fixture).hidden).toBe(false);
    });

    it('stops listening to the screen when destroyed', () => {
      expect(screen.listenerCount).toBe(1);

      fixture.destroy();

      expect(screen.listenerCount).toBe(0);
    });

    it('has no accessibility violations when collapsed or open', async () => {
      await expectNoAxeViolations(fixture.nativeElement);

      toggle(fixture)?.click();
      fixture.detectChanges();

      await expectNoAxeViolations(fixture.nativeElement);
    });
  });

  describe('on a wide screen', () => {
    beforeEach(() => render(true));

    it('hides the button and shows the list', () => {
      expect(toggle(fixture)?.hidden).toBe(true);
      expect(toggle(fixture)?.getAttribute('aria-hidden')).toBe('true');
      expect(list(fixture).hidden).toBe(false);
    });

    it('collapses the list when the screen becomes narrow', () => {
      screen.setWide(false);
      fixture.detectChanges();

      expect(toggle(fixture)?.hidden).toBe(false);
      expect(toggle(fixture)?.getAttribute('aria-expanded')).toBe('false');
      expect(list(fixture).hidden).toBe(true);
    });

    it('has no accessibility violations', async () => {
      await expectNoAxeViolations(fixture.nativeElement);
    });
  });

  describe('with one item', () => {
    beforeEach(() => {
      screen = useScreen(false);
      fixture = TestBed.createComponent(TestHostComponent);
      fixture.componentInstance.items.set([THREE_ITEMS[0]]);
      renderTwice(fixture);
    });

    it('shows the item with no Menu button on a narrow screen', () => {
      expect(toggle(fixture)).toBeNull();
      expect(list(fixture).hidden).toBe(false);
    });
  });

  describe('where the browser cannot match media queries', () => {
    beforeEach(() => {
      window.matchMedia = undefined as unknown as typeof window.matchMedia;
      fixture = TestBed.createComponent(TestHostComponent);
      renderTwice(fixture);
    });

    it('keeps the reference markup: button hidden, list shown', () => {
      expect(toggle(fixture)?.hidden).toBe(true);
      expect(list(fixture).hidden).toBe(false);
    });
  });

  it('gives two navigations on a page different list ids', () => {
    useScreen(false);
    const twoFixture = TestBed.createComponent(TwoNavigationsHostComponent);
    renderTwice(twoFixture);

    const lists = Array.from(
      (twoFixture.nativeElement as HTMLElement).querySelectorAll('ul'),
    );
    const buttons = Array.from(
      (twoFixture.nativeElement as HTMLElement).querySelectorAll('button'),
    );
    expect(lists.length).toBe(2);
    expect(lists[0].id).not.toBe(lists[1].id);
    expect(
      buttons.map((button) => button.getAttribute('aria-controls')),
    ).toEqual(lists.map((ul) => ul.id));
  });

  describe('without Zone.js', () => {
    it('opens the list on click', async () => {
      useScreen(false);
      const zoneless = await createZonelessFixture(TestHostComponent);

      expect(toggle(zoneless)?.getAttribute('aria-expanded')).toBe('false');

      toggle(zoneless)?.click();
      await zoneless.whenStable();

      expect(toggle(zoneless)?.getAttribute('aria-expanded')).toBe('true');
      expect(list(zoneless).hidden).toBe(false);
    });
  });
});
