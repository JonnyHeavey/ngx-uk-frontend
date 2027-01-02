import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { appRoutes } from '../../app.routes';
import {
  ApplicationStore,
  STATE_STORAGE_KEY,
} from '../../application/application.store';
import { QuestionPageHarness } from '../../testing/question-page-harness';
import { SignInPageComponent } from './sign-in-page.component';

describe('SignInPageComponent', () => {
  let store: ApplicationStore;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(appRoutes)] });
    store = TestBed.inject(ApplicationStore);
  });

  function open(): Promise<QuestionPageHarness> {
    return QuestionPageHarness.open('/sign-in', SignInPageComponent);
  }

  describe('submitted with no answers', () => {
    it('lists both errors in the summary, each linking to its field', async () => {
      const harness = await open();

      await harness.submit();

      expect(harness.summaryLinks()).toEqual([
        { text: 'Enter your email address', href: '/sign-in#email' },
        { text: 'Enter your password', href: '/sign-in#password' },
      ]);
      expect(harness.fieldErrors()).toEqual([
        'Enter your email address',
        'Enter your password',
      ]);
      expect(TestBed.inject(Title).getTitle()).toBe(
        'Error: Sign in – Apply for a beekeeping licence',
      );
    });

    it('stays on the page, signed out', async () => {
      const harness = await open();

      await harness.submit();

      expect(TestBed.inject(Router).url).toBe('/sign-in');
      expect(store.isSignedIn()).toBe(false);
    });
  });

  it('treats an answer of only spaces as missing', async () => {
    const harness = await open();
    harness.fill('email', '   ');
    harness.fill('password', '   ');

    await harness.submit();

    expect(harness.fieldErrors()).toEqual([
      'Enter your email address',
      'Enter your password',
    ]);
  });

  it('asks for an email address in the correct format', async () => {
    const harness = await open();
    harness.fill('email', 'not an email');
    harness.fill('password', 'any password');

    await harness.submit();

    expect(harness.fieldErrors()).toEqual([
      'Enter an email address in the correct format, like name@example.com',
    ]);
  });

  describe('submitted with an email address and a password', () => {
    async function signIn(): Promise<void> {
      const harness = await open();
      harness.fill('email', 'someone@example.com');
      harness.fill('password', 'not-a-real-password');
      await harness.submit();
    }

    it('signs the user in and opens the list of applications', async () => {
      await signIn();

      expect(store.isSignedIn()).toBe(true);
      expect(TestBed.inject(Router).url).toBe('/applications');
    });

    it('keeps neither the email address nor the password', async () => {
      await signIn();

      const saved = sessionStorage.getItem(STATE_STORAGE_KEY) ?? '';
      expect(saved).not.toContain('not-a-real-password');
      expect(saved).not.toContain('someone@example.com');
    });
  });
});
