import { ChangeDetectionStrategy, Component, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BreadcrumbDirective, BreadcrumbsDirective } from '../index';

@Component({
  selector: 'test-breadcrumb',
  template: '',
  providers: [
    { provide: BreadcrumbDirective, useExisting: TestBreadcrumbComponent },
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
})
class TestBreadcrumbComponent extends BreadcrumbDirective {}

@Component({
  selector: 'test-breadcrumbs',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.Eager,
})
class TestBreadcrumbsComponent extends BreadcrumbsDirective {}

@Component({
  imports: [TestBreadcrumbsComponent, TestBreadcrumbComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <test-breadcrumbs>
      <test-breadcrumb label="Home" link="/" />
      <test-breadcrumb label="Section" [link]="['/section']" />
      <test-breadcrumb label="Page" />
    </test-breadcrumbs>
  `,
})
class HostComponent {
  breadcrumbs = viewChild.required(TestBreadcrumbsComponent);
}

describe('BreadcrumbsDirective', () => {
  it('collects every projected breadcrumb in order', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const items = fixture.componentInstance.breadcrumbs().items();
    expect(items.map((i) => i.label())).toEqual(['Home', 'Section', 'Page']);
  });
});

describe('BreadcrumbDirective', () => {
  function items() {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    return fixture.componentInstance.breadcrumbs().items();
  }

  it('keeps the link as given, as a string or a command array', () => {
    const [home, section] = items();
    expect(home.link()).toBe('/');
    expect(section.link()).toEqual(['/section']);
  });

  it('has no link by default', () => {
    expect(items()[2].link()).toBeUndefined();
  });

  it('is not current by default', () => {
    expect(items()[0].current()).toBe(false);
  });
});
