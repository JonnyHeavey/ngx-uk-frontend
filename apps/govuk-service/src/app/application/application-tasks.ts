import { DateInputParts } from 'ngx-govuk-frontend/date-input';

/** The answers to the "About you" task. */
export interface AboutYouAnswers {
  readonly fullName: string;
  readonly email: string;
  readonly dateOfBirth: DateInputParts;
}

/**
 * The answers each task of the application saves, keyed by task id. A task
 * joins the application by adding its key here and an entry to
 * `APPLICATION_TASKS`.
 */
export interface TaskAnswers {
  readonly 'about-you': AboutYouAnswers;
}

export type TaskId = keyof TaskAnswers;

/** What the task list shows for a task. */
export type TaskStatus = 'not-started' | 'completed';

/** One task on the task list and the question page that answers it. */
export interface ApplicationTask {
  readonly id: TaskId;
  readonly title: string;
  readonly path: string;
}

/** The tasks of the application, in the order the task list shows them. */
export const APPLICATION_TASKS: readonly ApplicationTask[] = [
  { id: 'about-you', title: 'About you', path: '/apply/about-you' },
];

/** The address of the task list, where every question page returns. */
export const TASK_LIST_PATH = '/apply';
