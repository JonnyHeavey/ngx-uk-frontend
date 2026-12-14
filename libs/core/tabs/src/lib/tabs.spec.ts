import {
  ChangeDetectionStrategy,
  Component,
  contentChildren,
  viewChild,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TabDirective, TabsDirective } from '../index';

@Component({
  selector: 'test-tab',
  template: '<ng-template #tabContent><ng-content /></ng-template>',
  changeDetection: ChangeDetectionStrategy.Eager,
})
class TestTabComponent extends TabDirective {}

@Component({
  selector: 'test-tabs',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.Eager,
})
class TestTabsComponent extends TabsDirective {
  readonly tabItems = contentChildren(TestTabComponent);
  protected getTabs() {
    return this.tabItems();
  }
}

@Component({
  imports: [TestTabsComponent, TestTabComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <test-tabs title="Contents" [(activeTab)]="active">
      <test-tab id="past" title="Past day">One</test-tab>
      <test-tab id="week" title="Past week">Two</test-tab>
    </test-tabs>
  `,
})
class HostComponent {
  active = 0;
  tabs = viewChild.required(TestTabsComponent);
}

describe('TabsDirective', () => {
  function setup() {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    return { fixture, tabs: fixture.componentInstance.tabs() };
  }

  it('reads the required title', () => {
    expect(setup().tabs.title()).toBe('Contents');
  });

  it('starts on the first tab', () => {
    expect(setup().tabs.activeTab()).toBe(0);
  });

  it('lists the tabs the subclass supplies, in order', () => {
    expect(
      setup()
        .tabs.tabs()
        .map((t) => t.id()),
    ).toEqual(['past', 'week']);
  });

  it('selectTab makes the chosen tab active and writes it back to the binding', () => {
    const { fixture, tabs } = setup();
    tabs.selectTab(1, new Event('click'));
    fixture.detectChanges();
    expect(tabs.activeTab()).toBe(1);
    expect(fixture.componentInstance.active).toBe(1);
  });

  it('selectTab cancels the default action of the click', () => {
    const event = new Event('click', { cancelable: true });
    setup().tabs.selectTab(1, event);
    expect(event.defaultPrevented).toBe(true);
  });
});

describe('TabDirective', () => {
  function tabs() {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    return fixture.componentInstance.tabs().tabs();
  }

  it('reads the required id and title', () => {
    const [first] = tabs();
    expect(first.id()).toBe('past');
    expect(first.title()).toBe('Past day');
  });

  it('exposes the template that holds its content', () => {
    const [first] = tabs();
    expect(first.tabContent()).toBeTruthy();
    expect(typeof first.tabContent().createEmbeddedView).toBe('function');
  });
});
