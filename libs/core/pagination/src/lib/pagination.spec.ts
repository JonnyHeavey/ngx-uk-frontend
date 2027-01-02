import {
  ChangeDetectionStrategy,
  Component,
  signal,
  viewChild,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PaginationDirective } from '../index';

@Component({
  selector: 'test-pagination',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
})
class TestPaginationComponent extends PaginationDirective {}

@Component({
  imports: [TestPaginationComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<test-pagination
    [itemCount]="itemCount()"
    [itemsPerPage]="itemsPerPage()"
    [currentPage]="currentPage()"
    (pageChange)="changes.push($event)"
  />`,
})
class HostComponent {
  itemCount = signal(100);
  itemsPerPage = signal(10);
  currentPage = signal(1);
  changes: number[] = [];
  pagination = viewChild.required(TestPaginationComponent);
}

@Component({
  imports: [TestPaginationComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<test-pagination />',
})
class DefaultsHostComponent {
  pagination = viewChild.required(TestPaginationComponent);
}

describe('PaginationDirective', () => {
  function setup(itemCount: number, currentPage: number, itemsPerPage = 10) {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.itemCount.set(itemCount);
    fixture.componentInstance.currentPage.set(currentPage);
    fixture.componentInstance.itemsPerPage.set(itemsPerPage);
    fixture.detectChanges();
    return { fixture, pagination: fixture.componentInstance.pagination() };
  }

  /** Renders the items as the reader sees them: numbers, with "..." for a gap. */
  function shown(pagination: PaginationDirective) {
    return pagination
      .computedItems()
      .map((i) => (i.ellipsis ? '...' : i.number));
  }

  describe('inputs', () => {
    it('has the documented defaults', () => {
      const fixture = TestBed.createComponent(DefaultsHostComponent);
      fixture.detectChanges();
      const p = fixture.componentInstance.pagination();
      expect(p.itemCount()).toBe(0);
      expect(p.itemsPerPage()).toBe(10);
      expect(p.currentPage()).toBe(1);
      expect(p.previousTitle()).toBe('Previous');
      expect(p.previousLabel()).toBeNull();
      expect(p.nextTitle()).toBe('Next');
      expect(p.nextLabel()).toBeNull();
    });
  });

  describe('totalPages', () => {
    it.each([
      [0, 10, 0],
      [1, 10, 1],
      [10, 10, 1],
      [11, 10, 2],
      [100, 10, 10],
      [101, 10, 11],
      [25, 5, 5],
    ])('%i items at %i per page is %i pages', (count, per, pages) => {
      expect(setup(count, 1, per).pagination.totalPages()).toBe(pages);
    });
  });

  describe('previous and next availability', () => {
    it('has no previous page on the first page', () => {
      expect(setup(100, 1).pagination.hasPreviousPage()).toBe(false);
    });

    it('has a previous page after the first', () => {
      expect(setup(100, 2).pagination.hasPreviousPage()).toBe(true);
    });

    it('has no next page on the last page', () => {
      expect(setup(100, 10).pagination.hasNextPage()).toBe(false);
    });

    it('has a next page before the last', () => {
      expect(setup(100, 9).pagination.hasNextPage()).toBe(true);
    });

    it('has neither with a single page', () => {
      const { pagination } = setup(5, 1);
      expect(pagination.hasPreviousPage()).toBe(false);
      expect(pagination.hasNextPage()).toBe(false);
    });
  });

  describe('computedItems', () => {
    it('is empty with no items', () => {
      expect(setup(0, 1).pagination.computedItems()).toEqual([]);
    });

    it('lists every page when there are seven or fewer', () => {
      expect(shown(setup(70, 3).pagination)).toEqual([
        '1',
        '2',
        '3',
        '4',
        '5',
        '6',
        '7',
      ]);
    });

    it('collapses the end of a long list near the start', () => {
      expect(shown(setup(1000, 1).pagination)).toEqual([
        '1',
        '2',
        '3',
        '4',
        '5',
        '...',
        '100',
      ]);
    });

    it('still collapses the end on page 4', () => {
      expect(shown(setup(1000, 4).pagination)).toEqual([
        '1',
        '2',
        '3',
        '4',
        '5',
        '...',
        '100',
      ]);
    });

    it('collapses both sides in the middle', () => {
      expect(shown(setup(1000, 50).pagination)).toEqual([
        '1',
        '...',
        '49',
        '50',
        '51',
        '...',
        '100',
      ]);
    });

    it('starts collapsing the front from page 5', () => {
      expect(shown(setup(1000, 5).pagination)).toEqual([
        '1',
        '...',
        '4',
        '5',
        '6',
        '...',
        '100',
      ]);
    });

    it('collapses the start of a long list near the end', () => {
      expect(shown(setup(1000, 100).pagination)).toEqual([
        '1',
        '...',
        '96',
        '97',
        '98',
        '99',
        '100',
      ]);
    });

    it('switches to the end layout three pages from the last', () => {
      expect(shown(setup(1000, 97).pagination)).toEqual([
        '1',
        '...',
        '96',
        '97',
        '98',
        '99',
        '100',
      ]);
      expect(shown(setup(1000, 96).pagination)).toEqual([
        '1',
        '...',
        '95',
        '96',
        '97',
        '...',
        '100',
      ]);
    });

    it('collapses with eight pages', () => {
      expect(shown(setup(80, 1).pagination)).toEqual([
        '1',
        '2',
        '3',
        '4',
        '5',
        '...',
        '8',
      ]);
    });

    it('marks only the current page as current', () => {
      const items = setup(1000, 50).pagination.computedItems();
      const current = items.filter((i) => i.current);
      expect(current.map((i) => i.number)).toEqual(['50']);
    });

    it('gives each numbered page its page number and an id', () => {
      const items = setup(30, 2).pagination.computedItems();
      expect(items.map((i) => i.pageNumber)).toEqual([1, 2, 3]);
      expect(items.map((i) => i.id)).toEqual(['page-1', 'page-2', 'page-3']);
    });

    it('gives ellipsis items no page number, and ids that differ from each other', () => {
      const ellipses = setup(1000, 50)
        .pagination.computedItems()
        .filter((i) => i.ellipsis);
      expect(ellipses.length).toBe(2);
      expect(ellipses.every((e) => e.pageNumber === undefined)).toBe(true);
      expect(new Set(ellipses.map((e) => e.id)).size).toBe(2);
    });

    it('gives the ellipses the same ids each time the items are worked out', () => {
      const { fixture, pagination } = setup(1000, 50);
      const ellipsisIds = () =>
        pagination
          .computedItems()
          .filter((i) => i.ellipsis)
          .map((i) => i.id);
      const first = ellipsisIds();

      fixture.componentInstance.currentPage.set(51);
      fixture.detectChanges();
      fixture.componentInstance.currentPage.set(50);
      fixture.detectChanges();

      expect(ellipsisIds()).toEqual(first);
    });

    it('follows a change of the current page', () => {
      const { fixture, pagination } = setup(1000, 1);
      fixture.componentInstance.currentPage.set(50);
      fixture.detectChanges();
      expect(shown(pagination)[1]).toBe('...');
    });
  });

  describe('onPageClick', () => {
    it('emits the page number of a numbered item', () => {
      const { fixture, pagination } = setup(100, 1);
      pagination.onPageClick(pagination.computedItems()[2]);
      expect(fixture.componentInstance.changes).toEqual([3]);
    });

    it('emits nothing for an ellipsis', () => {
      const { fixture, pagination } = setup(1000, 50);
      pagination.onPageClick(pagination.computedItems()[1]);
      expect(fixture.componentInstance.changes).toEqual([]);
    });
  });
});
