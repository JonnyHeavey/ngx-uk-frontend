import { DateInputParts } from 'ngx-govuk-frontend/date-input';
import {
  ApiaryRegion,
  ApiaryType,
  BeekeepingExperience,
  BeeSpecies,
} from './answer-options';

/** The answers to the "About you" task. */
export interface AboutYouAnswers {
  readonly fullName: string;
  readonly email: string;
  readonly dateOfBirth: DateInputParts;
}

/** The answers to the "Your apiary" task. */
export interface ApiaryAnswers {
  readonly street: string;
  readonly town: string;
  readonly postcode: string;
  readonly region: ApiaryRegion;
  readonly apiaryType: ApiaryType;
  readonly hiveCount: number;
}

/** The answers to the "Your bees" task. */
export interface BeesAnswers {
  /** Every kind of bee the applicant keeps; never empty. */
  readonly species: readonly BeeSpecies[];
  readonly experience: BeekeepingExperience;
  readonly hasBeenInspected: boolean;
  /** What the last inspection found; empty when no inspector has visited. */
  readonly inspectionDetails: string;
}

/**
 * The answers to the "Site plan" task. Only the file's name is kept: the
 * service has no back end to send the file to, and `sessionStorage`, which
 * keeps answers across a reload, holds text only.
 */
export interface DocumentsAnswers {
  readonly sitePlanFileName: string;
}

/**
 * The answers each task of the application saves, keyed by task id. A task
 * joins the application by adding its key here and an entry to
 * `APPLICATION_TASKS`.
 */
export interface TaskAnswers {
  readonly 'about-you': AboutYouAnswers;
  readonly apiary: ApiaryAnswers;
  readonly bees: BeesAnswers;
  readonly documents: DocumentsAnswers;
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
  { id: 'apiary', title: 'Your apiary', path: '/apply/apiary' },
  { id: 'bees', title: 'Your bees', path: '/apply/bees' },
  { id: 'documents', title: 'Site plan', path: '/apply/documents' },
];

/** The address of the start page, where the journey begins. */
export const START_PATH = '/';

/** The address of the task list, where every question page returns. */
export const TASK_LIST_PATH = '/apply';

/** The address of the check-answers page, which opens once every task is completed. */
export const CHECK_ANSWERS_PATH = '/apply/check-answers';

/** The address of the page that confirms the application was sent. */
export const CONFIRMATION_PATH = '/apply/confirmation';

/**
 * The address of a task's question page opened from the check-answers page:
 * saving it returns there instead of to the task list.
 */
export function changeAnswersPath(task: ApplicationTask): string {
  return `${task.path}/change`;
}

/** The address of the sign-in page, which opens the list of applications. */
export const SIGN_IN_PATH = '/sign-in';

/** The address of the list of the user's applications. */
export const APPLICATIONS_PATH = '/applications';

/** The address of the page that shows one sent application. */
export function applicationPath(reference: string): string {
  return `${APPLICATIONS_PATH}/${encodeURIComponent(reference)}`;
}

/** The address of the page where the user confirms they want to withdraw a sent application. */
export function withdrawApplicationPath(reference: string): string {
  return `${applicationPath(reference)}/withdraw`;
}
