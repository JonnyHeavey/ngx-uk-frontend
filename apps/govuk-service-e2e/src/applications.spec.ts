import type { Page } from '@playwright/test';
import { openApplications, signIn, submitApplication } from './support/journey';
import { expect, test } from './support/test';

/** The references in the table, in the order it shows them. */
function references(page: Page) {
  return page.locator('tbody .govuk-table__row th');
}

const FIRST_PAGE = [
  'BKL-DEMO-8923',
  'BKL-DEMO-7892',
  'BKL-DEMO-6789',
  'BKL-DEMO-5678',
  'BKL-DEMO-4567',
];
const SECOND_PAGE = ['BKL-DEMO-3456', 'BKL-DEMO-2345'];

test.describe('Sign in', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/applications');
  });

  test('opening the list while signed out leads to the sign-in page', async ({
    page,
    expectNoAxeViolations,
  }) => {
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Sign in to see your applications',
      }),
    ).toBeVisible();
    await expect(page).toHaveURL((url) => url.pathname === '/sign-in');
    await expect(page).toHaveTitle('Sign in – Apply for a beekeeping licence');
    await expectNoAxeViolations();
  });

  test.describe('submitted with no answers', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByRole('button', { name: 'Sign in' }).click();
    });

    test('lists both errors in a summary that has focus', async ({
      page,
      expectNoAxeViolations,
    }) => {
      const summary = page.locator('.govuk-error-summary');
      await expect(summary).toBeFocused();
      await expect(summary.getByRole('link')).toHaveText([
        'Enter your email address',
        'Enter your password',
      ]);
      await expect(page.locator('form .govuk-error-message')).toHaveText([
        'Error: Enter your email address',
        'Error: Enter your password',
      ]);
      await expectNoAxeViolations();
    });

    test('moves focus to the password from its summary link', async ({
      page,
    }) => {
      await page
        .locator('.govuk-error-summary')
        .getByRole('link', { name: 'Enter your password' })
        .click();

      await expect(page.locator('#password')).toBeFocused();
    });

    test('then opens the list once both are given', async ({ page }) => {
      await signIn(page);

      await expect(page).toHaveURL((url) => url.pathname === '/applications');
    });
  });
});

test.describe('Your applications', () => {
  test.beforeEach(async ({ page }) => {
    await openApplications(page);
  });

  test('lists the newest applications with their status', async ({
    page,
    expectNoAxeViolations,
  }) => {
    await expect(references(page)).toHaveText(FIRST_PAGE);
    await expect(
      page.locator('tbody .govuk-table__row').first().locator('.govuk-tag'),
    ).toHaveText('Submitted');
    await expect(page).toHaveTitle(
      'Your applications – Apply for a beekeeping licence',
    );
    await expectNoAxeViolations();
  });

  test('tabs switch with the arrow keys', async ({
    page,
    expectNoAxeViolations,
  }) => {
    const applicationsTab = page.getByRole('tab', { name: 'Applications' });
    const statusesTab = page.getByRole('tab', {
      name: 'What each status means',
    });
    await applicationsTab.focus();

    await page.keyboard.press('ArrowRight');

    await expect(statusesTab).toBeFocused();
    await expect(statusesTab).toHaveAttribute('aria-selected', 'true');
    await expect(
      page.getByRole('tabpanel', { name: 'What each status means' }),
    ).toBeVisible();
    await expect(page.locator('#applications')).toBeHidden();
    await expectNoAxeViolations();

    await page.keyboard.press('ArrowLeft');

    await expect(applicationsTab).toBeFocused();
    await expect(page.locator('#applications')).toBeVisible();
  });

  test('pagination changes the rows and the address', async ({
    page,
    expectNoAxeViolations,
  }) => {
    const pagination = page.getByRole('navigation', {
      name: 'Pages of applications',
    });

    await pagination.getByRole('link', { name: 'Next' }).click();

    await expect(references(page)).toHaveText(SECOND_PAGE);
    await expect(page).toHaveURL((url) => url.searchParams.get('page') === '2');
    await expect(
      pagination.getByRole('link', { name: 'Page 2' }),
    ).toHaveAttribute('aria-current', 'page');
    await expectNoAxeViolations();

    await pagination.getByRole('link', { name: 'Page 1' }).click();

    await expect(references(page)).toHaveText(FIRST_PAGE);
    await expect(page).toHaveURL((url) => url.searchParams.get('page') === '1');
  });

  test('a row opens the application, and its breadcrumb leads back', async ({
    page,
    expectNoAxeViolations,
  }) => {
    await page.getByRole('link', { name: 'BKL-DEMO-6789' }).click();

    await expect(
      page.getByRole('heading', { level: 1, name: 'BKL-DEMO-6789' }),
    ).toBeVisible();
    await expect(page).toHaveURL(
      (url) => url.pathname === '/applications/BKL-DEMO-6789',
    );
    await expect(page.locator('main .govuk-tag').first()).toHaveText(
      'In review',
    );
    await expect(page.locator('.govuk-summary-card__title')).toHaveText([
      'Application status',
      'About you',
      'Your apiary',
      'Your bees',
      'Site plan',
    ]);
    await expect(page).toHaveTitle(
      'Application BKL-DEMO-6789 – Apply for a beekeeping licence',
    );
    await expectNoAxeViolations();

    await page
      .getByRole('navigation', { name: 'Breadcrumb' })
      .getByRole('link', { name: 'Your applications' })
      .click();

    await expect(
      page.getByRole('heading', { level: 1, name: 'Your applications' }),
    ).toBeVisible();
    await expect(page).toHaveURL((url) => url.pathname === '/applications');
  });

  test.describe('withdrawing an application not decided yet', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByRole('link', { name: 'BKL-DEMO-6789' }).click();
      await page
        .getByRole('link', { name: 'Withdraw application BKL-DEMO-6789' })
        .click();
    });

    test('asks the user to confirm', async ({
      page,
      expectNoAxeViolations,
    }) => {
      await expect(
        page.getByRole('heading', {
          level: 1,
          name: 'Are you sure you want to withdraw application BKL-DEMO-6789?',
        }),
      ).toBeVisible();
      await expect(page).toHaveURL(
        (url) => url.pathname === '/applications/BKL-DEMO-6789/withdraw',
      );
      await expect(page).toHaveTitle(
        'Withdraw application BKL-DEMO-6789 – Apply for a beekeeping licence',
      );
      await expectNoAxeViolations();
    });

    test('shows it as withdrawn on its page and in the list once confirmed', async ({
      page,
      expectNoAxeViolations,
    }) => {
      await page.getByRole('button', { name: 'Withdraw application' }).click();

      await expect(
        page.getByRole('heading', { level: 1, name: 'BKL-DEMO-6789' }),
      ).toBeVisible();
      await expect(page.locator('main .govuk-tag').first()).toHaveText(
        'Withdrawn',
      );
      await expect(page.locator('.govuk-summary-card__actions')).toHaveCount(0);
      await expectNoAxeViolations();

      await page
        .getByRole('navigation', { name: 'Breadcrumb' })
        .getByRole('link', { name: 'Your applications' })
        .click();

      await expect(
        page
          .getByRole('row')
          .filter({ hasText: 'BKL-DEMO-6789' })
          .locator('.govuk-tag'),
      ).toHaveText('Withdrawn');
    });

    test('leaves it as it was after "Cancel"', async ({ page }) => {
      await page.getByRole('link', { name: 'Cancel' }).click();

      await expect(page).toHaveURL(
        (url) => url.pathname === '/applications/BKL-DEMO-6789',
      );
      await expect(page.locator('main .govuk-tag').first()).toHaveText(
        'In review',
      );
    });
  });

  test('offers no withdrawal for a decided application', async ({ page }) => {
    await page.getByRole('link', { name: 'BKL-DEMO-4567' }).click();

    await expect(page.locator('main .govuk-tag').first()).toHaveText(
      'Approved',
    );
    await expect(page.getByRole('link', { name: /^Withdraw/ })).toHaveCount(0);
  });

  test('keeps the user signed in after a reload', async ({ page }) => {
    await page.reload();

    await expect(
      page.getByRole('heading', { level: 1, name: 'Your applications' }),
    ).toBeVisible();
  });
});

test('an application the user sends joins the list first', async ({ page }) => {
  await submitApplication(page);
  const reference =
    (await page.locator('.govuk-panel__body strong').textContent()) ?? '';

  await page
    .getByRole('navigation', { name: 'Menu' })
    .getByRole('link', { name: 'Your applications' })
    .click();
  await signIn(page);

  await expect(references(page).first()).toHaveText(reference);
});

test('a user with no applications sees the empty message', async ({
  page,
  expectNoAxeViolations,
}) => {
  await page.goto('/sign-in');
  await page.evaluate(() =>
    sessionStorage.setItem(
      'beekeeping-licence-service',
      JSON.stringify({ version: 1, state: { submittedApplications: [] } }),
    ),
  );
  await page.reload();
  await signIn(page);

  await expect(
    page.getByText('You have not sent any applications.'),
  ).toBeVisible();
  await expect(page.locator('table')).toHaveCount(0);
  await expect(page.locator('.govuk-pagination')).toHaveCount(0);
  await expectNoAxeViolations();
});
