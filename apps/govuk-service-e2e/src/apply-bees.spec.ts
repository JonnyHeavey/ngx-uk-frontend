import { fillBees, saveAndContinue, taskRow } from './support/journey';
import { describeEmptySubmit, openFromTaskList } from './support/question-page';
import { expect, test } from './support/test';

test.describe('Your bees', () => {
  test.beforeEach(async ({ page }) => {
    await openFromTaskList(page, 'Your bees', 'Your bees');
  });

  test('has no axe violations', async ({ expectNoAxeViolations }) => {
    await expectNoAxeViolations();
  });

  describeEmptySubmit('Your bees', [
    { message: 'Select which bees you keep', fieldId: 'species-honey-bee' },
    { message: 'Select how long you have kept bees', fieldId: 'experience' },
    {
      message: 'Select yes if a bee inspector has visited your apiary',
      fieldId: 'has-been-inspected',
    },
  ]);

  test('keeps the Design System spacing between the checkboxes', async ({
    page,
  }) => {
    // govuk-frontend 5.x spaces checkboxes in a set by a 10px bottom margin
    // on every item but the last.
    const gaps = await page
      .getByRole('group', { name: 'Which bees do you keep?' })
      .locator('.govuk-checkboxes__item')
      .evaluateAll((items) =>
        items
          .slice(1)
          .map(
            (item, index) =>
              item.getBoundingClientRect().top -
              items[index].getBoundingClientRect().bottom,
          ),
      );

    expect(gaps.length).toBeGreaterThan(1);
    for (const gap of gaps) {
      expect(gap).toBeCloseTo(10, 0);
    }
  });

  test('asks what the inspector found when one has visited', async ({
    page,
  }) => {
    await fillBees(page);
    await page
      .getByLabel('If an inspector has visited, what did they find?')
      .fill('');
    await saveAndContinue(page);

    const link = page
      .locator('.govuk-error-summary')
      .getByRole('link', { name: 'Enter what the bee inspector found' });
    await link.click();
    await expect(page.locator('#inspection-details')).toBeFocused();
  });

  test('counts the characters left for what the inspector found', async ({
    page,
  }) => {
    await page
      .getByLabel('If an inspector has visited, what did they find?')
      .fill('No disease');

    await expect(page.locator('#inspection-details-info')).toHaveText(
      'You have 490 characters remaining',
    );
  });

  test('completes the task with valid answers', async ({
    page,
    expectNoAxeViolations,
  }) => {
    await fillBees(page);
    await expectNoAxeViolations();
    await saveAndContinue(page);

    await expect(page).toHaveURL((url) => url.pathname === '/apply');
    await expect(taskRow(page, 'Your bees')).toContainText('Completed');
  });
});
