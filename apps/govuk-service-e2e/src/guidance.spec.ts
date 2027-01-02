import { expect, test } from './support/test';

test.describe('Guidance page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/guidance');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Keeping bees: guidance' }),
    ).toBeVisible();
  });

  test('has no axe violations', async ({ expectNoAxeViolations }) => {
    await expectNoAxeViolations();
  });

  test('opens every section with "Show all sections"', async ({
    page,
    expectNoAxeViolations,
  }) => {
    await page.getByRole('button', { name: 'Show all sections' }).click();

    await expect(
      page.getByText('You must tell a bee inspector straight away'),
    ).toBeVisible();
    await expectNoAxeViolations();
  });

  test('the breadcrumb leads to the start page', async ({ page }) => {
    await page
      .getByRole('navigation', { name: 'Breadcrumb' })
      .getByRole('link', { name: 'Home' })
      .click();

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Apply for a beekeeping licence',
      }),
    ).toBeVisible();
  });
});
