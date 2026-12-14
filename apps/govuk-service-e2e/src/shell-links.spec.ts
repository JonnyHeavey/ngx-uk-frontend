import { expect, test } from './support/test';

/** Where the links of the page template sit: header, service navigation and footer. */
const LINK_AREAS = 'header, .govuk-service-navigation, footer';

test('every service link in the header, navigation and footer opens a page', async ({
  page,
  baseURL,
}) => {
  await page.goto('/');
  await expect(page.locator('h1')).toBeVisible();

  const hrefs = await page
    .locator(LINK_AREAS)
    .locator('a[href]')
    .evaluateAll((links) =>
      links.map((link) => (link as HTMLAnchorElement).href),
    );
  const serviceAddresses = [
    ...new Set(hrefs.filter((href) => new URL(href).origin === baseURL)),
  ];

  expect(serviceAddresses.map((href) => new URL(href).pathname)).toEqual(
    expect.arrayContaining(['/', '/applications', '/guidance', '/cookies']),
  );
  for (const address of serviceAddresses) {
    await page.goto(address);
    const heading = page.locator('h1');
    await expect(heading, address).toBeVisible();
    await expect(heading, address).not.toHaveText('Page not found');
  }
});
