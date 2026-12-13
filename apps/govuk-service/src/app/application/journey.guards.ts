import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { START_PATH, TASK_LIST_PATH } from './application-tasks';
import { ApplicationStore } from './application.store';

/**
 * A guard that opens the page only while `isOpen` holds for the store, and
 * otherwise sends the user to `redirectTo`.
 */
export function redirectUnless(
  isOpen: (store: ApplicationStore) => boolean,
  redirectTo: string,
): CanActivateFn {
  return () =>
    isOpen(inject(ApplicationStore)) || inject(Router).parseUrl(redirectTo);
}

/**
 * Guards a question page: opened before the application has started, for
 * example from a bookmark in a new session, it sends the user to the task list.
 */
export const applicationStartedGuard = redirectUnless(
  (store) => store.isApplicationStarted(),
  TASK_LIST_PATH,
);

/**
 * Guards the check-answers page: opened while a task is not completed, it
 * sends the user to the task list to finish it.
 */
export const everyTaskCompletedGuard = redirectUnless(
  (store) => store.completedAnswers() !== null,
  TASK_LIST_PATH,
);

/**
 * Guards the confirmation page: opened with no application sent this
 * session, it sends the user to the start page.
 */
export const applicationSubmittedGuard = redirectUnless(
  (store) => store.lastSubmittedApplication() !== null,
  START_PATH,
);
