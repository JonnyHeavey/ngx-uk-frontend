import { inject } from '@angular/core';
import { ActivatedRoute, Data } from '@angular/router';
import { TASK_LIST_PATH } from '../application/application-tasks';

/** The route data key that names where a question page returns once saved. */
const RETURN_PATH_KEY = 'returnPath';

/** Route data that sends a question page back to `path` once saved. */
export function returnTo(path: string): Data {
  return { [RETURN_PATH_KEY]: path };
}

/**
 * Where the question page returns once saved, and where its back link leads:
 * the path its route data names, or else the task list. Call it in a field
 * initialiser of the page.
 */
export function injectReturnPath(): string {
  const path: unknown = inject(ActivatedRoute).snapshot.data[RETURN_PATH_KEY];
  return typeof path === 'string' ? path : TASK_LIST_PATH;
}
