import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { appRoutes } from '../../app.routes';
import { ApplicationStore } from '../../application/application.store';
import { QuestionPageHarness } from '../../testing/question-page-harness';
import { CookiesPageComponent } from './cookies-page.component';

const YES = 'analytics';
const NO = 'analytics-2';

describe('CookiesPageComponent', () => {
  let store: ApplicationStore;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(appRoutes)] });
    store = TestBed.inject(ApplicationStore);
  });

  function open(): Promise<QuestionPageHarness> {
    return QuestionPageHarness.open('/cookies', CookiesPageComponent);
  }

  function checked(harness: QuestionPageHarness): string[] {
    return [YES, NO].filter(
      (id) => harness.element<HTMLInputElement>(id).checked,
    );
  }

  function successBanner(harness: QuestionPageHarness): Element | null {
    return harness.page.querySelector('.govuk-notification-banner');
  }

  it('has the title Cookies', async () => {
    await open();

    expect(TestBed.inject(Title).getTitle()).toBe(
      'Cookies – Apply for a beekeeping licence',
    );
  });

  it('lists what the service saves in the browser in a table', async () => {
    const harness = await open();

    const rows = [
      ...harness.page.querySelectorAll('.govuk-table tbody tr'),
    ].map((row) => [...row.children].map((cell) => cell.textContent?.trim()));

    expect(rows).toEqual([
      [
        'beekeeping-licence-service',
        'Saves your answers, the applications you have sent and your cookie settings',
        'When you close your browser',
      ],
    ]);
  });

  describe('shows the answer to analytics cookies', () => {
    it('as No before the user answers', async () => {
      const harness = await open();

      expect(checked(harness)).toEqual([NO]);
    });

    it.each([
      ['accepted', YES],
      ['rejected', NO],
    ] as const)('as saved when the user %s them', async (choice, id) => {
      store.setCookieChoice(choice);

      const harness = await open();

      expect(checked(harness)).toEqual([id]);
    });

    it('as the cookie banner answers it while the page is open', async () => {
      const harness = await open();

      store.setCookieChoice('accepted');
      await harness.settle();

      expect(checked(harness)).toEqual([YES]);
    });
  });

  it('shows no success banner before the user saves', async () => {
    const harness = await open();

    expect(successBanner(harness)).toBeNull();
  });

  describe.each([
    ['Yes', YES, 'accepted'],
    ['No', NO, 'rejected'],
  ] as const)('saved with %s', (_label, id, choice) => {
    it(`records that the user ${choice} analytics cookies`, async () => {
      store.setCookieChoice(choice === 'accepted' ? 'rejected' : 'accepted');
      const harness = await open();
      harness.click(id);

      await harness.submit();

      expect(store.cookieChoice()).toBe(choice);
    });

    it('shows a success banner', async () => {
      const harness = await open();
      harness.click(id);

      await harness.submit();

      expect(successBanner(harness)?.textContent).toContain('Success');
      expect(successBanner(harness)?.textContent).toContain(
        "You've set your cookie preferences.",
      );
    });
  });
});
