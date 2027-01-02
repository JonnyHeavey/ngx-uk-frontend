import AxeBuilder from '@axe-core/playwright';
import { test as base, expect } from '@playwright/test';

export { expect };

type ServiceFixtures = {
  /**
   * Runs every axe-core rule on the whole page as it stands and fails the test
   * on any violation. Call it on each page a test visits, after the page has
   * reached the state under test.
   */
  expectNoAxeViolations: () => Promise<void>;
};

/**
 * The Playwright `test` for the fake service. Import `test` and `expect` from
 * here, not from `@playwright/test`, so every spec has the axe check.
 */
export const test = base.extend<ServiceFixtures>({
  expectNoAxeViolations: async ({ page }, use) => {
    await use(async () => {
      const { violations: found } = await new AxeBuilder({ page }).analyze();
      // The GOV.UK page template puts the cookie banner before the skip link.
      // axe counts an in-page link as a skip link only before the first link
      // to another page, and the banner's "View cookies" link comes first, so
      // axe reports the skip link as content outside a landmark. Only that one
      // node is ignored, and only with the banner showing.
      const bannerShowing = await page.locator('.govuk-cookie-banner').count();
      const violations = found
        .map((violation) => ({
          ...violation,
          nodes: violation.nodes.filter(
            (node) =>
              !(
                bannerShowing > 0 &&
                violation.id === 'region' &&
                node.target.join(' ') === 'ngx-govuk-skip-link'
              ),
          ),
        }))
        .filter((violation) => violation.nodes.length > 0);
      const summary = violations.map(
        (violation) =>
          `${violation.id}: ${violation.help} (${violation.nodes
            .map((node) => node.target.join(' '))
            .join(', ')})`,
      );
      expect(summary, `axe violations on ${page.url()}`).toEqual([]);
    });
  },
});
