import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appRoutes } from '../app.routes';
import { SAMPLE_ANSWERS } from '../testing/sample-answers';
import { APPLICATION_TASKS } from './application-tasks';
import { ApplicationStore } from './application.store';
import { redirectUnless } from './journey.guards';

function completeEveryTask(): void {
  const store = TestBed.inject(ApplicationStore);
  for (const { id } of APPLICATION_TASKS) {
    store.saveAnswers(id, SAMPLE_ANSWERS[id]);
  }
}

describe('journey guards', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(appRoutes)] });
  });

  describe('a question page', () => {
    it('sends the user to the task list before the application has started', async () => {
      const harness = await RouterTestingHarness.create();

      await harness.navigateByUrl('/apply/about-you');

      expect(TestBed.inject(Router).url).toBe('/apply');
    });

    it('opens once the application has started', async () => {
      TestBed.inject(ApplicationStore).startApplication();
      const harness = await RouterTestingHarness.create();

      await harness.navigateByUrl('/apply/about-you');

      expect(TestBed.inject(Router).url).toBe('/apply/about-you');
    });

    it('opens after a reload when the application started earlier in the session', async () => {
      TestBed.inject(ApplicationStore).startApplication();
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({ providers: [provideRouter(appRoutes)] });
      const harness = await RouterTestingHarness.create();

      await harness.navigateByUrl('/apply/about-you');

      expect(TestBed.inject(Router).url).toBe('/apply/about-you');
    });
  });

  describe('the check-answers page', () => {
    it('sends the user to the task list while a task is not completed', async () => {
      const store = TestBed.inject(ApplicationStore);
      for (const task of ['about-you', 'apiary', 'bees'] as const) {
        store.saveAnswers(task, SAMPLE_ANSWERS[task]);
      }
      const harness = await RouterTestingHarness.create();

      await harness.navigateByUrl('/apply/check-answers');

      expect(TestBed.inject(Router).url).toBe('/apply');
    });

    it('opens once every task is completed', async () => {
      completeEveryTask();
      const harness = await RouterTestingHarness.create();

      await harness.navigateByUrl('/apply/check-answers');

      expect(TestBed.inject(Router).url).toBe('/apply/check-answers');
    });
  });

  describe('the confirmation page', () => {
    it('sends the user to the start page when no application has been sent', async () => {
      completeEveryTask();
      const harness = await RouterTestingHarness.create();

      await harness.navigateByUrl('/apply/confirmation');

      expect(TestBed.inject(Router).url).toBe('/');
    });

    it('opens once an application has been sent', async () => {
      completeEveryTask();
      TestBed.inject(ApplicationStore).submitApplication();
      const harness = await RouterTestingHarness.create();

      await harness.navigateByUrl('/apply/confirmation');

      expect(TestBed.inject(Router).url).toBe('/apply/confirmation');
    });
  });

  describe.each([
    '/applications',
    '/applications/BKL-DEMO-2345',
    '/applications/BKL-DEMO-8923/withdraw',
  ])('the page %s', (url) => {
    it('sends the user to the sign-in page before they have signed in', async () => {
      const harness = await RouterTestingHarness.create();

      await harness.navigateByUrl(url);

      expect(TestBed.inject(Router).url).toBe('/sign-in');
    });

    it('opens once the user has signed in', async () => {
      TestBed.inject(ApplicationStore).signIn();
      const harness = await RouterTestingHarness.create();

      await harness.navigateByUrl(url);

      expect(TestBed.inject(Router).url).toBe(url);
    });
  });

  describe('the page that withdraws an application', () => {
    beforeEach(() => TestBed.inject(ApplicationStore).signIn());

    it.each([
      ['submitted', 'BKL-DEMO-8923'],
      ['in review', 'BKL-DEMO-6789'],
    ])('opens for an application that is %s', async (_status, reference) => {
      const harness = await RouterTestingHarness.create();

      await harness.navigateByUrl(`/applications/${reference}/withdraw`);

      expect(TestBed.inject(Router).url).toBe(
        `/applications/${reference}/withdraw`,
      );
    });

    it.each([
      ['approved', 'BKL-DEMO-2345'],
      ['refused', 'BKL-DEMO-3456'],
      ['unknown', 'BKL-NONE-NONE'],
    ])(
      'sends the user to the application page for an application that is %s',
      async (_status, reference) => {
        const harness = await RouterTestingHarness.create();

        await harness.navigateByUrl(`/applications/${reference}/withdraw`);

        expect(TestBed.inject(Router).url).toBe(`/applications/${reference}`);
      },
    );

    it('sends the user to the application page once it is withdrawn', async () => {
      TestBed.inject(ApplicationStore).withdrawApplication('BKL-DEMO-8923');
      const harness = await RouterTestingHarness.create();

      await harness.navigateByUrl('/applications/BKL-DEMO-8923/withdraw');

      expect(TestBed.inject(Router).url).toBe('/applications/BKL-DEMO-8923');
    });
  });

  describe('redirectUnless', () => {
    function runGuard(isOpen: boolean) {
      const guard = redirectUnless(() => isOpen, '/apply');
      return TestBed.runInInjectionContext(() =>
        guard(
          {} as Parameters<typeof guard>[0],
          {} as Parameters<typeof guard>[1],
        ),
      );
    }

    it('opens the page while the condition holds', () => {
      expect(runGuard(true)).toBe(true);
    });

    it('redirects while the condition does not hold', () => {
      expect(runGuard(false)).toEqual(
        TestBed.inject(Router).parseUrl('/apply'),
      );
    });
  });
});
