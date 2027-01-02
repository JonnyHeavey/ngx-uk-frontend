import { configureAxe, toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

/**
 * axe-core as the component specs run it. The `region` rule is off because a
 * spec renders one component, not a page with landmarks; the fake service's
 * browser checks run every rule on whole pages.
 */
const axe = configureAxe({
  rules: {
    region: { enabled: false },
  },
});

/**
 * Fails the spec when axe-core finds an accessibility violation in `element`.
 *
 * Use it in the spec of every `ngx-govuk-frontend` component, on the rendered
 * fixture: `await expectNoAxeViolations(fixture.nativeElement)`. jsdom has no
 * layout, so rules that need one (colour contrast) cannot fail here.
 */
export async function expectNoAxeViolations(element: Element): Promise<void> {
  expect(await axe(element)).toHaveNoViolations();
}
