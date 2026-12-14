import type { Page } from '@playwright/test';
import { expect, test } from './support/test';

const SERVICE_NAME = 'Apply for a beekeeping licence';

/** The cookie banner or its confirmation: both are a region with this name. */
function cookieMessage(page: Page) {
  return page.getByRole('region', { name: `Cookies on ${SERVICE_NAME}` });
}

async function openStartPage(page: Page): Promise<void> {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { level: 1, name: SERVICE_NAME }),
  ).toBeVisible();
}

async function expectCookiesPage(page: Page): Promise<void> {
  await expect(
    page.getByRole('heading', { level: 1, name: 'Cookies' }),
  ).toBeVisible();
  await expect(page).toHaveURL((url) => url.pathname === '/cookies');
  await expect(page).toHaveTitle(`Cookies – ${SERVICE_NAME}`);
}

test.describe('Cookie banner', () => {
  test.beforeEach(async ({ page }) => {
    await openStartPage(page);
  });

  for (const { button, message, radio } of [
    {
      button: 'Accept analytics cookies',
      message: "You've accepted additional cookies.",
      radio: 'Yes',
    },
    {
      button: 'Reject analytics cookies',
      message: "You've rejected additional cookies.",
      radio: 'No',
    },
  ]) {
    test.describe(`after "${button}"`, () => {
      test.beforeEach(async ({ page }) => {
        await page.getByRole('button', { name: button }).click();
      });

      test('replaces the banner with a confirmation of the choice', async ({
        page,
        expectNoAxeViolations,
      }) => {
        await expect(page.getByRole('alert')).toContainText(message);
        await expect(page.getByRole('button', { name: button })).toHaveCount(0);
        await expectNoAxeViolations();

        await page.getByRole('button', { name: 'Hide cookie message' }).click();
        await expect(cookieMessage(page)).toHaveCount(0);
      });

      test('shows neither the banner nor the confirmation after a reload', async ({
        page,
      }) => {
        await page.reload();

        await expect(
          page.getByRole('heading', { level: 1, name: SERVICE_NAME }),
        ).toBeVisible();
        await expect(cookieMessage(page)).toHaveCount(0);
      });

      test('"change your cookie settings" opens the cookies page with the choice selected', async ({
        page,
      }) => {
        await page
          .getByRole('link', { name: 'change your cookie settings' })
          .click();

        await expectCookiesPage(page);
        await expect(page.getByRole('radio', { name: radio })).toBeChecked();
        await expect(cookieMessage(page)).toHaveCount(0);
      });
    });
  }

  test('"View cookies" opens the cookies page', async ({
    page,
    expectNoAxeViolations,
  }) => {
    await page.getByRole('link', { name: 'View cookies' }).click();

    await expectCookiesPage(page);
    await expectNoAxeViolations();
  });

  test('the footer link opens the cookies page', async ({ page }) => {
    await page
      .getByRole('contentinfo')
      .getByRole('link', { name: 'Cookies' })
      .click();

    await expect(page).toHaveURL('/cookies');
    await expectCookiesPage(page);
  });
});

test.describe('Cookies page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/cookies');
    await expectCookiesPage(page);
  });

  test('selects No before the user answers', async ({
    page,
    expectNoAxeViolations,
  }) => {
    await expect(page.getByRole('radio', { name: 'No' })).toBeChecked();
    await expect(page.getByRole('table')).toContainText(
      'beekeeping-licence-service',
    );
    await expectNoAxeViolations();
  });

  test.describe('saving a choice', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByRole('radio', { name: 'Yes' }).check();
      await page.getByRole('button', { name: 'Save cookie settings' }).click();
    });

    test('shows a success banner and removes the cookie banner', async ({
      page,
      expectNoAxeViolations,
    }) => {
      const banner = page.getByRole('alert', { name: 'Success' });
      await expect(banner).toContainText("You've set your cookie preferences.");
      await expect(banner).toHaveClass(
        /\bgovuk-notification-banner--success\b/,
      );
      await expect(cookieMessage(page)).toHaveCount(0);
      await expectNoAxeViolations();
    });

    test('moves focus to the success banner, so it is read out', async ({
      page,
    }) => {
      await expect(page.getByRole('alert', { name: 'Success' })).toBeFocused();
    });

    test('keeps the choice after a reload, without the cookie banner', async ({
      page,
    }) => {
      await page.reload();

      await expectCookiesPage(page);
      await expect(page.getByRole('radio', { name: 'Yes' })).toBeChecked();
      await expect(cookieMessage(page)).toHaveCount(0);
      await expect(page.getByRole('alert', { name: 'Success' })).toHaveCount(0);
    });
  });
});
