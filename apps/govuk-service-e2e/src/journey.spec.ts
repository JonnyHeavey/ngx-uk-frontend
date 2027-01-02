import type { Page, TestInfo } from '@playwright/test';
import { mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import {
  acceptAndSend,
  answerAboutYou,
  chooseSitePlan,
  fillApiary,
  fillBees,
  openCheckAnswers,
  openTask,
  saveAndContinue,
  signIn,
} from './support/journey';
import { matchRoute, routeTablePaths } from './support/route-table';
import { expect, test } from './support/test';

/** The Playwright project that runs this journey at phone width. */
const PHONE_PROJECT = 'phone';

/** The folder that holds one run's journey screenshots for a project. */
function journeyScreenshotFolder(testInfo: TestInfo): string {
  return join(
    testInfo.project.outputDir,
    '..',
    'journey-screenshots',
    testInfo.project.name,
  );
}

/**
 * Walks one visitor through the whole service. At each page it checks the
 * page is the route the walk expects, runs axe, and saves a full-page
 * screenshot under a fixed name. The routes it checked are compared with the
 * app's route table at the end, so a route added later fails this test until
 * the walk visits it.
 */
class JourneyRecorder {
  readonly checkedRoutes = new Set<string>();
  private readonly routePaths = routeTablePaths();
  private readonly folder: string;

  constructor(
    readonly page: Page,
    readonly testInfo: TestInfo,
    private readonly expectNoAxeViolations: () => Promise<void>,
  ) {
    this.folder = journeyScreenshotFolder(testInfo);
    rmSync(this.folder, { recursive: true, force: true });
    mkdirSync(this.folder, { recursive: true });
  }

  /**
   * Checks that the page shows `route`, has one `<main>` and one `<h1>`, runs
   * axe on it and saves its screenshot.
   */
  async checkPage(route: string, screenshotName: string): Promise<void> {
    await expect(this.page).toHaveURL(
      (url) => matchRoute(this.routePaths, url.pathname) === route,
    );
    await expect(this.page.locator('main')).toHaveCount(1);
    await expect(this.page.locator('h1')).toHaveCount(1);
    await this.expectNoAxeViolations();
    this.checkedRoutes.add(route);
    await this.screenshot(screenshotName);
  }

  /** Saves a full-page screenshot as `{name}.png` and attaches it to the report. */
  async screenshot(name: string): Promise<void> {
    const path = join(this.folder, `${name}.png`);
    // The pointer rests where the last click left it; move it off the page
    // content so no link or row shows its hover style.
    await this.page.mouse.move(0, 0);
    await this.page.screenshot({ path, fullPage: true, scale: 'css' });
    await this.testInfo.attach(name, { path, contentType: 'image/png' });
  }

  expectEveryRouteChecked(): void {
    expect(
      [...this.checkedRoutes].sort(),
      'routes the journey ran axe on, against the routes in app.routes.ts',
    ).toEqual([...this.routePaths].sort());
  }
}

async function expectHeading(page: Page, name: string): Promise<void> {
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
}

/**
 * Follows a service navigation item. At phone width it first opens the menu
 * with the "Menu" button, as the menu closes again once a navigation item is
 * followed, and checks that it has closed on the new page. With
 * `menuScreenshot`, it saves a screenshot of the open menu at phone width.
 */
async function openNavigationItem(
  journey: JourneyRecorder,
  name: string,
  menuScreenshot?: string,
): Promise<void> {
  const { page, testInfo } = journey;
  const navigation = page.getByRole('navigation', { name: 'Menu' });
  if (testInfo.project.name === PHONE_PROJECT) {
    const menu = navigation.getByRole('button', { name: 'Menu' });
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    await expect(navigation.getByRole('list')).toBeVisible();
    if (menuScreenshot) await journey.screenshot(menuScreenshot);
  }
  await navigation.getByRole('link', { name }).click();
  if (testInfo.project.name === PHONE_PROJECT) {
    await expect(
      navigation.getByRole('button', { name: 'Menu' }),
    ).toHaveAttribute('aria-expanded', 'false');
  }
}

test('a visitor applies, finds the application in their list and uses every page of the service', async ({
  page,
  expectNoAxeViolations,
}, testInfo) => {
  test.setTimeout(180_000);
  const journey = new JourneyRecorder(page, testInfo, expectNoAxeViolations);

  await test.step('start page and cookie banner', async () => {
    await page.goto('/');
    await expectHeading(page, 'Apply for a beekeeping licence');
    await expect(
      page.getByRole('button', { name: 'Accept analytics cookies' }),
    ).toBeVisible();
    await journey.checkPage('', '01-start-page-cookie-banner');

    await page
      .getByRole('button', { name: 'Accept analytics cookies' })
      .click();
    await page.getByRole('button', { name: 'Hide cookie message' }).click();
    await journey.checkPage('', '02-start-page');
  });

  await test.step('task list and question pages', async () => {
    await page.getByRole('button', { name: 'Start now' }).click();
    await expectHeading(page, 'Your beekeeping licence application');
    await journey.checkPage('apply', '03-task-list');

    await openTask(page, 'About you', 'About you');
    await saveAndContinue(page);
    await expect(page.locator('.govuk-error-summary')).toBeFocused();
    await journey.checkPage('apply/about-you', '04-about-you-errors');
    await answerAboutYou(page);

    await openTask(page, 'Your apiary', 'Your apiary');
    await fillApiary(page);
    await journey.checkPage('apply/apiary', '05-apiary');
    await saveAndContinue(page);

    await openTask(page, 'Your bees', 'Your bees');
    await fillBees(page);
    await journey.checkPage('apply/bees', '06-bees');
    await saveAndContinue(page);

    await openTask(page, 'Site plan', 'Upload a site plan');
    await chooseSitePlan(page);
    await journey.checkPage('apply/documents', '07-documents');
    await saveAndContinue(page);

    await expectHeading(page, 'Your beekeeping licence application');
    await journey.checkPage('apply', '08-task-list-completed');
  });

  await test.step('check answers and change each section', async () => {
    await openCheckAnswers(page);
    await journey.checkPage('apply/check-answers', '09-check-answers');

    for (const [card, route, heading, screenshotName] of [
      [
        'About you',
        'apply/about-you/change',
        'About you',
        '10-change-about-you',
      ],
      ['Your apiary', 'apply/apiary/change', 'Your apiary', '11-change-apiary'],
      ['Your bees', 'apply/bees/change', 'Your bees', '12-change-bees'],
      [
        'Site plan',
        'apply/documents/change',
        'Upload a site plan',
        '13-change-documents',
      ],
    ]) {
      await page
        .locator('.govuk-summary-card', { hasText: card })
        .getByRole('link', { name: /^Change/ })
        .first()
        .click();
      await expectHeading(page, heading);
      await journey.checkPage(route, screenshotName);
      await saveAndContinue(page);
      await expectHeading(
        page,
        'Check your answers before sending your application',
      );
    }
  });

  let reference = '';

  await test.step('send the application', async () => {
    await acceptAndSend(page);
    await expectHeading(page, 'Application submitted');
    reference =
      (await page.locator('.govuk-panel__body strong').textContent()) ?? '';
    expect(reference).toMatch(/^BKL-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
    await journey.checkPage('apply/confirmation', '14-confirmation');
  });

  await test.step('sign in and find the application in the list', async () => {
    await openNavigationItem(
      journey,
      'Your applications',
      '15-navigation-menu',
    );
    await expectHeading(page, 'Sign in to see your applications');
    await journey.checkPage('sign-in', '16-sign-in');

    await signIn(page);
    await expect(page.locator('tbody .govuk-table__row th').first()).toHaveText(
      reference,
    );
    await journey.checkPage('applications', '17-applications');

    await page.getByRole('link', { name: reference }).click();
    await expectHeading(page, reference);
    await expect(page.locator('main .govuk-tag').first()).toHaveText(
      'Submitted',
    );
    await journey.checkPage('applications/:reference', '18-application');
  });

  await test.step('withdraw the application', async () => {
    await page
      .getByRole('link', { name: `Withdraw application ${reference}` })
      .click();
    await expectHeading(
      page,
      `Are you sure you want to withdraw application ${reference}?`,
    );
    await journey.checkPage(
      'applications/:reference/withdraw',
      '19-withdraw-application',
    );

    await page.getByRole('button', { name: 'Withdraw application' }).click();
    await expectHeading(page, reference);
    await expect(page.locator('main .govuk-tag').first()).toHaveText(
      'Withdrawn',
    );
  });

  await test.step('guidance, cookies and page not found', async () => {
    await openNavigationItem(journey, 'Guidance');
    await expectHeading(page, 'Keeping bees: guidance');
    await page
      .getByRole('button', { name: /Checking your bees for disease/ })
      .click();
    await journey.checkPage('guidance', '20-guidance');

    await page
      .getByRole('contentinfo')
      .getByRole('link', { name: 'Cookies' })
      .click();
    await expectHeading(page, 'Cookies');
    await expect(page.getByRole('radio', { name: 'Yes' })).toBeChecked();
    await page.getByRole('radio', { name: 'No' }).check();
    await page.getByRole('button', { name: 'Save cookie settings' }).click();
    await expect(
      page.locator('.govuk-notification-banner--success'),
    ).toBeFocused();
    await journey.checkPage('cookies', '21-cookies-saved');

    await page.goto('/no-such-page');
    await expectHeading(page, 'Page not found');
    await journey.checkPage('**', '22-page-not-found');
  });

  journey.expectEveryRouteChecked();
});
