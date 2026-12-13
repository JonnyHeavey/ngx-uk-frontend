import { expect, test } from './support/test';

test.describe('Start page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // The app renders after the load event, once the first route has loaded.
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Apply for a beekeeping licence',
      }),
    ).toBeVisible();
  });

  test('has one main landmark and one level 1 heading', async ({ page }) => {
    await expect(page.locator('main')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveCount(1);
  });

  test('puts the skip link first in the tab order', async ({ page }) => {
    await page.keyboard.press('Tab');

    await expect(
      page.getByRole('link', { name: 'Skip to main content' }),
    ).toBeFocused();
  });

  test('says the service is a demonstration', async ({ page }) => {
    await expect(page.locator('.govuk-phase-banner')).toContainText(
      'This is a demonstration service, not a real government service.',
    );
  });

  test('has no axe violations', async ({ expectNoAxeViolations }) => {
    await expectNoAxeViolations();
  });
});

test.describe('Unknown address', () => {
  for (const address of ['/no-such-page', '/forms']) {
    test(`${address} shows the page not found page`, async ({
      page,
      expectNoAxeViolations,
    }) => {
      await page.goto(address);

      await expect(
        page.getByRole('heading', { level: 1, name: 'Page not found' }),
      ).toBeVisible();
      await expect(page).toHaveTitle(
        'Page not found – Apply for a beekeeping licence',
      );
      await expectNoAxeViolations();
    });
  }
});
