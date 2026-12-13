import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appRoutes } from '../../app.routes';
import { ApplicationStore } from '../../application/application.store';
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

  function aboutYouRow(page: HTMLElement): HTMLElement {
    const row = [
      ...page.querySelectorAll<HTMLElement>('.govuk-task-list__item'),
    ].find((item) => item.textContent?.includes('About you'));
    if (!row) {
      throw new Error('No "About you" task');
    }
    return row;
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
    expect(page.textContent).toContain('You have completed 0 of 1 section.');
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
    expect(page.textContent).toContain('You have completed 1 of 1 section.');
  });

  it('links each task to its question page', async () => {
    const page = await open();

    const link = aboutYouRow(page).querySelector('a');
    expect(link?.getAttribute('href')).toBe('/apply/about-you');
  });
});
