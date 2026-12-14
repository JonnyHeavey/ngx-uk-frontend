import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AppComponent } from './app.component';
import { appRoutes } from './app.routes';
import { APPLICATION_TASKS } from './application/application-tasks';
import { ApplicationStore } from './application/application.store';
import { SAMPLE_ANSWERS } from './testing/sample-answers';

/** What the service navigation shows for each item: its text and `aria-current`. */
function navigation(): Record<string, string | null> {
  const links = Array.from(
    document.querySelectorAll<HTMLAnchorElement>(
      '.govuk-service-navigation__link',
    ),
  );
  return Object.fromEntries(
    links.map((link) => [
      link.textContent?.trim() ?? '',
      link.getAttribute('aria-current'),
    ]),
  );
}

describe('the service navigation of the page template', () => {
  let harness: RouterTestingHarness;
  let store: ApplicationStore;

  beforeEach(async () => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(appRoutes)] });
    harness = await RouterTestingHarness.create();
    store = TestBed.inject(ApplicationStore);
  });

  async function show(url: string): Promise<Record<string, string | null>> {
    const root = TestBed.createComponent(AppComponent);
    document.body.appendChild(root.nativeElement);
    try {
      await harness.navigateByUrl(url);
      root.detectChanges();
      await root.whenStable();
      return navigation();
    } finally {
      root.nativeElement.remove();
    }
  }

  it('marks Apply as the current page on the start page', async () => {
    expect(await show('/')).toEqual({
      Apply: 'page',
      'Your applications': null,
      Guidance: null,
    });
  });

  it('marks Apply as the current section on the task list', async () => {
    expect(await show('/apply')).toEqual({
      Apply: 'true',
      'Your applications': null,
      Guidance: null,
    });
  });

  it('marks Apply as the current section on a question page', async () => {
    store.startApplication();
    expect(await show('/apply/bees')).toEqual({
      Apply: 'true',
      'Your applications': null,
      Guidance: null,
    });
  });

  it('marks Apply as the current section on the confirmation page', async () => {
    store.startApplication();
    for (const { id } of APPLICATION_TASKS) {
      store.saveAnswers(id, SAMPLE_ANSWERS[id]);
    }
    store.submitApplication();
    expect(await show('/apply/confirmation')).toEqual({
      Apply: 'true',
      'Your applications': null,
      Guidance: null,
    });
  });

  it('marks Your applications as the current page on the list, whatever its page', async () => {
    store.signIn();
    expect(await show('/applications?page=2')).toEqual({
      Apply: null,
      'Your applications': 'page',
      Guidance: null,
    });
  });

  it('marks Your applications as the current section on one application', async () => {
    store.signIn();
    expect(await show('/applications/BKL-DEMO-2345')).toEqual({
      Apply: null,
      'Your applications': 'true',
      Guidance: null,
    });
  });

  it('marks Your applications as the current section on the withdraw page', async () => {
    store.signIn();
    expect(await show('/applications/BKL-DEMO-2345/withdraw')).toEqual({
      Apply: null,
      'Your applications': 'true',
      Guidance: null,
    });
  });

  it('marks Guidance as the current page on the guidance page', async () => {
    expect(await show('/guidance')).toEqual({
      Apply: null,
      'Your applications': null,
      Guidance: 'page',
    });
  });

  it('marks no item on a page outside the three', async () => {
    expect(await show('/cookies')).toEqual({
      Apply: null,
      'Your applications': null,
      Guidance: null,
    });
  });
});
