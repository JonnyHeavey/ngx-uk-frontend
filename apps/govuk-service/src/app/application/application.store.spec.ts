import { TestBed } from '@angular/core/testing';
import { SAMPLE_ANSWERS } from '../testing/sample-answers';
import { APPLICATION_REFERENCE } from './application-reference';
import { AboutYouAnswers, TaskId } from './application-tasks';
import {
  ApplicationStore,
  STATE_STORAGE,
  STATE_STORAGE_KEY,
} from './application.store';
import { SAMPLE_APPLICATIONS } from './sample-applications';

const ABOUT_YOU: AboutYouAnswers = {
  fullName: 'Ada Lovelace',
  email: 'ada@example.com',
  dateOfBirth: { day: '10', month: '12', year: '1985' },
};

/** A store as a newly loaded page creates it, reading what `sessionStorage` holds. */
function loadStore(): ApplicationStore {
  TestBed.resetTestingModule();
  return TestBed.inject(ApplicationStore);
}

/** A store whose applications get the given reference numbers, in order. */
function loadStoreWithReferences(...references: string[]): ApplicationStore {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [
      {
        provide: APPLICATION_REFERENCE,
        useValue: () => references.shift() ?? 'NO-MORE-REFERENCES',
      },
    ],
  });
  return TestBed.inject(ApplicationStore);
}

function complete(store: ApplicationStore, ...tasks: TaskId[]): void {
  for (const task of tasks) {
    store.saveAnswers(task, SAMPLE_ANSWERS[task]);
  }
}

const EVERY_TASK: TaskId[] = ['about-you', 'apiary', 'bees', 'documents'];

function referencesOf(store: ApplicationStore): string[] {
  return store.submittedApplications().map(({ reference }) => reference);
}

describe('ApplicationStore', () => {
  beforeEach(() => sessionStorage.clear());

  describe('in a new session', () => {
    it('has no application in progress', () => {
      const store = loadStore();

      expect(store.isApplicationStarted()).toBe(false);
      expect(store.draft()).toBeNull();
    });

    it('shows every task as not started', () => {
      expect(loadStore().taskStatus('about-you')).toBe('not-started');
    });

    it('holds the sample applications and none sent by the user', () => {
      const store = loadStore();

      expect(store.submittedApplications()).toEqual(SAMPLE_APPLICATIONS);
      expect(store.lastSubmittedApplication()).toBeNull();
    });

    it('has no answer to analytics cookies', () => {
      expect(loadStore().cookieChoice()).toBeNull();
    });

    it('is signed out', () => {
      expect(loadStore().isSignedIn()).toBe(false);
    });
  });

  describe('completedAnswers', () => {
    it('is null before the application has started', () => {
      expect(loadStore().completedAnswers()).toBeNull();
    });

    it('is null while one task is not completed', () => {
      const store = loadStore();
      complete(store, 'about-you', 'apiary', 'bees');

      expect(store.completedAnswers()).toBeNull();
    });

    it('holds every answer once every task is completed', () => {
      const store = loadStore();
      complete(store, ...EVERY_TASK);

      expect(store.completedAnswers()).toEqual(SAMPLE_ANSWERS);
    });
  });

  describe('submitApplication', () => {
    it('changes nothing and returns null while one task is not completed', () => {
      const store = loadStoreWithReferences('BKL-AAAA-AAAA');
      complete(store, 'about-you', 'apiary', 'bees');

      expect(store.submitApplication()).toBeNull();

      expect(store.submittedApplications()).toEqual(SAMPLE_APPLICATIONS);
      expect(store.taskStatus('about-you')).toBe('completed');
    });

    it('changes nothing and returns null before the application has started', () => {
      const store = loadStoreWithReferences('BKL-AAAA-AAAA');

      expect(store.submitApplication()).toBeNull();

      expect(store.submittedApplications()).toEqual(SAMPLE_APPLICATIONS);
    });

    it('sends the answers with a new reference number and the status submitted', () => {
      const store = loadStoreWithReferences('BKL-AAAA-AAAA');
      complete(store, ...EVERY_TASK);
      const before = Date.now();

      const application = store.submitApplication();

      expect(application).toEqual({
        reference: 'BKL-AAAA-AAAA',
        submittedAt: expect.any(String),
        status: 'submitted',
        answers: SAMPLE_ANSWERS,
      });
      const submittedAt = Date.parse(application?.submittedAt ?? '');
      expect(submittedAt).toBeGreaterThanOrEqual(before);
      expect(submittedAt).toBeLessThanOrEqual(Date.now());
      expect(store.lastSubmittedApplication()).toEqual(application);
    });

    it('leaves no application in progress', () => {
      const store = loadStoreWithReferences('BKL-AAAA-AAAA');
      complete(store, ...EVERY_TASK);

      store.submitApplication();

      expect(store.isApplicationStarted()).toBe(false);
      expect(store.taskStatus('about-you')).toBe('not-started');
    });

    it('adds a later application after the earlier ones', () => {
      const store = loadStoreWithReferences('BKL-AAAA-AAAA', 'BKL-BBBB-BBBB');
      complete(store, ...EVERY_TASK);
      store.submitApplication();
      complete(store, ...EVERY_TASK);

      store.submitApplication();

      expect(referencesOf(store)).toEqual([
        ...SAMPLE_APPLICATIONS.map(({ reference }) => reference),
        'BKL-AAAA-AAAA',
        'BKL-BBBB-BBBB',
      ]);
      expect(store.lastSubmittedApplication()?.reference).toBe('BKL-BBBB-BBBB');
    });
  });

  describe('startApplication', () => {
    it('starts an application with no answers', () => {
      const store = loadStore();

      store.startApplication();

      expect(store.isApplicationStarted()).toBe(true);
      expect(store.draft()).toEqual({ answers: {} });
    });

    it('keeps the answers of an application already in progress', () => {
      const store = loadStore();
      store.saveAnswers('about-you', ABOUT_YOU);

      store.startApplication();

      expect(store.answers('about-you')).toEqual(ABOUT_YOU);
    });
  });

  describe('saveAnswers', () => {
    it('completes the task and keeps its answers', () => {
      const store = loadStore();
      store.startApplication();

      store.saveAnswers('about-you', ABOUT_YOU);

      expect(store.taskStatus('about-you')).toBe('completed');
      expect(store.answers('about-you')).toEqual(ABOUT_YOU);
    });

    it('starts the application when none is in progress', () => {
      const store = loadStore();

      store.saveAnswers('about-you', ABOUT_YOU);

      expect(store.isApplicationStarted()).toBe(true);
    });

    it('replaces the answers saved before', () => {
      const store = loadStore();
      store.saveAnswers('about-you', ABOUT_YOU);

      store.saveAnswers('about-you', { ...ABOUT_YOU, fullName: 'Ada King' });

      expect(store.answers('about-you')?.fullName).toBe('Ada King');
    });
  });

  describe('signIn', () => {
    it('signs the user in', () => {
      const store = loadStore();

      store.signIn();

      expect(store.isSignedIn()).toBe(true);
    });
  });

  describe('setCookieChoice', () => {
    it.each(['accepted', 'rejected'] as const)(
      'records the answer %s',
      (choice) => {
        const store = loadStore();

        store.setCookieChoice(choice);

        expect(store.cookieChoice()).toBe(choice);
      },
    );

    it('replaces an earlier answer', () => {
      const store = loadStore();
      store.setCookieChoice('accepted');

      store.setCookieChoice('rejected');

      expect(store.cookieChoice()).toBe('rejected');
    });
  });

  describe('findApplication', () => {
    it('finds a sample application by its reference', () => {
      expect(loadStore().findApplication('BKL-DEMO-4567')).toEqual(
        SAMPLE_APPLICATIONS[2],
      );
    });

    it('finds an application the user sent', () => {
      const store = loadStoreWithReferences('BKL-AAAA-AAAA');
      complete(store, ...EVERY_TASK);
      const application = store.submitApplication();

      expect(store.findApplication('BKL-AAAA-AAAA')).toEqual(application);
    });

    it('is null for a reference the user has no application with', () => {
      expect(loadStore().findApplication('BKL-NONE-NONE')).toBeNull();
    });
  });

  describe('withdrawApplication', () => {
    const statusOf = (store: ApplicationStore, reference: string) =>
      store.findApplication(reference)?.status;

    it.each([
      ['submitted', 'BKL-DEMO-8923'],
      ['in review', 'BKL-DEMO-6789'],
    ])(
      'withdraws an application that is %s and returns true',
      (_status, reference) => {
        const store = loadStore();

        expect(store.withdrawApplication(reference)).toBe(true);

        expect(statusOf(store, reference)).toBe('withdrawn');
      },
    );

    it('leaves the other applications as they were', () => {
      const store = loadStore();

      store.withdrawApplication('BKL-DEMO-6789');

      expect(
        store
          .submittedApplications()
          .filter(({ reference }) => reference !== 'BKL-DEMO-6789'),
      ).toEqual(
        SAMPLE_APPLICATIONS.filter(
          ({ reference }) => reference !== 'BKL-DEMO-6789',
        ),
      );
    });

    it.each([
      ['approved', 'BKL-DEMO-2345'],
      ['refused', 'BKL-DEMO-3456'],
    ])(
      'changes nothing and returns false for an application that is %s',
      (status, reference) => {
        const store = loadStore();

        expect(store.withdrawApplication(reference)).toBe(false);

        expect(statusOf(store, reference)).toBe(status);
      },
    );

    it('changes nothing and returns false for an application already withdrawn', () => {
      const store = loadStore();
      store.withdrawApplication('BKL-DEMO-6789');
      const before = store.submittedApplications();

      expect(store.withdrawApplication('BKL-DEMO-6789')).toBe(false);

      expect(store.submittedApplications()).toBe(before);
    });

    it('changes nothing and returns false for a reference the user has no application with', () => {
      const store = loadStore();

      expect(store.withdrawApplication('BKL-NONE-NONE')).toBe(false);

      expect(store.submittedApplications()).toEqual(SAMPLE_APPLICATIONS);
    });

    it('withdraws an application the user sent this session', () => {
      const store = loadStoreWithReferences('BKL-AAAA-AAAA');
      complete(store, ...EVERY_TASK);
      store.submitApplication();

      expect(store.withdrawApplication('BKL-AAAA-AAAA')).toBe(true);

      expect(statusOf(store, 'BKL-AAAA-AAAA')).toBe('withdrawn');
      expect(store.lastSubmittedApplication()?.status).toBe('withdrawn');
    });
  });

  describe('after a reload', () => {
    it('keeps the application and its answers', () => {
      const before = loadStore();
      before.saveAnswers('about-you', ABOUT_YOU);

      const after = loadStore();

      expect(after.isApplicationStarted()).toBe(true);
      expect(after.taskStatus('about-you')).toBe('completed');
      expect(after.answers('about-you')).toEqual(ABOUT_YOU);
    });

    it('keeps the submitted applications', () => {
      const before = loadStore();
      complete(before, ...EVERY_TASK);
      const application = before.submitApplication();

      const after = loadStore();

      expect(after.submittedApplications()).toEqual([
        ...SAMPLE_APPLICATIONS,
        application,
      ]);
      expect(after.lastSubmittedApplication()).toEqual(application);
      expect(after.isApplicationStarted()).toBe(false);
    });

    it('keeps an application withdrawn', () => {
      loadStore().withdrawApplication('BKL-DEMO-6789');

      expect(loadStore().findApplication('BKL-DEMO-6789')?.status).toBe(
        'withdrawn',
      );
    });

    it('keeps the user signed in', () => {
      loadStore().signIn();

      expect(loadStore().isSignedIn()).toBe(true);
    });

    it('keeps the answer to analytics cookies', () => {
      loadStore().setCookieChoice('rejected');

      expect(loadStore().cookieChoice()).toBe('rejected');
    });

    it('keeps a list the user has no applications in', () => {
      sessionStorage.setItem(
        STATE_STORAGE_KEY,
        JSON.stringify({ version: 1, state: { submittedApplications: [] } }),
      );

      expect(loadStore().submittedApplications()).toEqual([]);
    });

    it('reads a draft saved before submissions were remembered', () => {
      sessionStorage.setItem(
        STATE_STORAGE_KEY,
        JSON.stringify({ version: 1, state: { draft: { answers: {} } } }),
      );

      const store = loadStore();

      expect(store.isApplicationStarted()).toBe(true);
      expect(store.submittedApplications()).toEqual(SAMPLE_APPLICATIONS);
    });

    it('keeps an application started with no answers', () => {
      loadStore().startApplication();

      expect(loadStore().isApplicationStarted()).toBe(true);
    });

    it.each([
      ['a value that is not JSON', '{not json'],
      ['JSON null', 'null'],
      ['a value saved without a version', JSON.stringify({ state: {} })],
      [
        'a value from another version',
        JSON.stringify({ version: 0, state: { draft: { answers: {} } } }),
      ],
      [
        'a draft with no answers object',
        JSON.stringify({ version: 1, state: { draft: 'started' } }),
      ],
      [
        'submitted applications that are not a list',
        JSON.stringify({
          version: 1,
          state: { draft: { answers: {} }, submittedApplications: {} },
        }),
      ],
      [
        'a last reference that is not text',
        JSON.stringify({
          version: 1,
          state: { draft: { answers: {} }, lastSubmittedReference: 7 },
        }),
      ],
      [
        'a sign-in that is not true or false',
        JSON.stringify({
          version: 1,
          state: { draft: { answers: {} }, isSignedIn: 'yes' },
        }),
      ],
      [
        'a cookie answer that is not accepted or rejected',
        JSON.stringify({
          version: 1,
          state: { draft: { answers: {} }, cookieChoice: 'yes' },
        }),
      ],
    ])('starts a new session from %s', (_case, saved) => {
      sessionStorage.setItem(STATE_STORAGE_KEY, saved);

      const store = loadStore();

      expect(store.draft()).toBeNull();
      expect(store.taskStatus('about-you')).toBe('not-started');
      expect(store.submittedApplications()).toEqual(SAMPLE_APPLICATIONS);
      expect(store.isSignedIn()).toBe(false);
      expect(store.cookieChoice()).toBeNull();
    });
  });

  describe('when the browser blocks storage', () => {
    const blockedStorage = {
      getItem: () => {
        throw new DOMException('Blocked', 'SecurityError');
      },
      setItem: () => {
        throw new DOMException('Blocked', 'SecurityError');
      },
    } as unknown as Storage;

    it('keeps answers in memory for the page', () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [{ provide: STATE_STORAGE, useValue: blockedStorage }],
      });
      const store = TestBed.inject(ApplicationStore);

      store.saveAnswers('about-you', ABOUT_YOU);

      expect(store.answers('about-you')).toEqual(ABOUT_YOU);
    });

    it('starts a new session when reading the sessionStorage global throws', () => {
      const blocked = jest
        .spyOn(window, 'sessionStorage', 'get')
        .mockImplementation(() => {
          throw new DOMException('Blocked', 'SecurityError');
        });
      try {
        const store = loadStore();

        store.saveAnswers('about-you', ABOUT_YOU);

        expect(blocked).toHaveBeenCalled();
        expect(store.draft()).not.toBeNull();
        expect(store.answers('about-you')).toEqual(ABOUT_YOU);
      } finally {
        blocked.mockRestore();
      }
    });
  });
});
