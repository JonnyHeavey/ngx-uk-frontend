import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { appRoutes } from '../../app.routes';
import { ApplicationStore } from '../../application/application.store';
import { QuestionPageHarness } from '../../testing/question-page-harness';
import { SAMPLE_ANSWERS } from '../../testing/sample-answers';
import { BeesPageComponent } from './bees-page.component';

const NO_INSPECTION_ID = 'has-been-inspected-2';
const INSPECTED_ID = 'has-been-inspected';

describe('BeesPageComponent', () => {
  let store: ApplicationStore;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(appRoutes)] });
    store = TestBed.inject(ApplicationStore);
    store.startApplication();
  });

  function open(): Promise<QuestionPageHarness> {
    return QuestionPageHarness.open('/apply/bees', BeesPageComponent);
  }

  function answerAllButInspection(page: QuestionPageHarness): void {
    page.click('species-honey-bee');
    page.click('species-mason-bee');
    page.click('experience-2');
  }

  describe('submitted with no answers', () => {
    it('lists one error per question, each linked to its first input', async () => {
      const page = await open();

      await page.submit();

      expect(page.summaryLinks()).toEqual([
        {
          text: 'Select which bees you keep',
          href: '/apply/bees#species-honey-bee',
        },
        {
          text: 'Select how long you have kept bees',
          href: '/apply/bees#experience',
        },
        {
          text: 'Select yes if a bee inspector has visited your apiary',
          href: '/apply/bees#has-been-inspected',
        },
      ]);
    });

    it('shows each question its own message', async () => {
      const page = await open();

      await page.submit();

      expect(page.fieldErrors()).toEqual(
        page.summaryLinks().map((link) => link.text),
      );
      expect(store.taskStatus('bees')).toBe('not-started');
    });
  });

  describe('what the inspector found', () => {
    it('is needed when an inspector has visited', async () => {
      const page = await open();
      answerAllButInspection(page);
      page.click(INSPECTED_ID);

      await page.submit();

      expect(page.summaryLinks()).toEqual([
        {
          text: 'Enter what the bee inspector found',
          href: '/apply/bees#inspection-details',
        },
      ]);
    });

    it('is not needed after the answer changes from yes to no', async () => {
      const page = await open();
      answerAllButInspection(page);
      page.click(INSPECTED_ID);
      await page.submit();
      page.click(NO_INSPECTION_ID);

      await page.submit();

      expect(store.taskStatus('bees')).toBe('completed');
    });

    it('must be 500 characters or less', async () => {
      const page = await open();
      answerAllButInspection(page);
      page.click(INSPECTED_ID);
      page.fill('inspection-details', 'a'.repeat(501));

      await page.submit();

      expect(page.summaryLinks()).toEqual([
        {
          text: 'What the bee inspector found must be 500 characters or less',
          href: '/apply/bees#inspection-details',
        },
      ]);
    });

    it('accepts exactly 500 characters', async () => {
      const page = await open();
      answerAllButInspection(page);
      page.click(INSPECTED_ID);
      page.fill('inspection-details', 'a'.repeat(500));

      await page.submit();

      expect(store.taskStatus('bees')).toBe('completed');
    });

    it('counts the characters left', async () => {
      const page = await open();

      page.fill('inspection-details', 'No disease');
      await page.settle();

      expect(page.element('inspection-details-info').textContent?.trim()).toBe(
        'You have 490 characters remaining',
      );
    });
  });

  describe('submitted with valid answers', () => {
    it('saves the bees ticked and what the inspector found', async () => {
      const page = await open();
      answerAllButInspection(page);
      page.click(INSPECTED_ID);
      page.fill('inspection-details', '  Visited in May. No disease found. ');

      await page.submit();

      expect(store.answers('bees')).toEqual({
        species: ['honey-bee', 'mason-bee'],
        experience: '1-to-5-years',
        hasBeenInspected: true,
        inspectionDetails: 'Visited in May. No disease found.',
      });
      expect(TestBed.inject(Router).url).toBe('/apply');
    });

    it('drops the details when no inspector has visited', async () => {
      const page = await open();
      answerAllButInspection(page);
      page.click(NO_INSPECTION_ID);
      page.fill('inspection-details', 'Written before answering no');

      await page.submit();

      expect(store.answers('bees')).toMatchObject({
        hasBeenInspected: false,
        inspectionDetails: '',
      });
    });
  });

  it('fills in the answers saved earlier', async () => {
    store.saveAnswers('bees', SAMPLE_ANSWERS.bees);

    const page = await open();

    const isChecked = (id: string) =>
      page.element<HTMLInputElement>(id).checked;
    expect(
      ['species-honey-bee', 'species-bumblebee', 'species-mason-bee'].map(
        isChecked,
      ),
    ).toEqual([true, false, true]);
    expect(isChecked('experience-2')).toBe(true);
    expect(isChecked(INSPECTED_ID)).toBe(true);
    expect(page.element<HTMLTextAreaElement>('inspection-details').value).toBe(
      'Visited in May 2025. No disease found.',
    );
  });
});
