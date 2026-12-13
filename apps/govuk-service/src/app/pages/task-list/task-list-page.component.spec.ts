import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appRoutes } from '../../app.routes';
import { TaskId } from '../../application/application-tasks';
import { ApplicationStore } from '../../application/application.store';
import { SAMPLE_ANSWERS } from '../../testing/sample-answers';
import { TaskListPageComponent } from './task-list-page.component';

describe('TaskListPageComponent', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(appRoutes)] });
  });

  async function open(): Promise<HTMLElement> {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/apply', TaskListPageComponent);
    return harness.routeNativeElement as HTMLElement;
  }

  function taskRow(page: HTMLElement, title: string): HTMLElement {
    const row = [
      ...page.querySelectorAll<HTMLElement>('.govuk-task-list__item'),
    ].find((item) => item.textContent?.includes(title));
    if (!row) {
      throw new Error(`No "${title}" task`);
    }
    return row;
  }

  function aboutYouRow(page: HTMLElement): HTMLElement {
    return taskRow(page, 'About you');
  }

  function complete(...tasks: TaskId[]): void {
    const store = TestBed.inject(ApplicationStore);
    for (const task of tasks) {
      store.saveAnswers(task, SAMPLE_ANSWERS[task]);
    }
  }

  it('starts an application when it opens', async () => {
    await open();

    expect(TestBed.inject(ApplicationStore).isApplicationStarted()).toBe(true);
  });

  it('shows a task with no answers as not yet started, in a blue tag', async () => {
    const page = await open();

    const tag = aboutYouRow(page).querySelector('.govuk-tag');
    expect(tag?.textContent?.trim()).toBe('Not yet started');
    expect(tag?.classList).toContain('govuk-tag--blue');
    expect(page.textContent).toContain('You have completed 0 of 4 sections.');
  });

  it('shows a task with saved answers as completed, without a tag', async () => {
    TestBed.inject(ApplicationStore).saveAnswers('about-you', {
      fullName: 'Ada Lovelace',
      email: 'ada@example.com',
      dateOfBirth: { day: '10', month: '12', year: '1985' },
    });

    const page = await open();

    const status = aboutYouRow(page).querySelector('.govuk-task-list__status');
    expect(status?.textContent?.trim()).toBe('Completed');
    expect(status?.querySelector('.govuk-tag')).toBeNull();
    expect(page.textContent).toContain('You have completed 1 of 4 sections.');
  });

  it.each([
    ['About you', '/apply/about-you'],
    ['Your apiary', '/apply/apiary'],
    ['Your bees', '/apply/bees'],
    ['Site plan', '/apply/documents'],
  ])('links the "%s" task to its question page', async (title, path) => {
    const page = await open();

    const link = taskRow(page, title).querySelector('a');
    expect(link?.getAttribute('href')).toBe(path);
  });

  describe('Check your answers', () => {
    it('cannot start, and has no link, while one task is not completed', async () => {
      complete('about-you', 'apiary', 'bees');

      const page = await open();

      const row = taskRow(page, 'Check your answers');
      expect(row.querySelector('a')).toBeNull();
      expect(
        row.querySelector('.govuk-task-list__status')?.textContent?.trim(),
      ).toBe('Cannot start yet');
    });

    it('links to the check-answers page once every task is completed', async () => {
      complete('about-you', 'apiary', 'bees', 'documents');

      const page = await open();

      const row = taskRow(page, 'Check your answers');
      expect(row.querySelector('a')?.getAttribute('href')).toBe(
        '/apply/check-answers',
      );
      expect(row.querySelector('.govuk-tag')?.textContent?.trim()).toBe(
        'Not yet started',
      );
      expect(page.textContent).toContain('You have completed 4 of 4 sections.');
    });
  });
});
