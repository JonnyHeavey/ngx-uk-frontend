import { expect, test } from './support/test';

test.describe('Skip link on a page other than the start page', () => {
  test('keeps the user on the page and moves focus to the main content', async ({
    page,
    expectNoAxeViolations,
  }) => {
    await page.goto('/no-such-page');
    const heading = page.getByRole('heading', {
      level: 1,
      name: 'Page not found',
    });
    await expect(heading).toBeVisible();

    await page.keyboard.press('Tab');
    await expect(
      page.getByRole('link', { name: 'Skip to main content' }),
    ).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(page.locator('main')).toBeFocused();
    expect(new URL(page.url()).pathname).toBe('/no-such-page');
    await expect(heading).toBeVisible();
    await expectNoAxeViolations();
  });
});

test.describe('Cookie message', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Apply for a beekeeping licence',
      }),
    ).toBeVisible();
  });

  for (const { button, message } of [
    {
      button: 'Accept analytics cookies',
      message: "You've accepted additional cookies.",
    },
    {
      button: 'Reject analytics cookies',
      message: "You've rejected additional cookies.",
    },
  ]) {
    test(`confirms the choice after "${button}"`, async ({
      page,
      expectNoAxeViolations,
    }) => {
      await page.getByRole('button', { name: button }).click();

      await expect(page.getByRole('alert')).toContainText(message);
      await expectNoAxeViolations();

      await page.getByRole('button', { name: 'Hide cookie message' }).click();
      await expect(
        page.getByRole('region', {
          name: 'Cookies on Apply for a beekeeping licence',
        }),
      ).toHaveCount(0);
    });
  }
});
