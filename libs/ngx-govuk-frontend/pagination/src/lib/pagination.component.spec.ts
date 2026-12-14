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
import type { PaginationMode } from '../index';
import { GovUKPaginationComponent } from './pagination.component';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <ngx-govuk-pagination
      [itemCount]="itemCount"
      [itemsPerPage]="itemsPerPage"
      [currentPage]="currentPage"
      [mode]="mode"
      [previousTitle]="previousTitle"
      [previousLabel]="previousLabel"
      [nextTitle]="nextTitle"
      [nextLabel]="nextLabel"
      (pageChange)="pageChanges.push($event)"
      (previousClick)="previousClicks = previousClicks + 1"
      (nextClick)="nextClicks = nextClicks + 1"
    ></ngx-govuk-pagination>
  `,
  imports: [GovUKPaginationComponent],
})
class TestHostComponent {
  itemCount = 100;
  itemsPerPage = 10;
  currentPage = 5;
  mode: PaginationMode = 'list';
  previousTitle = 'Previous';
  previousLabel: string | null = null;
  nextTitle = 'Next';
  nextLabel: string | null = null;

  pageChanges: number[] = [];
  previousClicks = 0;
  nextClicks = 0;

  component = viewChild.required(GovUKPaginationComponent);
}

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<ngx-govuk-pagination
    [itemCount]="30"
    landmarkLabel="Search results pages"
  />`,
  imports: [GovUKPaginationComponent],
})
class LabelledHostComponent {}

@Component({
  template: `<ngx-govuk-pagination
    [itemCount]="100"
    [currentPage]="currentPage()"
  />`,
  imports: [GovUKPaginationComponent],
})
class ZonelessHostComponent {
  currentPage = signal(1);
}

@Component({ template: '' })
class ResultsPageComponent {}

/**
 * Activates `link` from the keyboard as a browser does: Enter on a link fires
 * `keydown`, then the link's `click`. jsdom does not synthesise the click.
 */
function pressEnter(link: HTMLElement): void {
  link.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
  );
  link.click();
  link.dispatchEvent(
    new KeyboardEvent('keyup', { key: 'Enter', bubbles: true }),
  );
}

describe('GovUKPaginationComponent', () => {
  let hostComponent: TestHostComponent;
  let component: GovUKPaginationComponent;
  let fixture: ComponentFixture<TestHostComponent>;

  const query = <T extends Element = HTMLAnchorElement>(selector: string) =>
    fixture.nativeElement.querySelector(selector) as T | null;
  const queryAll = <T extends Element = HTMLAnchorElement>(selector: string) =>
    Array.from(fixture.nativeElement.querySelectorAll(selector)) as T[];
  const pageLinks = () => queryAll('.govuk-pagination__list a');
  const previousLink = () => query('.govuk-pagination__prev a');
  const nextLink = () => query('.govuk-pagination__next a');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
      providers: [
        provideRouter([{ path: 'results', component: ResultsPageComponent }]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    hostComponent = fixture.componentInstance;
    fixture.detectChanges();
    component = hostComponent.component();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('landmark', () => {
    it('names the nav "Pagination" by default', () => {
      expect(query('nav')?.getAttribute('aria-label')).toBe('Pagination');
    });

    it('names the nav with landmarkLabel', () => {
      const labelled = TestBed.createComponent(LabelledHostComponent);
      labelled.detectChanges();
      expect(
        labelled.nativeElement.querySelector('nav').getAttribute('aria-label'),
      ).toBe('Search results pages');
    });
  });

  describe('link addresses', () => {
    it('gives no link a javascript: address', () => {
      const links = queryAll('a');
      expect(links.length).toBeGreaterThan(0);
      for (const link of links) {
        expect(link.getAttribute('href')).not.toMatch(/^javascript:/i);
      }
    });

    it('puts each page number in its link address', () => {
      const links = pageLinks();
      expect(links.map((l) => l.textContent?.trim())).toEqual([
        '1',
        '4',
        '5',
        '6',
        '10',
      ]);
      for (const link of links) {
        expect(link.getAttribute('href')).toBe(
          `/?page=${link.textContent?.trim()}`,
        );
      }
    });

    it('links previous to the page before and next to the page after', () => {
      expect(previousLink()?.getAttribute('href')).toBe('/?page=4');
      expect(nextLink()?.getAttribute('href')).toBe('/?page=6');
    });

    it('keeps the current path and its other query parameters', async () => {
      await TestBed.inject(Router).navigateByUrl('/results?sort=name&page=5');
      fixture.detectChanges();
      expect(pageLinks()[0].getAttribute('href')).toBe(
        '/results?sort=name&page=1',
      );
      expect(nextLink()?.getAttribute('href')).toBe(
        '/results?sort=name&page=6',
      );
    });

    it('navigates to the page when a link is followed', async () => {
      pageLinks()[0].click();
      await fixture.whenStable();
      expect(TestBed.inject(Router).url).toBe('/?page=1');
    });
  });

  describe('List mode', () => {
    it('should render pagination with correct number of items', () => {
      // For page 5 with 100 items (10 pages), we expect 7 items (including ellipses)
      expect(queryAll('.govuk-pagination__item').length).toBe(7);
    });

    it('should mark current page as active', () => {
      const current = query('.govuk-pagination__item--current a');
      expect(current?.textContent?.trim()).toBe('5');
      expect(current?.getAttribute('aria-current')).toBe('page');
    });

    it('marks no other page as current', () => {
      const marked = queryAll('[aria-current]');
      expect(marked.map((l) => l.textContent?.trim())).toEqual(['5']);
    });

    it('should render ellipsis correctly', () => {
      expect(queryAll('.govuk-pagination__ellipsis').length).toBe(2);
    });

    it('should emit pageChange event when clicking a page', () => {
      pageLinks()[0].click();
      expect(hostComponent.pageChanges).toEqual([1]);
    });

    it('emits pageChange once when a page link is activated with Enter', () => {
      pressEnter(pageLinks()[1]);
      expect(hostComponent.pageChanges).toEqual([4]);
    });

    it('emits nothing when a link is opened elsewhere with a modifier key', () => {
      const init = { bubbles: true, cancelable: true, button: 0 };
      pageLinks()[0].dispatchEvent(
        new MouseEvent('click', { ...init, ctrlKey: true }),
      );
      previousLink()?.dispatchEvent(
        new MouseEvent('click', { ...init, metaKey: true }),
      );
      nextLink()?.dispatchEvent(
        new MouseEvent('click', { ...init, shiftKey: true }),
      );
      expect(hostComponent.pageChanges).toEqual([]);
      expect(hostComponent.previousClicks).toBe(0);
      expect(hostComponent.nextClicks).toBe(0);
    });

    it('should not emit pageChange for ellipsis items', () => {
      const ellipsis = query<HTMLElement>('.govuk-pagination__ellipsis');
      ellipsis?.parentElement?.click();
      expect(hostComponent.pageChanges).toEqual([]);
    });
  });

  describe('Previous and Next links', () => {
    it('should render previous link with correct text', () => {
      const title = query(
        '.govuk-pagination__prev .govuk-pagination__link-title',
      );
      expect(title?.textContent?.trim().startsWith('Previous')).toBe(true);
    });

    it('should render next link with correct text', () => {
      const title = query(
        '.govuk-pagination__next .govuk-pagination__link-title',
      );
      expect(title?.textContent?.trim().startsWith('Next')).toBe(true);
    });

    it('should emit previousClick event when clicking previous link', () => {
      previousLink()?.click();
      expect(hostComponent.previousClicks).toBe(1);
    });

    it('should emit nextClick event when clicking next link', () => {
      nextLink()?.click();
      expect(hostComponent.nextClicks).toBe(1);
    });

    it('emits previousClick and nextClick once each when activated with Enter', () => {
      pressEnter(previousLink() as HTMLAnchorElement);
      pressEnter(nextLink() as HTMLAnchorElement);
      expect(hostComponent.previousClicks).toBe(1);
      expect(hostComponent.nextClicks).toBe(1);
    });

    it('should hide previous link on first page', () => {
      hostComponent.currentPage = 1;
      fixture.detectChanges();
      expect(query('.govuk-pagination__prev')).toBeNull();
    });

    it('should hide next link on last page', () => {
      hostComponent.currentPage = 10; // Last page (100 items, 10 per page)
      fixture.detectChanges();
      expect(query('.govuk-pagination__next')).toBeNull();
    });

    it('renders neither previous nor next with one page of items', () => {
      hostComponent.itemCount = 7;
      hostComponent.currentPage = 1;
      fixture.detectChanges();
      expect(query('.govuk-pagination__prev')).toBeNull();
      expect(query('.govuk-pagination__next')).toBeNull();
    });

    it('should use custom link text when provided', () => {
      hostComponent.previousTitle = 'Go back';
      hostComponent.nextTitle = 'Continue';
      fixture.detectChanges();

      const prev = query(
        '.govuk-pagination__prev .govuk-pagination__link-title',
      );
      const next = query(
        '.govuk-pagination__next .govuk-pagination__link-title',
      );
      expect(prev?.textContent?.trim().startsWith('Go back')).toBe(true);
      expect(next?.textContent?.trim().startsWith('Continue')).toBe(true);
    });
  });

  describe('Block mode', () => {
    beforeEach(() => {
      hostComponent.mode = 'block';
      hostComponent.previousLabel = 'Application details';
      hostComponent.nextLabel = 'Check your answers';
      fixture.detectChanges();
    });

    it('should add block mode class', () => {
      expect(
        query('.govuk-pagination')?.classList.contains(
          'govuk-pagination--block',
        ),
      ).toBe(true);
    });

    it('should not render page items in block mode', () => {
      expect(query('.govuk-pagination__list')).toBeNull();
    });

    it('should render labels in block mode', () => {
      const prev = query(
        '.govuk-pagination__prev .govuk-pagination__link-label',
      );
      const next = query(
        '.govuk-pagination__next .govuk-pagination__link-label',
      );
      expect(prev?.textContent?.trim()).toBe('Application details');
      expect(next?.textContent?.trim()).toBe('Check your answers');
    });

    it('links previous and next to their page numbers', () => {
      expect(previousLink()?.getAttribute('href')).toBe('/?page=4');
      expect(nextLink()?.getAttribute('href')).toBe('/?page=6');
    });

    it('has no axe violations', async () => {
      await expectNoAxeViolations(fixture.nativeElement);
    });
  });

  describe('Edge cases', () => {
    it('should handle zero items correctly', () => {
      hostComponent.itemCount = 0;
      fixture.detectChanges();
      expect(queryAll('.govuk-pagination__item').length).toBe(0);
    });

    it('should handle few pages correctly', () => {
      hostComponent.itemCount = 25;
      hostComponent.itemsPerPage = 10;
      hostComponent.currentPage = 2;
      fixture.detectChanges();
      expect(queryAll('.govuk-pagination__item').length).toBe(3);
      expect(queryAll('.govuk-pagination__ellipsis').length).toBe(0);
    });
  });

  it('has no axe violations', async () => {
    await expectNoAxeViolations(fixture.nativeElement);
  });

  describe('without Zone.js', () => {
    it('moves the current page and the link addresses with currentPage', async () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({ providers: [provideRouter([])] });
      const zoneless = await createZonelessFixture(ZonelessHostComponent);
      zoneless.componentInstance.currentPage.set(2);
      await zoneless.whenStable();

      const el: HTMLElement = zoneless.nativeElement;
      expect(
        el.querySelector('[aria-current="page"]')?.textContent?.trim(),
      ).toBe('2');
      expect(
        el.querySelector('.govuk-pagination__prev a')?.getAttribute('href'),
      ).toBe('/?page=1');
    });
  });
});
