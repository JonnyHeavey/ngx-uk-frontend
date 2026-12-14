import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appRoutes } from '../../app.routes';
import { APPLICATION_TASKS } from '../../application/application-tasks';
import { ApplicationStore } from '../../application/application.store';
import { SAMPLE_ANSWERS } from '../../testing/sample-answers';
import { AboutYouPageComponent } from './about-you-page.component';

describe('AboutYouPageComponent', () => {
  let harness: RouterTestingHarness;
  let store: ApplicationStore;

  beforeEach(async () => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(appRoutes)] });
    store = TestBed.inject(ApplicationStore);
    store.startApplication();
  });

  async function open(): Promise<HTMLElement> {
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/apply/about-you', AboutYouPageComponent);
    return harness.routeNativeElement as HTMLElement;
  }

  function fill(page: HTMLElement, id: string, value: string): void {
    const input = page.querySelector<HTMLInputElement>(`#${id}`);
    if (!input) {
      throw new Error(`No input #${id}`);
    }
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  function fillDate(
    page: HTMLElement,
    day: string,
    month: string,
    year: string,
  ): void {
    fill(page, 'date-of-birth-day', day);
    fill(page, 'date-of-birth-month', month);
    fill(page, 'date-of-birth-year', year);
  }

  async function submit(page: HTMLElement): Promise<void> {
    page.querySelector<HTMLButtonElement>('button')?.click();
    await harness.fixture.whenStable();
  }

  function summaryLinks(
    page: HTMLElement,
  ): { text: string; href: string | null }[] {
    return [
      ...page.querySelectorAll<HTMLAnchorElement>(
        '.govuk-error-summary__list a',
      ),
    ].map((link) => ({
      text: link.textContent?.trim() ?? '',
      href: link.getAttribute('href'),
    }));
  }

  function errorMessage(page: HTMLElement, id: string): string | undefined {
    return page
      .querySelector(`#${id}`)
      ?.textContent?.replace('Error:', '')
      .trim();
  }

  describe('submitted with no answers', () => {
    it('lists one error per field, each linked to its field', async () => {
      const page = await open();

      await submit(page);

      expect(summaryLinks(page)).toEqual([
        { text: 'Enter your full name', href: '/apply/about-you#full-name' },
        { text: 'Enter your email address', href: '/apply/about-you#email' },
        {
          text: 'Enter your date of birth',
          href: '/apply/about-you#date-of-birth-day',
        },
      ]);
    });

    it('shows each field its own message', async () => {
      const page = await open();

      await submit(page);

      expect(errorMessage(page, 'full-name-error')).toBe(
        'Enter your full name',
      );
      expect(errorMessage(page, 'email-error')).toBe(
        'Enter your email address',
      );
      expect(page.querySelector('fieldset')?.textContent).toContain(
        'Enter your date of birth',
      );
    });

    it('starts the page title with "Error: "', async () => {
      const page = await open();

      await submit(page);

      expect(TestBed.inject(Title).getTitle()).toBe(
        'Error: About you – Apply for a beekeeping licence',
      );
    });

    it('stays on the page and saves nothing', async () => {
      const page = await open();

      await submit(page);

      expect(TestBed.inject(Router).url).toBe('/apply/about-you');
      expect(store.taskStatus('about-you')).toBe('not-started');
    });
  });

  it('asks for an email address in the correct format', async () => {
    const page = await open();
    fill(page, 'email', 'ada.example.com');

    await submit(page);

    expect(errorMessage(page, 'email-error')).toBe(
      'Enter an email address in the correct format, like name@example.com',
    );
  });

  it('treats a name of only spaces as missing', async () => {
    const page = await open();
    fill(page, 'full-name', '   ');

    await submit(page);

    expect(errorMessage(page, 'full-name-error')).toBe('Enter your full name');
  });

  describe('date of birth', () => {
    const nextYear = String(new Date().getFullYear() + 1);

    it.each([
      [
        'a day only',
        ['27', '', ''],
        'Date of birth must include a month and year',
        'month',
      ],
      [
        'no month',
        ['27', '', '1985'],
        'Date of birth must include a month',
        'month',
      ],
      [
        'month 13',
        ['27', '13', '1985'],
        'Date of birth must be a real date',
        'month',
      ],
      [
        '31 April',
        ['31', '4', '1985'],
        'Date of birth must be a real date',
        'day',
      ],
      [
        'a future date',
        ['1', '1', nextYear],
        'Date of birth must be in the past',
        'day',
      ],
      [
        'a date before 1900',
        ['31', '12', '1899'],
        'Date of birth must be the same as or after 1 January 1900',
        'day',
      ],
    ])(
      'with %s says what is wrong and links to that part',
      async (_case, parts, message, part) => {
        const page = await open();
        const [day, month, year] = parts as string[];
        fillDate(page, day, month, year);

        await submit(page);

        expect(summaryLinks(page)).toContainEqual({
          text: message,
          href: `/apply/about-you#date-of-birth-${part}`,
        });
      },
    );
  });

  describe('submitted with valid answers', () => {
    async function submitValidAnswers(): Promise<void> {
      const page = await open();
      fill(page, 'full-name', '  Ada Lovelace ');
      fill(page, 'email', ' ada@example.com ');
      fillDate(page, '10', '12', '1985');
      await submit(page);
    }

    it('saves the answers without spaces around them', async () => {
      await submitValidAnswers();

      expect(store.answers('about-you')).toEqual({
        fullName: 'Ada Lovelace',
        email: 'ada@example.com',
        dateOfBirth: { day: '10', month: '12', year: '1985' },
      });
    });

    it('returns to the task list', async () => {
      await submitValidAnswers();

      expect(TestBed.inject(Router).url).toBe('/apply');
    });
  });

  describe('opened to change an answer', () => {
    it('saves the changed answer and returns to check answers', async () => {
      for (const { id } of APPLICATION_TASKS) {
        store.saveAnswers(id, SAMPLE_ANSWERS[id]);
      }
      harness = await RouterTestingHarness.create();
      await harness.navigateByUrl(
        '/apply/about-you/change',
        AboutYouPageComponent,
      );
      const page = harness.routeNativeElement as HTMLElement;
      fill(page, 'full-name', 'Ada King');

      await submit(page);

      expect(store.answers('about-you')?.fullName).toBe('Ada King');
      expect(TestBed.inject(Router).url).toBe('/apply/check-answers');
    });
  });

  it('fills in the answers saved earlier', async () => {
    store.saveAnswers('about-you', {
      fullName: 'Ada Lovelace',
      email: 'ada@example.com',
      dateOfBirth: { day: '10', month: '12', year: '1985' },
    });

    const page = await open();

    const value = (id: string) =>
      page.querySelector<HTMLInputElement>(`#${id}`)?.value;
    expect(value('full-name')).toBe('Ada Lovelace');
    expect(value('email')).toBe('ada@example.com');
    expect(
      ['day', 'month', 'year'].map((part) => value(`date-of-birth-${part}`)),
    ).toEqual(['10', '12', '1985']);
  });
});
