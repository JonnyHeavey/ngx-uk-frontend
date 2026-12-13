import {
  chooseSitePlan,
  openTask,
  saveAndContinue,
  SITE_PLAN,
  taskRow,
} from './support/journey';
import { describeEmptySubmit, openFromTaskList } from './support/question-page';
import { expect, test } from './support/test';

test.describe('Upload a site plan', () => {
  test.beforeEach(async ({ page }) => {
    await openFromTaskList(page, 'Site plan', 'Upload a site plan');
  });

  test('has no axe violations', async ({ expectNoAxeViolations }) => {
    await expectNoAxeViolations();
  });

  describeEmptySubmit('Upload a site plan', [
    { message: 'Select a site plan', fieldId: 'site-plan' },
  ]);

  test('rejects a file of another type', async ({ page }) => {
    await page.getByLabel('Upload a file').setInputFiles({
      name: 'site-plan.docx',
      mimeType: 'application/octet-stream',
      buffer: Buffer.from('not a plan'),
    });
    await saveAndContinue(page);

    await expect(
      page.locator('.govuk-error-summary').getByRole('link'),
    ).toHaveText(['The selected file must be a PDF, JPG or PNG']);
  });

  test.describe('after a valid upload', () => {
    test.beforeEach(async ({ page }) => {
      await chooseSitePlan(page);
      await saveAndContinue(page);
    });

    test('completes the task', async ({ page }) => {
      await expect(page).toHaveURL((url) => url.pathname === '/apply');
      await expect(taskRow(page, 'Site plan')).toContainText('Completed');
    });

    test('holds the chosen file name, also after a reload', async ({
      page,
      expectNoAxeViolations,
    }) => {
      await page.reload();
      await openTask(page, 'Site plan', 'Upload a site plan');

      await expect(
        page.getByText(`You have uploaded ${SITE_PLAN.name}.`),
      ).toBeVisible();
      await expectNoAxeViolations();

      await saveAndContinue(page);
      await expect(taskRow(page, 'Site plan')).toContainText('Completed');
    });
  });
});
