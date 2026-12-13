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
      const { violations } = await new AxeBuilder({ page }).analyze();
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
