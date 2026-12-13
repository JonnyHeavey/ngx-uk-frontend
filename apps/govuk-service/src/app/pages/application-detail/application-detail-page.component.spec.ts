import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appRoutes } from '../../app.routes';
import { ApplicationStore } from '../../application/application.store';
import { ApplicationDetailPageComponent } from './application-detail-page.component';

describe('ApplicationDetailPageComponent', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(appRoutes)] });
    TestBed.inject(ApplicationStore).signIn();
  });

  async function open(reference: string): Promise<HTMLElement> {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(
      `/applications/${reference}`,
      ApplicationDetailPageComponent,
    );
    return harness.routeNativeElement as HTMLElement;
  }

  function text(element: Element | null | undefined): string {
    return element?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  }

  describe('for an application the user has', () => {
    it('names the application in its heading and title', async () => {
      const page = await open('BKL-DEMO-3456');

      expect(text(page.querySelector('h1'))).toBe('BKL-DEMO-3456');
      expect(TestBed.inject(Title).getTitle()).toBe(
        'Application BKL-DEMO-3456 – Apply for a beekeeping licence',
      );
    });

    it('shows its status as a tag, when it was sent, and what the status means', async () => {
      const page = await open('BKL-DEMO-3456');

      const tag = page.querySelector('.govuk-tag');
      expect(text(tag)).toBe('Refused');
      expect(tag?.classList).toContain('govuk-tag--red');
      expect(text(page.querySelector('.govuk-summary-list'))).toContain(
        'Sent 2 March 2026',
      );
      expect(text(page.querySelector('.govuk-inset-text'))).toBe(
        'Your application was refused. We have emailed you the reasons and how to appeal.',
      );
    });

    it('shows every answer in a card per task', async () => {
      const page = await open('BKL-DEMO-3456');

      expect(
        [...page.querySelectorAll('.govuk-summary-card__title')].map(text),
      ).toEqual([
        'Application status',
        'About you',
        'Your apiary',
        'Your bees',
        'Site plan',
      ]);
      expect(
        text(page.querySelectorAll('.govuk-summary-card').item(1)),
      ).toContain('Full name Sam Sample');
    });

    it('leads back to the list from its breadcrumbs', async () => {
      const page = await open('BKL-DEMO-3456');

      expect(
        [...page.querySelectorAll('.govuk-breadcrumbs__link')].map((link) => [
          text(link),
          link.getAttribute('href'),
        ]),
      ).toEqual([
        ['Home', '/'],
        ['Your applications', '/applications'],
      ]);
    });
  });

  describe('withdrawing', () => {
    function withdrawAction(page: HTMLElement): HTMLAnchorElement | null {
      return page.querySelector('.govuk-summary-card__actions a');
    }

    it.each([
      ['submitted', 'BKL-DEMO-8923'],
      ['in review', 'BKL-DEMO-6789'],
    ])(
      'offers to withdraw an application that is %s from its status card',
      async (_status, reference) => {
        const page = await open(reference);

        const action = withdrawAction(page);
        expect(text(action)).toBe(`Withdraw application ${reference}`);
        expect(text(action?.querySelector('.govuk-visually-hidden'))).toBe(
          `application ${reference}`,
        );
        expect(action?.getAttribute('href')).toBe(
          `/applications/${reference}/withdraw`,
        );
        expect(
          text(action?.closest('.govuk-summary-card')?.querySelector('h2')),
        ).toBe('Application status');
      },
    );

    it.each([
      ['approved', 'BKL-DEMO-2345'],
      ['refused', 'BKL-DEMO-3456'],
    ])(
      'offers no withdrawal for an application that is %s',
      async (_status, reference) => {
        const page = await open(reference);

        expect(page.querySelector('.govuk-summary-card__actions')).toBeNull();
      },
    );

    it('shows a withdrawn application as withdrawn, with no withdrawal', async () => {
      TestBed.inject(ApplicationStore).withdrawApplication('BKL-DEMO-6789');

      const page = await open('BKL-DEMO-6789');

      const tag = page.querySelector('.govuk-tag');
      expect(text(tag)).toBe('Withdrawn');
      expect(tag?.classList).toContain('govuk-tag--grey');
      expect(text(page.querySelector('.govuk-inset-text'))).toBe(
        'You withdrew this application. To keep bees at this apiary, send a new application.',
      );
      expect(page.querySelector('.govuk-summary-card__actions')).toBeNull();
    });
  });

  describe('for a reference the user has no application with', () => {
    it('says the page is not found', async () => {
      const page = await open('BKL-NONE-NONE');

      expect(text(page.querySelector('h1'))).toBe('Page not found');
      expect(page.querySelector('.govuk-summary-list')).toBeNull();
      expect(TestBed.inject(Title).getTitle()).toBe(
        'Page not found – Apply for a beekeeping licence',
      );
    });
  });
});
