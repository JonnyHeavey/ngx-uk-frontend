import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appRoutes } from '../app.routes';
import {
  APPLICATION_TASKS,
  changeAnswersPath,
} from '../application/application-tasks';
import { ApplicationStore } from '../application/application.store';

/** The back link of the question page at `url`. */
async function backLinkOf(url: string): Promise<string | null | undefined> {
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl(url);
  return (harness.routeNativeElement as HTMLElement)
    .querySelector('.govuk-back-link')
    ?.getAttribute('href');
}

describe('where a question page returns', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(appRoutes)] });
    TestBed.inject(ApplicationStore).startApplication();
  });

  describe.each(APPLICATION_TASKS.map((task) => [task.title, task] as const))(
    'the "%s" page',
    (_title, task) => {
      it('leads back to the task list when opened from it', async () => {
        expect(await backLinkOf(task.path)).toBe('/apply');
      });

      it('leads back to check answers when opened to change an answer', async () => {
        expect(await backLinkOf(changeAnswersPath(task))).toBe(
          '/apply/check-answers',
        );
      });
    },
  );
});
