import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { appRoutes } from '../../app.routes';
import { APPLICATION_REFERENCE } from '../../application/application-reference';
import { TaskId } from '../../application/application-tasks';
import { ApplicationStore } from '../../application/application.store';
import { SAMPLE_APPLICATIONS } from '../../application/sample-applications';
import { QuestionPageHarness } from '../../testing/question-page-harness';
import { SAMPLE_ANSWERS } from '../../testing/sample-answers';
import { CheckAnswersPageComponent } from './check-answers-page.component';

const EVERY_TASK: TaskId[] = ['about-you', 'apiary', 'bees', 'documents'];

describe('CheckAnswersPageComponent', () => {
  let store: ApplicationStore;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(appRoutes),
        { provide: APPLICATION_REFERENCE, useValue: () => 'BKL-TEST-0001' },
      ],
    });
    store = TestBed.inject(ApplicationStore);
    for (const task of EVERY_TASK) {
      store.saveAnswers(task, SAMPLE_ANSWERS[task]);
    }
  });

  function open(): Promise<QuestionPageHarness> {
    return QuestionPageHarness.open(
      '/apply/check-answers',
      CheckAnswersPageComponent,
    );
  }

  function card(page: HTMLElement, title: string): HTMLElement {
    const found = [
      ...page.querySelectorAll<HTMLElement>('.govuk-summary-card'),
    ].find(
      (candidate) =>
        candidate
          .querySelector('.govuk-summary-card__title')
          ?.textContent?.trim() === title,
    );
    if (!found) {
      throw new Error(`No "${title}" card`);
    }
    return found;
  }

  function rows(cardElement: HTMLElement) {
    return [
      ...cardElement.querySelectorAll<HTMLElement>('.govuk-summary-list__row'),
    ].map((row) => {
      const link = row.querySelector<HTMLAnchorElement>(
        '.govuk-summary-list__actions a',
      );
      return {
        key: row.querySelector('dt')?.textContent?.trim(),
        value: row
          .querySelector('.govuk-summary-list__value')
          ?.innerHTML.replace(/<!--.*?-->/g, '')
          .replace(/\s+/g, ' ')
          .trim(),
        change: link?.textContent?.replace(/\s+/g, ' ').trim(),
        href: link?.getAttribute('href'),
      };
    });
  }

  it('shows one card per task, in task list order', async () => {
    const { page } = await open();

    expect(
      [...page.querySelectorAll('.govuk-summary-card__title')].map((title) =>
        title.textContent?.trim(),
      ),
    ).toEqual(['About you', 'Your apiary', 'Your bees', 'Site plan']);
  });

  it('shows each answer with a link that changes it on its question page', async () => {
    const { page } = await open();

    expect(rows(card(page, 'About you'))).toEqual([
      {
        key: 'Full name',
        value: 'Ada Lovelace',
        change: 'Change full name',
        href: '/apply/about-you/change',
      },
      {
        key: 'Email address',
        value: 'ada@example.com',
        change: 'Change email address',
        href: '/apply/about-you/change',
      },
      {
        key: 'Date of birth',
        value: '10 December 1985',
        change: 'Change date of birth',
        href: '/apply/about-you/change',
      },
    ]);
  });

  it('puts each line of a long answer on its own line', async () => {
    const { page } = await open();

    expect(rows(card(page, 'Your apiary'))[0].value).toBe(
      '1 Orchard Lane <br> Hiveton <br> AB1 2CD',
    );
  });

  it.each([
    ['Your apiary', '/apply/apiary/change'],
    ['Your bees', '/apply/bees/change'],
    ['Site plan', '/apply/documents/change'],
  ])('links the answers of "%s" to %s', async (title, href) => {
    const { page } = await open();

    const hrefs = rows(card(page, title)).map((row) => row.href);
    expect(hrefs.length).toBeGreaterThan(0);
    expect(new Set(hrefs)).toEqual(new Set([href]));
  });

  describe('sent without the declaration', () => {
    it('shows the error in a summary linked to the checkbox, and beside it', async () => {
      const harness = await open();

      await harness.submit();

      expect(harness.summaryLinks()).toEqual([
        {
          text: 'Confirm that the information you have given is correct',
          href: '/apply/check-answers#declaration',
        },
      ]);
      expect(harness.fieldErrors()).toEqual([
        'Confirm that the information you have given is correct',
      ]);
      expect(TestBed.inject(Title).getTitle()).toBe(
        'Error: Check your answers – Apply for a beekeeping licence',
      );
    });

    it('stays on the page and sends nothing', async () => {
      const harness = await open();

      await harness.submit();

      expect(TestBed.inject(Router).url).toBe('/apply/check-answers');
      expect(store.submittedApplications()).toEqual(SAMPLE_APPLICATIONS);
      expect(store.isApplicationStarted()).toBe(true);
    });
  });

  describe('sent with the declaration', () => {
    it('sends the application and opens the confirmation page', async () => {
      const harness = await open();
      harness.click('declaration');

      await harness.submit();

      expect(TestBed.inject(Router).url).toBe('/apply/confirmation');
      expect(store.lastSubmittedApplication()).toEqual(
        expect.objectContaining({
          reference: 'BKL-TEST-0001',
          answers: SAMPLE_ANSWERS,
        }),
      );
    });
  });
});
