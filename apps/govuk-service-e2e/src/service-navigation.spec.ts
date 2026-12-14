import type { Locator, Page } from '@playwright/test';
import {
  openApplications,
  openTaskList,
  submitApplication,
} from './support/journey';
import { expect, test } from './support/test';

/** The link of a service navigation item. */
function item(page: Page, name: string): Locator {
  return page
    .locator('.govuk-service-navigation__item')
    .filter({ hasText: name })
    .getByRole('link');
}

/** Expects the navigation to mark exactly the one item, the way `aria-current` says. */
async function expectMarked(
  page: Page,
  marked: string,
  current: 'page' | 'true',
): Promise<void> {
  for (const name of ['Apply', 'Your applications', 'Guidance']) {
    const link = item(page, name);
    if (name === marked) {
      await expect(link).toHaveAttribute('aria-current', current);
      await expect(link.locator('..')).toHaveClass(
        /govuk-service-navigation__item--active/,
      );
      await expect(
        link.locator('strong.govuk-service-navigation__active-fallback'),
      ).toHaveText(name);
    } else {
      await expect(link).not.toHaveAttribute('aria-current');
      await expect(link.locator('..')).not.toHaveClass(
        /govuk-service-navigation__item--active/,
      );
    }
  }
}

test.describe('The service navigation marks where the user is', () => {
  test('the start page is the current page of Apply', async ({
    page,
    expectNoAxeViolations,
  }) => {
    await page.goto('/');
    await expectMarked(page, 'Apply', 'page');
    await expectNoAxeViolations();
  });

  test('the application pages are in the Apply section', async ({
    page,
    expectNoAxeViolations,
  }) => {
    await openTaskList(page);
    await expectMarked(page, 'Apply', 'true');

    await page.getByRole('link', { name: 'About you' }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'About you' }),
    ).toBeVisible();
    await expectMarked(page, 'Apply', 'true');
    await expectNoAxeViolations();
  });

  test('the confirmation page is in the Apply section', async ({
    page,
    expectNoAxeViolations,
  }) => {
    await submitApplication(page);
    await expectMarked(page, 'Apply', 'true');
    await expectNoAxeViolations();
  });

  test('the list is the current page of Your applications, on any page of it', async ({
    page,
    expectNoAxeViolations,
  }) => {
    await openApplications(page);
    await expectMarked(page, 'Your applications', 'page');

    await page
      .getByRole('navigation', { name: 'Pages of applications' })
      .getByRole('link', { name: 'Next' })
      .click();
    await expect(page).toHaveURL((url) => url.searchParams.get('page') === '2');
    await expectMarked(page, 'Your applications', 'page');
    await expectNoAxeViolations();
  });

  test('one application is in the Your applications section', async ({
    page,
    expectNoAxeViolations,
  }) => {
    await openApplications(page);
    await page.goto('/applications/BKL-DEMO-2345');
    await expect(page.locator('h1')).toBeVisible();
    await expectMarked(page, 'Your applications', 'true');
    await expectNoAxeViolations();
  });

  test('the guidance page is the current page of Guidance', async ({
    page,
    expectNoAxeViolations,
  }) => {
    await page.goto('/guidance');
    await expectMarked(page, 'Guidance', 'page');
    await expectNoAxeViolations();
  });

  test('the cookies page marks no item', async ({ page }) => {
    await page.goto('/cookies');
    await expect(
      page.locator('.govuk-service-navigation [aria-current]'),
    ).toHaveCount(0);
  });
});
