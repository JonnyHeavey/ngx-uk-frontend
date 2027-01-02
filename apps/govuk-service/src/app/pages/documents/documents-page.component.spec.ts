import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { appRoutes } from '../../app.routes';
import { ApplicationStore } from '../../application/application.store';
import { QuestionPageHarness } from '../../testing/question-page-harness';
import { DocumentsPageComponent } from './documents-page.component';

const TEN_MEGABYTES = 10 * 1024 * 1024;

function fileOf(name: string, bytes: number): File {
  return new File([new Uint8Array(bytes)], name);
}

describe('DocumentsPageComponent', () => {
  let store: ApplicationStore;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(appRoutes)] });
    store = TestBed.inject(ApplicationStore);
    store.startApplication();
  });

  function open(): Promise<QuestionPageHarness> {
    return QuestionPageHarness.open('/apply/documents', DocumentsPageComponent);
  }

  async function submitFile(file: File): Promise<QuestionPageHarness> {
    const page = await open();
    page.chooseFiles('site-plan', [file]);
    await page.submit();
    return page;
  }

  it('asks for a site plan when none is chosen, linked to the file input', async () => {
    const page = await open();

    await page.submit();

    expect(page.summaryLinks()).toEqual([
      { text: 'Select a site plan', href: '/apply/documents#site-plan' },
    ]);
    expect(page.fieldErrors()).toEqual(['Select a site plan']);
    expect(store.taskStatus('documents')).toBe('not-started');
  });

  it.each([
    [
      'a file of another type',
      fileOf('plan.docx', 10),
      'The selected file must be a PDF, JPG or PNG',
    ],
    ['an empty file', fileOf('plan.pdf', 0), 'The selected file is empty'],
    [
      'a file over 10MB',
      fileOf('plan.pdf', TEN_MEGABYTES + 1),
      'The selected file must be smaller than 10MB',
    ],
  ])('rejects %s', async (_case, file, message) => {
    const page = await submitFile(file);

    expect(page.summaryLinks()).toEqual([
      { text: message, href: '/apply/documents#site-plan' },
    ]);
  });

  it.each([
    ['a PDF of exactly 10MB', 'site-plan.pdf', TEN_MEGABYTES],
    ['a JPG', 'site-plan.jpg', 10],
    ['a JPEG in capitals', 'SITE-PLAN.JPEG', 10],
    ['a PNG', 'site-plan.png', 10],
  ])(
    'saves the name of %s and returns to the task list',
    async (_case, name, bytes) => {
      await submitFile(fileOf(name, bytes));

      expect(store.answers('documents')).toEqual({ sitePlanFileName: name });
      expect(TestBed.inject(Router).url).toBe('/apply');
    },
  );

  describe('after a site plan is uploaded', () => {
    beforeEach(() => {
      store.saveAnswers('documents', { sitePlanFileName: 'site-plan.pdf' });
    });

    it('shows the name of the file', async () => {
      const page = await open();

      expect(page.page.textContent).toContain(
        'You have uploaded site-plan.pdf.',
      );
    });

    it('keeps the file when the user saves without choosing another', async () => {
      await (await open()).submit();

      expect(store.answers('documents')).toEqual({
        sitePlanFileName: 'site-plan.pdf',
      });
      expect(TestBed.inject(Router).url).toBe('/apply');
    });

    it('replaces the file with a new one', async () => {
      await submitFile(fileOf('new-plan.png', 10));

      expect(store.answers('documents')).toEqual({
        sitePlanFileName: 'new-plan.png',
      });
    });

    it('still checks a new file', async () => {
      const page = await submitFile(fileOf('plan.docx', 10));

      expect(page.fieldErrors()).toEqual([
        'The selected file must be a PDF, JPG or PNG',
      ]);
    });
  });
});
