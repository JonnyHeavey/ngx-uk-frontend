import { ChangeDetectionStrategy, Component, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { expectNoAxeViolations } from '../../../src/testing/axe';
import { GovUKBreadcrumbDirective } from './breadcrumb/breadcrumb.directive';
import { GovUKBreadcrumbsComponent } from './breadcrumbs.component';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <ngx-govuk-breadcrumbs>
      @for (item of breadcrumbs; track item.text) {
        <ngx-govuk-breadcrumb [link]="item.link" [label]="item.text" />
      }
    </ngx-govuk-breadcrumbs>
  `,
  imports: [GovUKBreadcrumbsComponent, GovUKBreadcrumbDirective],
})
class TestHostComponent {
  breadcrumbs = [
    { text: 'Home', link: '/' },
    { text: 'Section', link: '/section' },
    { text: 'Current Page', link: '/section/page' },
  ];
  component = viewChild.required(GovUKBreadcrumbsComponent);
}

describe('GovUKBreadcrumbsComponent', () => {
  let component: GovUKBreadcrumbsComponent;
  let fixture: ComponentFixture<TestHostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    component = fixture.componentInstance.component();
    fixture.detectChanges();
  });

  it('should create', () => {
    TestBed.runInInjectionContext(() => {
      expect(component).toBeTruthy();
    });
  });

  it('should render all breadcrumb items', () => {
    TestBed.runInInjectionContext(() => {
      const breadcrumbItems = fixture.nativeElement.querySelectorAll(
        'ngx-govuk-breadcrumb',
      );
      expect(breadcrumbItems.length).toBe(3);
    });
  });

  it('should display correct text for each breadcrumb', () => {
    TestBed.runInInjectionContext(() => {
      const breadcrumbItems = fixture.nativeElement.querySelectorAll(
        '.govuk-breadcrumbs__link',
      );
      expect(breadcrumbItems[0].textContent.trim()).toBe('Home');
      expect(breadcrumbItems[1].textContent.trim()).toBe('Section');
      expect(breadcrumbItems[2].textContent.trim()).toBe('Current Page');
    });
  });

  it('should have correct router links', () => {
    TestBed.runInInjectionContext(() => {
      const breadcrumbItems = fixture.nativeElement.querySelectorAll(
        '.govuk-breadcrumbs__link',
      );
      expect(breadcrumbItems[0].getAttribute('href')).toBe('/');
      expect(breadcrumbItems[1].getAttribute('href')).toBe('/section');
      expect(breadcrumbItems[2].getAttribute('href')).toBe('/section/page');
    });
  });
});

describe('GovUKBreadcrumbsComponent current page', () => {
  @Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    template: `
      <ngx-govuk-breadcrumbs>
        <ngx-govuk-breadcrumb link="/" label="Home" />
        <ngx-govuk-breadcrumb
          link="/section/page"
          label="Current Page"
          [current]="true"
        />
      </ngx-govuk-breadcrumbs>
    `,
    imports: [GovUKBreadcrumbsComponent, GovUKBreadcrumbDirective],
  })
  class CurrentHostComponent {}

  function render(): HTMLElement[] {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(CurrentHostComponent);
    fixture.detectChanges();
    return Array.from(
      fixture.nativeElement.querySelectorAll('.govuk-breadcrumbs__list-item'),
    );
  }

  it('renders the current page as text marked aria-current="page"', () => {
    const current = render()[1];
    expect(current.getAttribute('aria-current')).toBe('page');
    expect(current.textContent?.trim()).toBe('Current Page');
    expect(current.querySelector('a')).toBeNull();
  });

  it('keeps the other breadcrumbs as links without aria-current', () => {
    const home = render()[0];
    expect(home.hasAttribute('aria-current')).toBe(false);
    expect(home.querySelector('a')?.getAttribute('href')).toBe('/');
  });
});

describe('GovUKBreadcrumbsComponent item without a link', () => {
  @Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    template: `
      <ngx-govuk-breadcrumbs>
        <ngx-govuk-breadcrumb link="/" label="Home" />
        <ngx-govuk-breadcrumb label="No address" />
        <ngx-govuk-breadcrumb link="/x" label="Here" [current]="true" />
      </ngx-govuk-breadcrumbs>
    `,
    imports: [GovUKBreadcrumbsComponent, GovUKBreadcrumbDirective],
  })
  class NoLinkHostComponent {}

  function render(): ComponentFixture<NoLinkHostComponent> {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(NoLinkHostComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('renders an item with no link as text, not an anchor without an href', () => {
    const fixture = render();
    const items = fixture.nativeElement.querySelectorAll(
      '.govuk-breadcrumbs__list-item',
    );
    expect(items[1].querySelector('a')).toBeNull();
    expect(items[1].textContent.trim()).toBe('No address');
    expect(items[1].hasAttribute('aria-current')).toBe(false);
    expect(items[2].getAttribute('aria-current')).toBe('page');
    expect(fixture.nativeElement.querySelectorAll('a:not([href])').length).toBe(
      0,
    );
  });

  it('does not place breadcrumb elements inside a link', () => {
    const fixture = render();
    expect(
      fixture.nativeElement.querySelector('a ngx-govuk-breadcrumb'),
    ).toBeNull();
  });

  it('has no axe violations', async () => {
    await expectNoAxeViolations(render().nativeElement);
  });
});

describe('GovUKBreadcrumbsComponent accessibility', () => {
  it('has no axe violations for links and a current page', async () => {
    @Component({
      changeDetection: ChangeDetectionStrategy.Eager,
      template: `
        <ngx-govuk-breadcrumbs>
          <ngx-govuk-breadcrumb link="/" label="Home" />
          <ngx-govuk-breadcrumb link="/section" label="Section" />
          <ngx-govuk-breadcrumb
            link="/section/page"
            label="Current Page"
            [current]="true"
          />
        </ngx-govuk-breadcrumbs>
      `,
      imports: [GovUKBreadcrumbsComponent, GovUKBreadcrumbDirective],
    })
    class AccessibleHostComponent {}

    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(AccessibleHostComponent);
    fixture.detectChanges();

    await expectNoAxeViolations(fixture.nativeElement);
  });
});
