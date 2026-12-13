import { fillApiary, saveAndContinue, taskRow } from './support/journey';
import { describeEmptySubmit, openFromTaskList } from './support/question-page';
import { expect, test } from './support/test';

test.describe('Your apiary', () => {
  test.beforeEach(async ({ page }) => {
    await openFromTaskList(page, 'Your apiary', 'Your apiary');
  });

  test('has no axe violations', async ({ expectNoAxeViolations }) => {
    await expectNoAxeViolations();
  });

  describeEmptySubmit('Your apiary', [
    {
      message: 'Enter the building and street of the apiary',
      fieldId: 'apiary-street',
    },
    { message: 'Enter the town or city of the apiary', fieldId: 'apiary-town' },
    { message: 'Enter the postcode of the apiary', fieldId: 'apiary-postcode' },
    { message: 'Select the region the apiary is in', fieldId: 'apiary-region' },
    { message: 'Select the type of apiary', fieldId: 'apiary-type' },
    { message: 'Enter the number of hives', fieldId: 'hive-count' },
  ]);

  test('says what is wrong with a postcode and a number of hives', async ({
    page,
  }) => {
    await fillApiary(page);
    await page.getByLabel('Postcode').fill('AB1');
    await page.getByLabel('How many hives are at the apiary?').fill('2.5');
    await saveAndContinue(page);

    await expect(
      page.locator('.govuk-error-summary').getByRole('link'),
    ).toHaveText([
      'Enter a real postcode',
      'Number of hives must be a whole number',
    ]);
  });

  test('keeps the Design System spacing between the address fields', async ({
    page,
  }) => {
    // A form group outside any fieldset keeps the stylesheet's bottom margin.
    const formGroupMargin = await page
      .locator('.govuk-form-group', { has: page.locator('#apiary-region') })
      .evaluate((group) => parseFloat(getComputedStyle(group).marginBottom));
    const gapBetween = async (fieldId: string, nextLabel: string) => {
      const fieldBottom = await page
        .locator(`#${fieldId}`)
        .evaluate((field) => field.getBoundingClientRect().bottom);
      const labelTop = await page
        .locator('label', { hasText: nextLabel })
        .evaluate((label) => label.getBoundingClientRect().top);
      return labelTop - fieldBottom;
    };

    expect(formGroupMargin).toBeGreaterThan(0);
    expect(await gapBetween('apiary-street', 'Town or city')).toBeCloseTo(
      formGroupMargin,
      0,
    );
    expect(await gapBetween('apiary-town', 'Postcode')).toBeCloseTo(
      formGroupMargin,
      0,
    );
  });

  test('completes the task with valid answers', async ({
    page,
    expectNoAxeViolations,
  }) => {
    await fillApiary(page);
    await expectNoAxeViolations();
    await saveAndContinue(page);

    await expect(page).toHaveURL((url) => url.pathname === '/apply');
    await expect(taskRow(page, 'Your apiary')).toContainText('Completed');
  });
});
