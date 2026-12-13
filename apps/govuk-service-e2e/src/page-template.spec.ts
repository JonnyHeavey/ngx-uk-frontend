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
    await expect(page).toHaveURL((url) => url.pathname === '/no-such-page');
    await expect(heading).toBeVisible();
    await expectNoAxeViolations();
  });
});
