import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appRoutes } from '../app.routes';
import { ApplicationStore } from './application.store';
import { redirectUnless } from './journey.guards';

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
