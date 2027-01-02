import {
  ChangeDetectionStrategy,
  Component,
  contentChildren,
  viewChild,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AccordionDirective, AccordionItemDirective } from '../index';

@Component({
  selector: 'test-accordion-item',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
})
class TestItemComponent extends AccordionItemDirective {}

@Component({
  selector: 'test-accordion',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.Eager,
})
class TestAccordionComponent extends AccordionDirective {
  readonly items = contentChildren(TestItemComponent);
  protected getItems() {
    return this.items();
  }
}

@Component({
  imports: [TestAccordionComponent, TestItemComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <test-accordion id="acc" [initialExpanded]="initial">
      <test-accordion-item itemId="a" heading="A" />
      <test-accordion-item itemId="b" heading="B" summary="About B" expanded />
    </test-accordion>
  `,
})
class HostComponent {
  initial: string[] = [];
  accordion = viewChild.required(TestAccordionComponent);
  itemA = viewChild.required(TestItemComponent);
}

@Component({
  imports: [TestAccordionComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<test-accordion id="empty" />',
})
class EmptyHostComponent {
  accordion = viewChild.required(TestAccordionComponent);
}

describe('AccordionDirective', () => {
  function setup(initial: string[] = []) {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.initial = initial;
    fixture.detectChanges();
    const accordion = fixture.componentInstance.accordion();
    return { fixture, accordion };
  }

  it('exposes the required id', () => {
    const { accordion } = setup();
    expect(accordion.id()).toBe('acc');
  });

  it('starts with every item collapsed', () => {
    const { accordion } = setup();
    expect(accordion.expandedItems()).toEqual([]);
    expect(accordion.isExpanded('a')).toBe(false);
  });

  it('expands the initial items once the first render has run', () => {
    const { fixture, accordion } = setup(['a']);
    fixture.detectChanges();
    expect(accordion.expandedItems()).toEqual(['a']);
    expect(accordion.isExpanded('a')).toBe(true);
    expect(accordion.isExpanded('b')).toBe(false);
  });

  it('does not expand the initial items again after the user collapses them', () => {
    const { fixture, accordion } = setup(['a']);
    fixture.detectChanges();
    accordion.toggleItem('a');
    fixture.detectChanges();
    expect(accordion.expandedItems()).toEqual([]);
  });

  it('toggles an item open and closed', () => {
    const { accordion } = setup();
    accordion.toggleItem('a');
    expect(accordion.isExpanded('a')).toBe(true);
    accordion.toggleItem('a');
    expect(accordion.isExpanded('a')).toBe(false);
  });

  it('keeps the other items open when one is toggled', () => {
    const { accordion } = setup();
    accordion.toggleItem('a');
    accordion.toggleItem('b');
    accordion.toggleItem('a');
    expect(accordion.expandedItems()).toEqual(['b']);
  });

  it('reports all expanded only when every item is open', () => {
    const { accordion } = setup();
    expect(accordion.allExpanded()).toBe(false);
    accordion.toggleItem('a');
    expect(accordion.allExpanded()).toBe(false);
    accordion.toggleItem('b');
    expect(accordion.allExpanded()).toBe(true);
  });

  it('reports not all expanded when there are no items', () => {
    const fixture = TestBed.createComponent(EmptyHostComponent);
    fixture.detectChanges();
    const empty = fixture.componentInstance.accordion();
    expect(empty.allExpanded()).toBe(false);
    empty.toggleAll();
    expect(empty.expandedItems()).toEqual([]);
  });

  it('opens every item with toggleAll, then closes them all', () => {
    const { accordion } = setup();
    accordion.toggleAll();
    expect(accordion.expandedItems()).toEqual(['a', 'b']);
    accordion.toggleAll();
    expect(accordion.expandedItems()).toEqual([]);
  });

  it('opens the remaining items when toggleAll runs with some already open', () => {
    const { accordion } = setup();
    accordion.toggleItem('b');
    accordion.toggleAll();
    expect(accordion.expandedItems()).toEqual(['a', 'b']);
  });
});

describe('AccordionItemDirective', () => {
  it('reads the item inputs and defaults the optional ones', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const item = fixture.componentInstance.itemA();
    expect(item.itemId()).toBe('a');
    expect(item.heading()).toBe('A');
    expect(item.summary()).toBeUndefined();
    expect(item.expanded()).toBe(false);
  });

  it('coerces the bare expanded attribute to true', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const second = fixture.debugElement.queryAll(
      (d) => d.componentInstance instanceof TestItemComponent,
    )[1].componentInstance as TestItemComponent;
    expect(second.expanded()).toBe(true);
    expect(second.summary()).toBe('About B');
  });
});
