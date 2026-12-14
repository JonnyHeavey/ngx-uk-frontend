import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router, withInMemoryScrolling } from '@angular/router';
import { expectNoAxeViolations } from '../../../src/testing/axe';
import { createZonelessFixture } from '../../../src/testing/zoneless';
import { GovUKErrorSummaryItemDirective } from './error-summary-item.directive';
import { GovUKErrorSummaryComponent } from './error-summary.component';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <ngx-govuk-error-summary [title]="title">
      <ngx-govuk-error-summary-item
        [text]="'Error 1'"
        [targetId]="'error-1'"
      ></ngx-govuk-error-summary-item>
      <ngx-govuk-error-summary-item
        [text]="'Error 2'"
        [targetId]="'error-2'"
      ></ngx-govuk-error-summary-item>
    </ngx-govuk-error-summary>
  `,
  imports: [GovUKErrorSummaryComponent, GovUKErrorSummaryItemDirective],
})
class TestHostComponent {
  title = 'There is a problem';
}

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <ngx-govuk-error-summary>
      <ngx-govuk-error-summary-item text="Enter a name" targetId="name" />
      <ngx-govuk-error-summary-item text="Select a type" targetId="type-1" />
      <ngx-govuk-error-summary-item text="Missing" targetId="not-there" />
    </ngx-govuk-error-summary>
    <label id="name-label" for="name">Name</label>
    <input id="name" />
    <fieldset>
      <legend id="type-legend">What type is it?</legend>
      <input id="type-1" type="radio" name="type" />
    </fieldset>
  `,
  imports: [GovUKErrorSummaryComponent, GovUKErrorSummaryItemDirective],
})
class FieldsHostComponent {}

describe('GovUKErrorSummaryComponent links', () => {
  let fixture: ComponentFixture<FieldsHostComponent>;
  let scrolled: Element[];

  beforeEach(() => {
    scrolled = [];
    Element.prototype.scrollIntoView = function (this: Element) {
      scrolled.push(this);
    };
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [],
          withInMemoryScrolling({ anchorScrolling: 'enabled' }),
        ),
      ],
    });
    fixture = TestBed.createComponent(FieldsHostComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    delete (Element.prototype as Partial<Element>).scrollIntoView;
  });

  function click(text: string, init: MouseEventInit = {}): MouseEvent {
    const link = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('a'),
    ).find((a) => a.textContent?.trim() === text) as HTMLAnchorElement;
    const event = new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      button: 0,
      ...init,
    });
    link.dispatchEvent(event);
    return event;
  }

  const byId = (id: string) =>
    (fixture.nativeElement as HTMLElement).querySelector(`#${id}`);

  it('scrolls the label into view and focuses a field with a label', async () => {
    const event = click('Enter a name');
    await fixture.whenStable();

    expect(scrolled).toEqual([byId('name-label')]);
    expect(document.activeElement).toBe(byId('name'));
    expect(event.defaultPrevented).toBe(true);
  });

  it('scrolls the legend into view for a field in a fieldset', async () => {
    click('Select a type');
    await fixture.whenStable();

    expect(scrolled).toEqual([byId('type-legend')]);
    expect(document.activeElement).toBe(byId('type-1'));
  });

  it('does not let the router scroll to the field after the legend', async () => {
    const focus = jest.spyOn(HTMLElement.prototype, 'focus');
    click('Select a type');
    await fixture.whenStable();

    expect(scrolled).toEqual([byId('type-legend')]);
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
    focus.mockRestore();
  });

  it('puts the field in the address', async () => {
    click('Select a type');
    await fixture.whenStable();

    expect(TestBed.inject(Location).path(true)).toContain('#type-1');
  });

  it('keeps the default navigation for a target that does not exist', async () => {
    click('Missing');
    await fixture.whenStable();

    expect(scrolled).toEqual([]);
    expect(TestBed.inject(Location).path(true)).toContain('#not-there');
  });

  it('leaves a click with a modifier key to the browser', () => {
    const event = click('Enter a name', { ctrlKey: true });

    expect(event.defaultPrevented).toBe(false);
    expect(scrolled).toEqual([]);
  });
});

describe('GovUKErrorSummaryComponent', () => {
  let component: TestHostComponent;
  let fixture: ComponentFixture<TestHostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [],
      imports: [
        TestHostComponent,
        GovUKErrorSummaryComponent,
        GovUKErrorSummaryItemDirective,
      ],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TestHostComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render with the default title text', () => {
    const title = fixture.debugElement.query(
      By.css('.govuk-error-summary__title'),
    );
    expect(title.nativeElement.textContent.trim()).toBe('There is a problem');
  });

  it('should render with custom title text when provided', () => {
    component.title = 'Custom error title';
    fixture.detectChanges();
    const title = fixture.debugElement.query(
      By.css('.govuk-error-summary__title'),
    );
    expect(title.nativeElement.textContent.trim()).toBe('Custom error title');
  });

  it('should render error items with links', () => {
    const errorItems = fixture.debugElement.queryAll(
      By.css('.govuk-error-summary__list a'),
    );
    expect(errorItems.length).toBe(2);
    expect(errorItems[0].nativeElement.getAttribute('href')).toBe('/#error-1');
    expect(errorItems[0].nativeElement.textContent.trim()).toBe('Error 1');
    expect(errorItems[1].nativeElement.getAttribute('href')).toBe('/#error-2');
    expect(errorItems[1].nativeElement.textContent.trim()).toBe('Error 2');
  });

  it('moves keyboard focus to the element that carries tabindex -1', () => {
    const target = fixture.debugElement.query(By.css('[tabindex="-1"]'));
    expect(target).not.toBeNull();
    expect(target.nativeElement.classList).toContain('govuk-error-summary');
    expect(document.activeElement).toBe(target.nativeElement);
  });

  it('announces the summary with an alert role around the title and list', () => {
    const alert = fixture.debugElement.query(By.css('[role="alert"]'));
    expect(alert).not.toBeNull();
    expect(alert.nativeElement.querySelector('h2').classList).toContain(
      'govuk-error-summary__title',
    );
    expect(
      alert.nativeElement.querySelector('.govuk-error-summary__list'),
    ).not.toBeNull();
  });

  it('links each item to its field id', () => {
    const links = fixture.debugElement.queryAll(
      By.css('.govuk-error-summary__list a'),
    );
    expect(
      links.map(
        (l) => (l.nativeElement.getAttribute('href') ?? '').split('#')[1],
      ),
    ).toEqual(['error-1', 'error-2']);
  });

  it('has no axe violations', async () => {
    await expectNoAxeViolations(fixture.nativeElement);
  });

  it('keeps the link address in step with the query parameters of the route', async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', children: [] }])],
    });
    const router = TestBed.inject(Router);
    const routed = TestBed.createComponent(TestHostComponent);
    const hrefs = () =>
      Array.from(
        (routed.nativeElement as HTMLElement).querySelectorAll('a'),
      ).map((a) => a.getAttribute('href'));

    routed.detectChanges();
    await router.navigateByUrl('/?page=1');
    await routed.whenStable();
    routed.detectChanges();
    expect(hrefs()).toEqual(['/?page=1#error-1', '/?page=1#error-2']);

    await router.navigateByUrl('/?page=2');
    await routed.whenStable();
    routed.detectChanges();
    expect(hrefs()).toEqual(['/?page=2#error-1', '/?page=2#error-2']);
  });

  describe('without Zone.js', () => {
    it('moves focus to the summary once it is rendered', async () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({ providers: [provideRouter([])] });
      const zoneless = await createZonelessFixture(TestHostComponent);
      const target = zoneless.nativeElement.querySelector('[tabindex="-1"]');
      expect(document.activeElement).toBe(target);
    });
  });
});
