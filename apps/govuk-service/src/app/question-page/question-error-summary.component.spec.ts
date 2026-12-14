import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { QuestionErrorSummaryComponent } from './question-error-summary.component';
import { ErrorReport } from './question-errors';

@Component({
  imports: [QuestionErrorSummaryComponent],
  template: `<ngx-govuk-frontend-question-error-summary [report]="report()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HostComponent {
  readonly report = signal<ErrorReport<string> | null>(null);
}

function reportOf(attempt: number): ErrorReport<string> {
  return {
    attempt,
    entries: [
      { text: 'Enter your full name', targetId: 'full-name' },
      { text: 'Enter your email address', targetId: 'email' },
    ],
    messages: {},
  };
}

describe('QuestionErrorSummaryComponent', () => {
  async function render() {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    return fixture;
  }

  it('shows nothing while there is no report', async () => {
    const fixture = await render();

    expect(
      fixture.nativeElement.querySelector('.govuk-error-summary'),
    ).toBeNull();
  });

  it('links each entry to its field', async () => {
    const fixture = await render();
    fixture.componentInstance.report.set(reportOf(1));
    await fixture.whenStable();

    const links = [
      ...fixture.nativeElement.querySelectorAll('.govuk-error-summary__list a'),
    ] as HTMLAnchorElement[];
    expect(links.map((link) => link.textContent?.trim())).toEqual([
      'Enter your full name',
      'Enter your email address',
    ]);
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/#full-name',
      '/#email',
    ]);
  });

  it('takes focus again for the report of a later submit', async () => {
    const fixture = await render();
    fixture.componentInstance.report.set(reportOf(1));
    await fixture.whenStable();
    (document.activeElement as HTMLElement).blur();

    fixture.componentInstance.report.set(reportOf(2));
    await fixture.whenStable();

    expect(document.activeElement).toBe(
      fixture.nativeElement.querySelector('.govuk-error-summary'),
    );
  });
});
