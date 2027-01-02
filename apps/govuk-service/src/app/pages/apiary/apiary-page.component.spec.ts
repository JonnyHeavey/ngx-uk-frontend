import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { appRoutes } from '../../app.routes';
import { ApplicationStore } from '../../application/application.store';
import { QuestionPageHarness } from '../../testing/question-page-harness';
import { SAMPLE_ANSWERS } from '../../testing/sample-answers';
import { ApiaryPageComponent } from './apiary-page.component';

describe('ApiaryPageComponent', () => {
  let store: ApplicationStore;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(appRoutes)] });
    store = TestBed.inject(ApplicationStore);
    store.startApplication();
  });

  function open(): Promise<QuestionPageHarness> {
    return QuestionPageHarness.open('/apply/apiary', ApiaryPageComponent);
  }

  function fillValidAnswers(page: QuestionPageHarness): void {
    page.fill('apiary-street', ' 1 Orchard Lane ');
    page.fill('apiary-town', 'Hiveton');
    page.fill('apiary-postcode', ' ab1 2cd ');
    page.select('apiary-region', 'south-west');
    page.click('apiary-type-2');
    page.fill('hive-count', ' 12 ');
  }

  function hiveCountError(page: QuestionPageHarness): string | undefined {
    return page
      .element('hive-count-error')
      .textContent?.replace('Error:', '')
      .trim();
  }

  describe('submitted with no answers', () => {
    it('lists one error per field, each linked to its field', async () => {
      const page = await open();

      await page.submit();

      expect(page.summaryLinks()).toEqual([
        {
          text: 'Enter the building and street of the apiary',
          href: '/apply/apiary#apiary-street',
        },
        {
          text: 'Enter the town or city of the apiary',
          href: '/apply/apiary#apiary-town',
        },
        {
          text: 'Enter the postcode of the apiary',
          href: '/apply/apiary#apiary-postcode',
        },
        {
          text: 'Select the region the apiary is in',
          href: '/apply/apiary#apiary-region',
        },
        {
          text: 'Select the type of apiary',
          href: '/apply/apiary#apiary-type',
        },
        {
          text: 'Enter the number of hives',
          href: '/apply/apiary#hive-count',
        },
      ]);
    });

    it('shows each field its own message', async () => {
      const page = await open();

      await page.submit();

      expect(page.fieldErrors()).toEqual(
        page.summaryLinks().map((link) => link.text),
      );
    });

    it('starts the page title with "Error: " and saves nothing', async () => {
      const page = await open();

      await page.submit();

      expect(TestBed.inject(Title).getTitle()).toBe(
        'Error: Your apiary – Apply for a beekeeping licence',
      );
      expect(store.taskStatus('apiary')).toBe('not-started');
    });
  });

  it('asks for a real postcode', async () => {
    const page = await open();
    page.fill('apiary-postcode', 'AB1');

    await page.submit();

    expect(page.summaryLinks()).toContainEqual({
      text: 'Enter a real postcode',
      href: '/apply/apiary#apiary-postcode',
    });
  });

  it.each([
    ['a decimal', '2.5', 'Number of hives must be a whole number'],
    ['no hives', '0', 'Number of hives must be between 1 and 500'],
    ['more than 500 hives', '501', 'Number of hives must be between 1 and 500'],
  ])(
    'with %s says what is wrong with the number of hives',
    async (_case, count, message) => {
      const page = await open();
      page.fill('hive-count', count);

      await page.submit();

      expect(hiveCountError(page)).toBe(message);
    },
  );

  it('shows "hives" after the number of hives', async () => {
    const page = await open();

    expect(
      page
        .element('hive-count')
        .parentElement?.querySelector('.govuk-input__suffix')?.textContent,
    ).toBe('hives');
  });

  describe('submitted with valid answers', () => {
    async function submitValidAnswers(): Promise<void> {
      const page = await open();
      fillValidAnswers(page);
      await page.submit();
    }

    it('saves the answers without spaces around them', async () => {
      await submitValidAnswers();

      expect(store.answers('apiary')).toEqual({
        street: '1 Orchard Lane',
        town: 'Hiveton',
        postcode: 'AB1 2CD',
        region: 'south-west',
        apiaryType: 'out',
        hiveCount: 12,
      });
    });

    it('returns to the task list', async () => {
      await submitValidAnswers();

      expect(TestBed.inject(Router).url).toBe('/apply');
    });
  });

  it('fills in the answers saved earlier', async () => {
    store.saveAnswers('apiary', SAMPLE_ANSWERS.apiary);

    const page = await open();

    const value = (id: string) =>
      page.element<HTMLInputElement | HTMLSelectElement>(id).value;
    expect(
      [
        'apiary-street',
        'apiary-town',
        'apiary-postcode',
        'apiary-region',
        'hive-count',
      ].map(value),
    ).toEqual(['1 Orchard Lane', 'Hiveton', 'AB1 2CD', 'south-west', '12']);
    expect(page.element<HTMLInputElement>('apiary-type-2').checked).toBe(true);
  });
});
