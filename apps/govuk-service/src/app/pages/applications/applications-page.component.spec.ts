import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appRoutes } from '../../app.routes';
import { APPLICATION_REFERENCE } from '../../application/application-reference';
import { APPLICATION_TASKS } from '../../application/application-tasks';
import {
  ApplicationStore,
  STATE_STORAGE_KEY,
} from '../../application/application.store';
import { SAMPLE_ANSWERS } from '../../testing/sample-answers';
import { ApplicationsPageComponent } from './applications-page.component';

/** The sample references, newest first, as the list shows them. */
const NEWEST_SAMPLES = [
  'BKL-DEMO-8923',
  'BKL-DEMO-7892',
  'BKL-DEMO-6789',
  'BKL-DEMO-5678',
  'BKL-DEMO-4567',
  'BKL-DEMO-3456',
  'BKL-DEMO-2345',
];

describe('ApplicationsPageComponent', () => {
  let harness: RouterTestingHarness;

  function configure(): ApplicationStore {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(appRoutes),
        { provide: APPLICATION_REFERENCE, useValue: () => 'BKL-TEST-0001' },
      ],
    });
    const store = TestBed.inject(ApplicationStore);
    store.signIn();
    return store;
  }

  beforeEach(() => sessionStorage.clear());

  async function open(url = '/applications'): Promise<HTMLElement> {
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url, ApplicationsPageComponent);
    return harness.routeNativeElement as HTMLElement;
  }

  function references(page: HTMLElement): string[] {
    return [...page.querySelectorAll('tbody .govuk-table__row th a')].map(
      (link) => link.textContent?.trim() ?? '',
    );
  }

  function currentPageLink(page: HTMLElement): string | undefined {
    return page
      .querySelector('.govuk-pagination__item--current a')
      ?.textContent?.trim();
  }

  describe('with the sample applications', () => {
    beforeEach(() => configure());

    it('shows the newest 5 on the first page', async () => {
      const page = await open();

      expect(references(page)).toEqual(NEWEST_SAMPLES.slice(0, 5));
      expect(currentPageLink(page)).toBe('1');
    });

    it('shows the rest on the page the address names', async () => {
      const page = await open('/applications?page=2');

      expect(references(page)).toEqual(NEWEST_SAMPLES.slice(5));
      expect(currentPageLink(page)).toBe('2');
    });

    it.each([
      ['not a number', 'abc', NEWEST_SAMPLES.slice(0, 5)],
      ['zero', '0', NEWEST_SAMPLES.slice(0, 5)],
      ['not whole', '1.5', NEWEST_SAMPLES.slice(0, 5)],
      ['past the last page', '3', NEWEST_SAMPLES.slice(5)],
    ])(
      'shows the nearest page for a page number %s',
      async (_case, value, expected) => {
        const page = await open(`/applications?page=${value}`);

        expect(references(page)).toEqual(expected);
      },
    );

    it('changes the rows when the address changes page', async () => {
      const page = await open();

      await TestBed.inject(Router).navigateByUrl('/applications?page=2');
      await harness.fixture.whenStable();

      expect(references(page)).toEqual(NEWEST_SAMPLES.slice(5));
    });

    it('links each reference to its application', async () => {
      const page = await open();

      expect(
        page
          .querySelector('tbody .govuk-table__row th a')
          ?.getAttribute('href'),
      ).toBe('/applications/BKL-DEMO-8923');
    });

    it('shows each status as a tag', async () => {
      const page = await open();

      const firstRowTag = page.querySelector('tbody .govuk-tag');
      expect(firstRowTag?.textContent?.trim()).toBe('Submitted');
      expect(firstRowTag?.classList).toContain('govuk-tag--blue');
    });

    it('shows the apiary and the day each was sent', async () => {
      const page = await open();

      const cells = [
        ...page
          .querySelectorAll('tbody .govuk-table__row')[0]
          .querySelectorAll('td'),
      ].map((cell) => cell.textContent?.replace(/\s+/g, ' ').trim());
      expect(cells.slice(0, 2)).toEqual([
        '7 Swarm Row, Hiveton',
        '25 November 2026',
      ]);
    });

    it('explains every status on its own tab', async () => {
      const page = await open();

      expect(
        [...page.querySelectorAll('#statuses .govuk-summary-list__key')].map(
          (key) => key.textContent?.trim(),
        ),
      ).toEqual(['Submitted', 'In review', 'Approved', 'Refused', 'Withdrawn']);
    });

    it('shows an application the user withdrew as withdrawn', async () => {
      TestBed.inject(ApplicationStore).withdrawApplication('BKL-DEMO-8923');

      const page = await open();

      const firstRowTag = page.querySelector('tbody .govuk-tag');
      expect(firstRowTag?.textContent?.trim()).toBe('Withdrawn');
      expect(firstRowTag?.classList).toContain('govuk-tag--grey');
    });
  });

  it('lists an application the user sent first, before the samples', async () => {
    const store = configure();
    for (const { id } of APPLICATION_TASKS) {
      store.saveAnswers(id, SAMPLE_ANSWERS[id]);
    }
    store.submitApplication();

    const page = await open();

    expect(references(page)).toEqual([
      'BKL-TEST-0001',
      ...NEWEST_SAMPLES.slice(0, 4),
    ]);
  });

  it('shows no pagination while every application fits on one page', async () => {
    sessionStorage.setItem(
      STATE_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        state: { submittedApplications: [], isSignedIn: true },
      }),
    );
    const store = configure();
    for (const { id } of APPLICATION_TASKS) {
      store.saveAnswers(id, SAMPLE_ANSWERS[id]);
    }
    store.submitApplication();

    const page = await open();

    expect(references(page)).toEqual(['BKL-TEST-0001']);
    expect(page.querySelector('.govuk-pagination')).toBeNull();
  });

  describe('with no applications', () => {
    beforeEach(() => {
      sessionStorage.setItem(
        STATE_STORAGE_KEY,
        JSON.stringify({
          version: 1,
          state: { submittedApplications: [], isSignedIn: true },
        }),
      );
      configure();
    });

    it('says the user has no applications, with no table or pagination', async () => {
      const page = await open();

      expect(page.querySelector('#applications')?.textContent).toContain(
        'You have not sent any applications.',
      );
      expect(page.querySelector('table')).toBeNull();
      expect(page.querySelector('.govuk-pagination')).toBeNull();
    });
  });
});
