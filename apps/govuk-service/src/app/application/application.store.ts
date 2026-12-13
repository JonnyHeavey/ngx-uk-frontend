import {
  computed,
  inject,
  Injectable,
  InjectionToken,
  signal,
} from '@angular/core';
import { GovUKCookieChoice } from 'ngx-govuk-frontend/cookie-banner';
import { APPLICATION_REFERENCE } from './application-reference';
import { ApplicationStatus, canWithdraw } from './application-statuses';
import {
  APPLICATION_TASKS,
  TaskAnswers,
  TaskId,
  TaskStatus,
} from './application-tasks';
import { SAMPLE_APPLICATIONS } from './sample-applications';

/** The application the user is filling in. */
export interface ApplicationDraft {
  /** The saved answers of each task the user has completed. */
  readonly answers: Partial<TaskAnswers>;
}

/** An application the user has sent, with every answer it was sent with. */
export interface SubmittedApplication {
  /** The reference number the confirmation page shows, unique to the application. */
  readonly reference: string;
  /** When the user sent it, as an ISO 8601 timestamp. */
  readonly submittedAt: string;
  readonly status: ApplicationStatus;
  readonly answers: TaskAnswers;
}

/**
 * Everything the service remembers for the browser session. Later parts of
 * the journey add their own keys beside `draft`; `INITIAL_STATE` gives each
 * key its starting value.
 */
export interface ServiceState {
  /** The application in progress; `null` until the user opens the task list. */
  readonly draft: ApplicationDraft | null;
  /** The user's sent applications, oldest first: the samples, then those sent this session. */
  readonly submittedApplications: readonly SubmittedApplication[];
  /** The reference of the application the user sent last this session; `null` before they send one. */
  readonly lastSubmittedReference: string | null;
  /** Whether the user has signed in this session. Sign-in is simulated, so no account is kept. */
  readonly isSignedIn: boolean;
  /**
   * The user's answer to analytics cookies, from the cookie banner or the
   * cookies page; `null` until they answer, which is while the banner shows.
   */
  readonly cookieChoice: GovUKCookieChoice | null;
}

export const INITIAL_STATE: ServiceState = {
  draft: null,
  submittedApplications: SAMPLE_APPLICATIONS,
  lastSubmittedReference: null,
  isSignedIn: false,
  cookieChoice: null,
};

/** The `sessionStorage` key the state is saved under. */
export const STATE_STORAGE_KEY = 'beekeeping-licence-service';

/** Bumped when a saved state can no longer be read as `ServiceState`. */
const STATE_VERSION = 1;

interface SavedState {
  readonly version: number;
  readonly state: Partial<ServiceState>;
}

/**
 * Where the store keeps its state between page loads; `null` when the browser
 * blocks site data, where reading the `sessionStorage` global throws.
 */
export const STATE_STORAGE = new InjectionToken<Storage | null>(
  'STATE_STORAGE',
  {
    providedIn: 'root',
    factory: () => {
      try {
        return sessionStorage;
      } catch {
        return null;
      }
    },
  },
);

/**
 * The service's one store. It holds the answers in signals and saves every
 * change to `sessionStorage`, so a reload keeps them for the browser session.
 */
@Injectable({ providedIn: 'root' })
export class ApplicationStore {
  private readonly storage = inject(STATE_STORAGE);
  private readonly newReference = inject(APPLICATION_REFERENCE);
  private readonly state = signal<ServiceState>(this.load());

  /** The application in progress, or `null` before the user opens the task list. */
  readonly draft = computed(() => this.state().draft);

  /** Whether an application is in progress. */
  readonly isApplicationStarted = computed(() => this.draft() !== null);

  /**
   * The answers of the application in progress once every task is completed,
   * which is when the user can check and send them; `null` before that.
   */
  readonly completedAnswers = computed<TaskAnswers | null>(() => {
    const answers = this.draft()?.answers;
    if (answers === undefined) {
      return null;
    }
    return APPLICATION_TASKS.every(({ id }) => answers[id] !== undefined)
      ? (answers as TaskAnswers)
      : null;
  });

  /** The user's sent applications, oldest first, the samples included. */
  readonly submittedApplications = computed(
    () => this.state().submittedApplications,
  );

  /** The application the user sent last this session, or `null` before they send one. */
  readonly lastSubmittedApplication = computed(() => {
    const reference = this.state().lastSubmittedReference;
    return reference === null ? null : this.findApplication(reference);
  });

  /** Whether the user has signed in this session. */
  readonly isSignedIn = computed(() => this.state().isSignedIn);

  /** The user's answer to analytics cookies, or `null` before they answer. */
  readonly cookieChoice = computed(() => this.state().cookieChoice);

  /** The sent application with the reference number, or `null` if there is none. */
  findApplication(reference: string): SubmittedApplication | null {
    return (
      this.submittedApplications().find(
        (application) => application.reference === reference,
      ) ?? null
    );
  }

  /** Signs the user in. Sign-in is simulated, so any email address and password are accepted. */
  signIn(): void {
    this.update({ isSignedIn: true });
  }

  /** Records the user's answer to analytics cookies, replacing any earlier one. */
  setCookieChoice(choice: GovUKCookieChoice): void {
    this.update({ cookieChoice: choice });
  }

  /** Starts an application, unless one is already in progress. */
  startApplication(): void {
    if (this.isApplicationStarted()) {
      return;
    }
    this.update({ draft: { answers: {} } });
  }

  /** The saved answers of a task, or `undefined` while it is not completed. */
  answers<K extends TaskId>(task: K): TaskAnswers[K] | undefined {
    return this.draft()?.answers[task];
  }

  /** Saves a task's answers, which completes the task. */
  saveAnswers<K extends TaskId>(task: K, answers: TaskAnswers[K]): void {
    const current = this.draft()?.answers ?? {};
    this.update({ draft: { answers: { ...current, [task]: answers } } });
  }

  /**
   * Sends the application in progress once every task is completed: it joins
   * the submitted applications with a new reference number, and no
   * application is in progress after it. Returns the sent application, or
   * `null`, changing nothing, while a task is not completed.
   */
  submitApplication(): SubmittedApplication | null {
    const answers = this.completedAnswers();
    if (answers === null) {
      return null;
    }
    const application: SubmittedApplication = {
      reference: this.newReference(),
      submittedAt: new Date().toISOString(),
      status: 'submitted',
      answers,
    };
    this.update({
      draft: null,
      submittedApplications: [...this.submittedApplications(), application],
      lastSubmittedReference: application.reference,
    });
    return application;
  }

  /**
   * Withdraws the sent application with the reference number while it is not
   * decided, which changes its status to withdrawn. Returns whether it did;
   * for an application already decided or withdrawn, or a reference the user
   * has no application with, it changes nothing and returns `false`.
   */
  withdrawApplication(reference: string): boolean {
    const application = this.findApplication(reference);
    if (application === null || !canWithdraw(application.status)) {
      return false;
    }
    this.update({
      submittedApplications: this.submittedApplications().map((sent) =>
        sent === application ? { ...sent, status: 'withdrawn' } : sent,
      ),
    });
    return true;
  }

  /** The status the task list shows for a task. */
  taskStatus(task: TaskId): TaskStatus {
    return this.answers(task) === undefined ? 'not-started' : 'completed';
  }

  private update(change: Partial<ServiceState>): void {
    const next = { ...this.state(), ...change };
    this.state.set(next);
    this.save(next);
  }

  private load(): ServiceState {
    try {
      const saved = this.storage?.getItem(STATE_STORAGE_KEY);
      if (saved === null || saved === undefined) {
        return INITIAL_STATE;
      }
      const parsed = JSON.parse(saved) as Partial<SavedState> | null;
      if (parsed?.version !== STATE_VERSION || !isObject(parsed.state)) {
        return INITIAL_STATE;
      }
      const state = { ...INITIAL_STATE, ...parsed.state };
      return isDraftOrNull(state.draft) &&
        Array.isArray(state.submittedApplications) &&
        (state.lastSubmittedReference === null ||
          typeof state.lastSubmittedReference === 'string') &&
        typeof state.isSignedIn === 'boolean' &&
        isCookieChoiceOrNull(state.cookieChoice)
        ? state
        : INITIAL_STATE;
    } catch {
      // Storage the browser blocks, or a saved value that is not JSON, starts a new session.
      return INITIAL_STATE;
    }
  }

  private save(state: ServiceState): void {
    const saved: SavedState = { version: STATE_VERSION, state };
    try {
      this.storage?.setItem(STATE_STORAGE_KEY, JSON.stringify(saved));
    } catch {
      // Without storage the answers still last until the page reloads.
    }
  }
}

function isObject(value: unknown): value is object {
  return typeof value === 'object' && value !== null;
}

function isDraftOrNull(value: unknown): value is ApplicationDraft | null {
  return (
    value === null ||
    (isObject(value) && isObject((value as Partial<ApplicationDraft>).answers))
  );
}

function isCookieChoiceOrNull(
  value: unknown,
): value is GovUKCookieChoice | null {
  return value === null || value === 'accepted' || value === 'rejected';
}
