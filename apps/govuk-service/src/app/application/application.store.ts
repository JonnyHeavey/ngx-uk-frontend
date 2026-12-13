import {
  computed,
  inject,
  Injectable,
  InjectionToken,
  signal,
} from '@angular/core';
import { APPLICATION_REFERENCE } from './application-reference';
import {
  APPLICATION_TASKS,
  TaskAnswers,
  TaskId,
  TaskStatus,
} from './application-tasks';

/** The application the user is filling in. */
export interface ApplicationDraft {
  /** The saved answers of each task the user has completed. */
  readonly answers: Partial<TaskAnswers>;
}

/** Where a sent application has reached. */
export type ApplicationStatus = 'submitted';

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
  /** The applications the user has sent this session, oldest first. */
  readonly submittedApplications: readonly SubmittedApplication[];
}

export const INITIAL_STATE: ServiceState = {
  draft: null,
  submittedApplications: [],
};

/** The `sessionStorage` key the state is saved under. */
export const STATE_STORAGE_KEY = 'beekeeping-licence-service';

/** Bumped when a saved state can no longer be read as `ServiceState`. */
const STATE_VERSION = 1;

interface SavedState {
  readonly version: number;
  readonly state: Partial<ServiceState>;
}

/** Where the store keeps its state between page loads. */
export const STATE_STORAGE = new InjectionToken<Storage>('STATE_STORAGE', {
  providedIn: 'root',
  factory: () => sessionStorage,
});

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

  /** The applications the user has sent this session, oldest first. */
  readonly submittedApplications = computed(
    () => this.state().submittedApplications,
  );

  /** The application the user sent last, or `null` before they send one. */
  readonly lastSubmittedApplication = computed(
    () => this.submittedApplications().at(-1) ?? null,
  );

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
    });
    return application;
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
      const saved = this.storage.getItem(STATE_STORAGE_KEY);
      if (saved === null) {
        return INITIAL_STATE;
      }
      const parsed = JSON.parse(saved) as Partial<SavedState> | null;
      if (parsed?.version !== STATE_VERSION || !isObject(parsed.state)) {
        return INITIAL_STATE;
      }
      const state = { ...INITIAL_STATE, ...parsed.state };
      return isDraftOrNull(state.draft) &&
        Array.isArray(state.submittedApplications)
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
      this.storage.setItem(STATE_STORAGE_KEY, JSON.stringify(saved));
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
