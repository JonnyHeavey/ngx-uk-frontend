import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { canWithdraw } from './application-statuses';
import {
  applicationPath,
  SIGN_IN_PATH,
  START_PATH,
  TASK_LIST_PATH,
} from './application-tasks';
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

/**
 * Guards the pages of the user's applications: opened before the user has
 * signed in this session, it sends them to the sign-in page.
 */
export const signedInGuard = redirectUnless(
  (store) => store.isSignedIn(),
  SIGN_IN_PATH,
);

/**
 * Guards the page that withdraws an application: opened for an application
 * that is decided or already withdrawn, or for a reference the user has no
 * application with, it sends the user to that application's page, which shows
 * its status or that it is not found.
 */
export const withdrawableGuard: CanActivateFn = (route) => {
  const reference = route.paramMap.get('reference') ?? '';
  const application = inject(ApplicationStore).findApplication(reference);
  return (
    (application !== null && canWithdraw(application.status)) ||
    inject(Router).parseUrl(applicationPath(reference))
  );
};
