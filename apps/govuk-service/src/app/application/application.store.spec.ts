import { TestBed } from '@angular/core/testing';
import { AboutYouAnswers } from './application-tasks';
import {
  ApplicationStore,
  STATE_STORAGE,
  STATE_STORAGE_KEY,
} from './application.store';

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

  describe('after a reload', () => {
    it('keeps the application and its answers', () => {
      const before = loadStore();
      before.saveAnswers('about-you', ABOUT_YOU);

      const after = loadStore();

      expect(after.isApplicationStarted()).toBe(true);
      expect(after.taskStatus('about-you')).toBe('completed');
      expect(after.answers('about-you')).toEqual(ABOUT_YOU);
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
    ])('starts a new session from %s', (_case, saved) => {
      sessionStorage.setItem(STATE_STORAGE_KEY, saved);

      const store = loadStore();

      expect(store.draft()).toBeNull();
      expect(store.taskStatus('about-you')).toBe('not-started');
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
  });
});
