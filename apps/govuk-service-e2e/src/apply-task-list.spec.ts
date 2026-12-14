import {
  answerAboutYou,
  completeEveryTask,
  fillApiary,
  fillBees,
  openTask,
  openTaskList,
  saveAndContinue,
  taskRow,
} from './support/journey';
import { expect, test } from './support/test';

test.describe('Check your answers on the task list', () => {
  test.beforeEach(async ({ page }) => {
    await openTaskList(page);
  });

  test('cannot start while a task is not completed', async ({ page }) => {
    await openTask(page, 'About you', 'About you');
    await answerAboutYou(page);
    await openTask(page, 'Your apiary', 'Your apiary');
    await fillApiary(page);
    await saveAndContinue(page);
    await openTask(page, 'Your bees', 'Your bees');
    await fillBees(page);
    await saveAndContinue(page);

    const row = taskRow(page, 'Check your answers');
    await expect(row).toContainText('Cannot start yet');
    await expect(row.getByRole('link')).toHaveCount(0);
    const status = row.locator('.govuk-task-list__status');
    await expect(status).toHaveClass(
      /\bgovuk-task-list__status--cannot-start-yet\b/,
    );
    // govuk-frontend 5.x shows the status in its secondary text colour, #505a5f.
    await expect(status).toHaveCSS('color', 'rgb(80, 90, 95)');
  });

  test('opens once every task is completed', async ({
    page,
    expectNoAxeViolations,
  }) => {
    await completeEveryTask(page);

    await expect(
      page.getByText('You have completed 4 of 4 sections.'),
    ).toBeVisible();
    const row = taskRow(page, 'Check your answers');
    await expect(row).toContainText('Not yet started');
    await expect(
      row.getByRole('link', { name: 'Check your answers' }),
    ).toHaveAttribute('href', '/apply/check-answers');
    await expectNoAxeViolations();
  });
});

test.describe('A question page opened in a new session', () => {
  for (const path of ['/apply/apiary', '/apply/bees', '/apply/documents']) {
    test(`${path} leads to the task list`, async ({ page }) => {
      await page.goto(path);

      await expect(
        page.getByRole('heading', {
          level: 1,
          name: 'Your beekeeping licence application',
        }),
      ).toBeVisible();
      await expect(page).toHaveURL((url) => url.pathname === '/apply');
    });
  }
});
