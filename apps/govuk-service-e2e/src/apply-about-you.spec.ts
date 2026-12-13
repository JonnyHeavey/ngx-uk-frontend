import type { Page } from '@playwright/test';
import { expect, test } from './support/test';

const FIELD_ERRORS = [
  {
    message: 'Enter your full name',
    fieldId: 'full-name',
  },
  {
    message: 'Enter your email address',
    fieldId: 'email',
  },
  {
    message: 'Enter your date of birth',
    fieldId: 'date-of-birth-day',
  },
] as const;

async function openTaskList(page: Page): Promise<void> {
  await page.goto('/apply');
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'Your beekeeping licence application',
    }),
  ).toBeVisible();
}

async function openAboutYou(page: Page): Promise<void> {
  await openTaskList(page);
  await page.getByRole('link', { name: 'About you' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'About you' }),
  ).toBeVisible();
}

function taskRow(page: Page, task: string) {
  return page.locator('.govuk-task-list__item', { hasText: task });
}

test.describe('Task list', () => {
  test('lists the About you task as not yet started', async ({
    page,
    expectNoAxeViolations,
  }) => {
    await openTaskList(page);

    await expect(taskRow(page, 'About you')).toContainText('Not yet started');
    await expect(
      page.getByText('You have completed 0 of 1 section.'),
    ).toBeVisible();
    await expectNoAxeViolations();
  });

  test('is where a question page opened in a new session leads', async ({
    page,
  }) => {
    await page.goto('/apply/about-you');

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Your beekeeping licence application',
      }),
    ).toBeVisible();
    expect(new URL(page.url()).pathname).toBe('/apply');
  });

  test('opens from the start button', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Start now' }).click();

    await expect(page).toHaveURL(/\/apply$/);
  });
});

test.describe('About you', () => {
  test.beforeEach(async ({ page }) => {
    await openAboutYou(page);
  });

  test('has no axe violations', async ({ expectNoAxeViolations }) => {
    await expectNoAxeViolations();
  });

  test.describe('submitted with no answers', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByRole('button', { name: 'Save and continue' }).click();
    });

    test('lists one error per field in a summary that has focus', async ({
      page,
    }) => {
      const summary = page.locator('.govuk-error-summary');
      await expect(summary).toBeFocused();
      await expect(summary.getByRole('link')).toHaveText(
        FIELD_ERRORS.map(({ message }) => message),
      );
      await expect(page).toHaveTitle(
        'Error: About you – Apply for a beekeeping licence',
      );
    });

    test('shows each field its own message', async ({ page }) => {
      await expect(page.locator('#full-name-error')).toContainText(
        'Enter your full name',
      );
      await expect(page.locator('#email-error')).toContainText(
        'Enter your email address',
      );
      await expect(
        page
          .getByRole('group', { name: 'Date of birth' })
          .locator('.govuk-error-message'),
      ).toContainText('Enter your date of birth');
    });

    for (const { message, fieldId } of FIELD_ERRORS) {
      test(`moves focus to its field from the "${message}" link`, async ({
        page,
      }) => {
        await page
          .locator('.govuk-error-summary')
          .getByRole('link', { name: message })
          .click();

        await expect(page.locator(`#${fieldId}`)).toBeFocused();
      });
    }

    test('has no axe violations', async ({ expectNoAxeViolations }) => {
      await expectNoAxeViolations();
    });

    test('takes focus again on the next failed submit', async ({ page }) => {
      await page.getByLabel('Full name').fill('Ada Lovelace');
      await page.getByRole('button', { name: 'Save and continue' }).click();

      const summary = page.locator('.govuk-error-summary');
      await expect(summary).toBeFocused();
      await expect(summary.getByRole('link')).toHaveText([
        'Enter your email address',
        'Enter your date of birth',
      ]);
    });
  });

  test('links a partial date of birth to the first missing part', async ({
    page,
  }) => {
    await page.getByLabel('Day').fill('27');
    await page.getByRole('button', { name: 'Save and continue' }).click();

    const link = page.locator('.govuk-error-summary').getByRole('link', {
      name: 'Date of birth must include a month and year',
    });
    await link.click();
    await expect(page.locator('#date-of-birth-month')).toBeFocused();
  });

  test.describe('submitted with valid answers', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByLabel('Full name').fill('Ada Lovelace');
      await page.getByLabel('Email address').fill('ada@example.com');
      await page.getByLabel('Day').fill('10');
      await page.getByLabel('Month').fill('12');
      await page.getByLabel('Year').fill('1985');
      await page.getByRole('button', { name: 'Save and continue' }).click();
    });

    test('returns to the task list with the task completed', async ({
      page,
      expectNoAxeViolations,
    }) => {
      expect(new URL(page.url()).pathname).toBe('/apply');
      await expect(taskRow(page, 'About you')).toContainText('Completed');
      await expect(
        page.getByText('You have completed 1 of 1 section.'),
      ).toBeVisible();
      await expectNoAxeViolations();
    });

    test('keeps the answers after a reload', async ({ page }) => {
      await expect(taskRow(page, 'About you')).toContainText('Completed');
      await page.reload();
      await expect(taskRow(page, 'About you')).toContainText('Completed');

      await page.getByRole('link', { name: 'About you' }).click();
      await expect(page.getByLabel('Full name')).toHaveValue('Ada Lovelace');
      await expect(page.getByLabel('Email address')).toHaveValue(
        'ada@example.com',
      );
      await expect(page.getByLabel('Day')).toHaveValue('10');
      await expect(page.getByLabel('Month')).toHaveValue('12');
      await expect(page.getByLabel('Year')).toHaveValue('1985');
    });
  });
});
