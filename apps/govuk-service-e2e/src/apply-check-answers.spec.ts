import type { Locator, Page } from '@playwright/test';
import {
  acceptAndSend,
  completeEveryTask,
  openCheckAnswers,
  openTaskList,
  saveAndContinue,
  submitApplication,
} from './support/journey';
import { expect, test } from './support/test';

const CHECK_ANSWERS_HEADING =
  'Check your answers before sending your application';
const DECLARATION_ERROR =
  'Confirm that the information you have given is correct';

/** The summary list row whose key is `key`. */
function answerRow(page: Page, key: string): Locator {
  return page.locator('.govuk-summary-list__row', {
    has: page.locator('dt', { hasText: new RegExp(`^\\s*${key}\\s*$`) }),
  });
}

async function expectOnCheckAnswers(page: Page): Promise<void> {
  await expect(
    page.getByRole('heading', { level: 1, name: CHECK_ANSWERS_HEADING }),
  ).toBeVisible();
  await expect(page).toHaveURL(
    (url) => url.pathname === '/apply/check-answers',
  );
}

/** One "Change" link: the answer it changes, before and after. */
interface ChangeCase {
  readonly row: string;
  readonly heading: string;
  readonly before: string;
  /** Checks the question page shows the earlier answer, then gives a new one. */
  readonly change: (page: Page) => Promise<void>;
  readonly after: string;
}

const CHANGE_CASES: readonly ChangeCase[] = [
  {
    row: 'Full name',
    heading: 'About you',
    before: 'Ada Lovelace',
    change: async (page) => {
      const field = page.getByLabel('Full name');
      await expect(field).toHaveValue('Ada Lovelace');
      await field.fill('Ada King');
    },
    after: 'Ada King',
  },
  {
    row: 'Number of hives',
    heading: 'Your apiary',
    before: '12',
    change: async (page) => {
      const field = page.getByLabel('How many hives are at the apiary?');
      await expect(field).toHaveValue('12');
      await field.fill('20');
    },
    after: '20',
  },
  {
    row: 'Time keeping bees',
    heading: 'Your bees',
    before: '1 to 5 years',
    change: async (page) => {
      await expect(page.getByLabel('1 to 5 years')).toBeChecked();
      await page.getByLabel('More than 5 years').check();
    },
    after: 'More than 5 years',
  },
  {
    row: 'Site plan',
    heading: 'Upload a site plan',
    before: 'site-plan.pdf',
    change: async (page) => {
      await expect(
        page.getByText('You have uploaded site-plan.pdf'),
      ).toBeVisible();
      await page.getByLabel('Upload a file').setInputFiles({
        name: 'apiary-map.png',
        mimeType: 'image/png',
        buffer: Buffer.from('png site plan'),
      });
    },
    after: 'apiary-map.png',
  },
];

test.describe('Check your answers', () => {
  test.beforeEach(async ({ page }) => {
    await openTaskList(page);
    await completeEveryTask(page);
    await openCheckAnswers(page);
  });

  test('shows every answer in a card per task', async ({
    page,
    expectNoAxeViolations,
  }) => {
    await expect(page.locator('.govuk-summary-card__title')).toHaveText([
      'About you',
      'Your apiary',
      'Your bees',
      'Site plan',
    ]);
    await expect(answerRow(page, 'Date of birth')).toContainText(
      '10 December 1985',
    );
    await expect(answerRow(page, 'Address')).toContainText(
      '1 Orchard Lane Hiveton AB1 2CD',
    );
    await expect(page).toHaveTitle(
      'Check your answers – Apply for a beekeeping licence',
    );
    await expectNoAxeViolations();
  });

  for (const { row, heading, before, change, after } of CHANGE_CASES) {
    test(`"Change ${row.toLowerCase()}" opens its question with the answer filled in and returns with the new one`, async ({
      page,
    }) => {
      await expect(answerRow(page, row)).toContainText(before);

      await page
        .getByRole('link', { name: `Change ${row.toLowerCase()}` })
        .click();
      await expect(
        page.getByRole('heading', { level: 1, name: heading }),
      ).toBeVisible();
      await change(page);
      await saveAndContinue(page);

      await expectOnCheckAnswers(page);
      await expect(answerRow(page, row)).toContainText(after);
    });
  }

  test('a question opened to change an answer leads back to check answers', async ({
    page,
  }) => {
    await page.getByRole('link', { name: 'Change email address' }).click();
    await page.getByRole('link', { name: 'Back' }).click();

    await expect(page).toHaveURL(/\/apply\/check-answers$/);
  });

  test.describe('sent without the declaration', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByRole('button', { name: 'Accept and send' }).click();
    });

    test('shows the error in a summary that has focus', async ({
      page,
      expectNoAxeViolations,
    }) => {
      const summary = page.locator('.govuk-error-summary');
      await expect(summary).toBeFocused();
      await expect(summary.getByRole('link')).toHaveText([DECLARATION_ERROR]);
      await expect(page.locator('form .govuk-error-message')).toHaveText(
        `Error: ${DECLARATION_ERROR}`,
      );
      await expect(page).toHaveTitle(
        'Error: Check your answers – Apply for a beekeeping licence',
      );
      await expectNoAxeViolations();
    });

    test('moves focus to the declaration from the summary link', async ({
      page,
    }) => {
      await page
        .locator('.govuk-error-summary')
        .getByRole('link', { name: DECLARATION_ERROR })
        .click();

      await expect(page.locator('#declaration')).toBeFocused();
    });
  });

  test('sending the application shows the confirmation with a reference number', async ({
    page,
    expectNoAxeViolations,
  }) => {
    await acceptAndSend(page);

    const panel = page.locator('.govuk-panel--confirmation');
    await expect(
      panel.getByRole('heading', { level: 1, name: 'Application submitted' }),
    ).toBeVisible();
    await expect(panel.locator('.govuk-panel__body strong')).toHaveText(
      /^BKL-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/,
    );
    await expect(page).toHaveURL(
      (url) => url.pathname === '/apply/confirmation',
    );
    await expect(page).toHaveTitle(
      'Application submitted – Apply for a beekeeping licence',
    );
    await expectNoAxeViolations();
  });
});

test.describe('Application submitted', () => {
  test('walks from the start page to the confirmation page', async ({
    page,
  }) => {
    await submitApplication(page);

    await expect(page.locator('.govuk-panel__body')).toContainText(
      'Your reference number',
    );
  });

  test('keeps the reference number after a reload', async ({ page }) => {
    await submitApplication(page);
    const reference = await page
      .locator('.govuk-panel__body strong')
      .textContent();

    await page.reload();

    await expect(page.locator('.govuk-panel__body strong')).toHaveText(
      reference ?? '',
    );
  });

  test('starts a new application from "Apply for another apiary"', async ({
    page,
  }) => {
    await submitApplication(page);

    const link = page.getByRole('button', { name: 'Apply for another apiary' });
    await expect(link).toHaveAttribute('href', '/apply');
    await link.click();

    await expect(
      page.getByText('You have completed 0 of 4 sections.'),
    ).toBeVisible();
  });

  test('leads back from check answers to the task list once sent', async ({
    page,
  }) => {
    await submitApplication(page);

    await page.goBack();

    await expect(page).toHaveURL((url) => url.pathname === '/apply');
    await expect(
      page.getByText('You have completed 0 of 4 sections.'),
    ).toBeVisible();
  });
});

test.describe('Opened directly in a new session', () => {
  test('the confirmation page leads to the start page', async ({ page }) => {
    await page.goto('/apply/confirmation');

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Apply for a beekeeping licence',
      }),
    ).toBeVisible();
    await expect(page).toHaveURL((url) => url.pathname === '/');
  });

  test('the check-answers page leads to the task list', async ({ page }) => {
    await page.goto('/apply/check-answers');

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Your beekeeping licence application',
      }),
    ).toBeVisible();
    await expect(page).toHaveURL((url) => url.pathname === '/apply');
  });
});
