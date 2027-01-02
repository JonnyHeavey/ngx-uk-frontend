import type { Page } from '@playwright/test';
import { openTask, openTaskList, saveAndContinue } from './journey';
import { expect, test } from './test';

/** One error a question page shows, and the input its summary link focuses. */
export interface ExpectedError {
  readonly message: string;
  readonly fieldId: string;
}

/**
 * The checks every question page passes when submitted with no answers: a
 * focused error summary that lists each error, links that move focus to each
 * field, each field's own message, and no axe violations. Call it inside a
 * `test.describe` whose `beforeEach` opens the page.
 */
export function describeEmptySubmit(
  pageTitle: string,
  errors: readonly ExpectedError[],
): void {
  test.describe('submitted with no answers', () => {
    test.beforeEach(async ({ page }) => {
      await saveAndContinue(page);
    });

    test('lists every error in a summary that has focus', async ({ page }) => {
      const summary = page.locator('.govuk-error-summary');
      await expect(summary).toBeFocused();
      await expect(summary.getByRole('link')).toHaveText(
        errors.map(({ message }) => message),
      );
      await expect(page).toHaveTitle(
        `Error: ${pageTitle} – Apply for a beekeeping licence`,
      );
    });

    test('shows each field its own message', async ({ page }) => {
      await expect(page.locator('form .govuk-error-message')).toHaveText(
        errors.map(({ message }) => `Error: ${message}`),
      );
    });

    for (const { message, fieldId } of errors) {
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
  });
}

/** Opens a question page from the task list in a new session. */
export async function openFromTaskList(
  page: Page,
  task: string,
  heading: string,
): Promise<void> {
  await openTaskList(page);
  await openTask(page, task, heading);
}
