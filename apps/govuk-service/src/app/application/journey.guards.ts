import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { TASK_LIST_PATH } from './application-tasks';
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
