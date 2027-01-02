import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  viewChild,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  SummaryListActionDirective,
  SummaryListActionsDirective,
  SummaryListCardActionsDirective,
  SummaryListCardDirective,
  SummaryListDirective,
  SummaryListItemDirective,
  SummaryListValueDirective,
} from '../index';

@Directive({ selector: 'test-list' })
class TestListDirective extends SummaryListDirective {}

@Directive({ selector: 'test-item' })
class TestItemDirective extends SummaryListItemDirective {}

@Directive({ selector: 'test-action' })
class TestActionDirective extends SummaryListActionDirective {}

@Directive({ selector: 'test-actions' })
class TestActionsDirective extends SummaryListActionsDirective {}

@Directive({ selector: 'test-card' })
class TestCardDirective extends SummaryListCardDirective {}

@Directive({ selector: 'test-card-actions' })
class TestCardActionsDirective extends SummaryListCardActionsDirective {}

@Directive({ selector: '[testValue]' })
class TestValueDirective extends SummaryListValueDirective {}

@Component({
  imports: [
    TestListDirective,
    TestItemDirective,
    TestActionDirective,
    TestActionsDirective,
    TestCardDirective,
    TestCardActionsDirective,
    TestValueDirective,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <test-list #plain />
    <test-list #borderless noBorder />
    <test-item #bare key="Name" />
    <test-item #valued key="Email" value="a@example.com" />
    <test-action #emptyAction />
    <test-action
      #fullAction
      href="/change"
      routerLink="/other"
      visuallyHiddenText="name"
    />
    <test-actions #actions />
    <test-card #card title="Apiary" />
    <test-card-actions #cardActions />
    <ng-template testValue #value><b>custom</b></ng-template>
  `,
})
class HostComponent {
  plain = viewChild.required('plain', { read: TestListDirective });
  borderless = viewChild.required('borderless', { read: TestListDirective });
  bare = viewChild.required('bare', { read: TestItemDirective });
  valued = viewChild.required('valued', { read: TestItemDirective });
  emptyAction = viewChild.required('emptyAction', {
    read: TestActionDirective,
  });
  fullAction = viewChild.required('fullAction', { read: TestActionDirective });
  actions = viewChild.required('actions', { read: TestActionsDirective });
  card = viewChild.required('card', { read: TestCardDirective });
  cardActions = viewChild.required('cardActions', {
    read: TestCardActionsDirective,
  });
  value = viewChild.required(TestValueDirective);
}

describe('summary-list directives', () => {
  let host: HostComponent;

  beforeEach(() => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    host = fixture.componentInstance;
  });

  describe('SummaryListDirective', () => {
    it('has borders by default', () => {
      expect(host.plain().noBorder()).toBe(false);
    });

    it('drops borders with the bare noBorder attribute', () => {
      expect(host.borderless().noBorder()).toBe(true);
    });
  });

  describe('SummaryListItemDirective', () => {
    it('reads the key and defaults the value to an empty string', () => {
      expect(host.bare().key()).toBe('Name');
      expect(host.bare().value()).toBe('');
    });

    it('reads the value it is given', () => {
      expect(host.valued().value()).toBe('a@example.com');
    });
  });

  describe('SummaryListActionDirective', () => {
    it('has no inputs set by default', () => {
      const action = host.emptyAction();
      expect(action.href()).toBeUndefined();
      expect(action.routerLink()).toBeUndefined();
      expect(action.visuallyHiddenText()).toBeUndefined();
    });

    it('reads href, routerLink and the visually hidden text', () => {
      const action = host.fullAction();
      expect(action.href()).toBe('/change');
      expect(action.routerLink()).toBe('/other');
      expect(action.visuallyHiddenText()).toBe('name');
    });
  });

  describe('SummaryListCardDirective', () => {
    it('reads the required title', () => {
      expect(host.card().title()).toBe('Apiary');
    });
  });

  describe('SummaryListValueDirective', () => {
    it('injects the template it is placed on', () => {
      const template = host.value().templateRef;
      expect(template.createEmbeddedView({}).rootNodes[0].textContent).toBe(
        'custom',
      );
    });
  });

  describe('marker directives', () => {
    it('can be extended and created without any input', () => {
      expect(host.actions()).toBeInstanceOf(SummaryListActionsDirective);
      expect(host.cardActions()).toBeInstanceOf(
        SummaryListCardActionsDirective,
      );
    });
  });
});
