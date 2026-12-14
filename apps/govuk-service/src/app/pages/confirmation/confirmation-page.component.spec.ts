import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appRoutes } from '../../app.routes';
import { APPLICATION_REFERENCE } from '../../application/application-reference';
import { TaskId } from '../../application/application-tasks';
import { ApplicationStore } from '../../application/application.store';
import { SAMPLE_ANSWERS } from '../../testing/sample-answers';
import { ConfirmationPageComponent } from './confirmation-page.component';

const EVERY_TASK: TaskId[] = ['about-you', 'apiary', 'bees', 'documents'];

describe('ConfirmationPageComponent', () => {
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(appRoutes),
        { provide: APPLICATION_REFERENCE, useValue: () => 'BKL-TEST-0001' },
      ],
    });
    const store = TestBed.inject(ApplicationStore);
    for (const task of EVERY_TASK) {
      store.saveAnswers(task, SAMPLE_ANSWERS[task]);
    }
    store.submitApplication();
    harness = await RouterTestingHarness.create();
  });

  async function open(): Promise<HTMLElement> {
    await harness.navigateByUrl(
      '/apply/confirmation',
      ConfirmationPageComponent,
    );
    return harness.routeNativeElement as HTMLElement;
  }

  it('shows the reference number in the panel', async () => {
    const page = await open();

    const panel = page.querySelector('.govuk-panel--confirmation');
    expect(panel?.querySelector('h1')?.textContent?.trim()).toBe(
      'Application submitted',
    );
    expect(
      panel?.querySelector('.govuk-panel__body strong')?.textContent?.trim(),
    ).toBe('BKL-TEST-0001');
  });

  it('names the email address the confirmation went to', async () => {
    const page = await open();

    expect(page.textContent?.replace(/\s+/g, ' ')).toContain(
      'We have sent a confirmation email to ada@example.com.',
    );
  });

  it('offers another application as a link to the task list', async () => {
    const page = await open();

    const link = page.querySelector('.govuk-button-group a[role="button"]');
    expect(link?.textContent?.trim()).toBe('Apply for another apiary');
    expect(link?.getAttribute('href')).toBe('/apply');
  });

  it('opens the task list when the link is followed', async () => {
    const page = await open();

    page
      .querySelector<HTMLAnchorElement>('.govuk-button-group a[role="button"]')
      ?.click();
    await harness.fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe('/apply');
  });

  it('links back to the start page', async () => {
    const page = await open();

    expect(
      page
        .querySelector('.govuk-button-group a.govuk-link')
        ?.getAttribute('href'),
    ).toBe('/');
  });
});
