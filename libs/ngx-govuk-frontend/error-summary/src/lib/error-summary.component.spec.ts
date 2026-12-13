import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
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
