import {
  createCssSelectorFromNode,
  CssSelector,
  parseTemplate,
  SelectorMatcher,
  TmplAstElement,
  TmplAstRecursiveVisitor,
  TmplAstTemplate,
  tmplAstVisitAll,
} from '@angular/compiler';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

/**
 * Proves that the service uses every component and directive of
 * `ngx-govuk-frontend`: the selectors are read from the library source, so
 * one added to the library fails this spec until a page of the service uses it.
 */

const WORKSPACE_ROOT = resolve(__dirname, '../../../..');
const LIBRARY_ROOT = join(WORKSPACE_ROOT, 'libs/ngx-govuk-frontend');
const APP_ROOT = __dirname;

/**
 * Library selectors with no place in this service where a real service would
 * use them. Each is reported to the engineer; using it on a page fails the
 * spec until it is taken off this list.
 */
const WITHOUT_A_HOME: ReadonlyMap<string, string> = new Map([
  [
    'ngx-govuk-summary-list-card-actions',
    'Card actions act on a whole card, such as removing one of several ' +
      'repeated items. The service has no repeated items, and each answer ' +
      'row already has its own "Change" link.',
  ],
]);

function filesUnder(
  directory: string,
  keep: (path: string) => boolean,
): string[] {
  return readdirSync(directory, { recursive: true, encoding: 'utf8' })
    .map((path) => join(directory, path))
    .filter(keep);
}

/** The library's component and directive files, without specs or stories. */
function librarySourceFiles(): string[] {
  return filesUnder(
    LIBRARY_ROOT,
    (path) =>
      /\/src\/lib\/.*\.(component|directive)\.ts$/.test(path) &&
      !path.includes('/node_modules/'),
  );
}

/** The `selector` of an Angular class decorator in the file, or `null` when it has none. */
function selectorIn(file: string): string | null {
  const match = /\bselector:\s*(['"`])([^'"`]+)\1/.exec(
    readFileSync(file, 'utf8'),
  );
  return match?.[2] ?? null;
}

/** Every element and `ng-template` in the template, as a selector matcher reads them. */
function templateNodes(template: string, url: string): CssSelector[] {
  const parsed = parseTemplate(template, url);
  if (parsed.errors?.length) {
    throw new Error(`${url} does not parse: ${parsed.errors.join('; ')}`);
  }
  const nodes: CssSelector[] = [];
  tmplAstVisitAll(
    new (class extends TmplAstRecursiveVisitor {
      override visitElement(element: TmplAstElement): void {
        nodes.push(createCssSelectorFromNode(element));
        super.visitElement(element);
      }
      override visitTemplate(template: TmplAstTemplate): void {
        nodes.push(createCssSelectorFromNode(template));
        super.visitTemplate(template);
      }
    })(),
    parsed.nodes,
  );
  return nodes;
}

/** The selectors that match one or more of the nodes. */
function matchedSelectors(
  selectors: readonly string[],
  nodes: readonly CssSelector[],
): Set<string> {
  const matcher = new SelectorMatcher<string>();
  for (const selector of selectors) {
    matcher.addSelectables(CssSelector.parse(selector), selector);
  }
  const matched = new Set<string>();
  for (const node of nodes) {
    matcher.match(node, (_selector, selector) => matched.add(selector));
  }
  return matched;
}

/** The selectors that the template uses. */
function matchIn(template: string, selectors: readonly string[]): Set<string> {
  return matchedSelectors(selectors, templateNodes(template, 'test.html'));
}

/** Every element and `ng-template` in the templates of the service. */
function appTemplateNodes(): CssSelector[] {
  return filesUnder(APP_ROOT, (path) => path.endsWith('.html')).flatMap(
    (file) => templateNodes(readFileSync(file, 'utf8'), file),
  );
}

describe('ngx-govuk-frontend components in the service', () => {
  const files = librarySourceFiles();
  const selectors = files
    .map(selectorIn)
    .filter((selector): selector is string => selector !== null);
  const used = matchedSelectors(selectors, appTemplateNodes());

  it('reads a selector from every component and directive file of the library', () => {
    const withoutSelector = files
      .filter((file) => selectorIn(file) === null)
      .map((file) => relative(WORKSPACE_ROOT, file));

    expect(withoutSelector).toEqual([]);
    expect(selectors).toEqual(
      expect.arrayContaining([
        'ngx-govuk-button',
        'ngx-govuk-footer-navigation-item',
        '[ngxGovUkSummaryListValue]',
      ]),
    );
  });

  it('uses every library selector in a template of the service', () => {
    const missing = selectors.filter(
      (selector) => !used.has(selector) && !WITHOUT_A_HOME.has(selector),
    );

    expect(missing).toEqual([]);
  });

  it('lists as without a home only library selectors the service does not use', () => {
    const stale = [...WITHOUT_A_HOME.keys()].filter(
      (selector) => !selectors.includes(selector) || used.has(selector),
    );

    expect(stale).toEqual([]);
  });
});

describe('matchIn', () => {
  it.each([
    ['an element', ['ngx-govuk-x'], '<ngx-govuk-x />'],
    [
      'an attribute on an ng-template',
      ['[ngxGovUkX]'],
      '<ng-template ngxGovUkX></ng-template>',
    ],
    [
      'an element inside control flow',
      ['ngx-govuk-x'],
      '@if (a) { @for (b of c; track b) { <ngx-govuk-x /> } }',
    ],
  ])('finds %s', (_case, selectors, template) => {
    expect([...matchIn(template, selectors)]).toEqual(selectors);
  });

  it.each([
    ['a comment', '<!-- <ngx-govuk-x /> -->'],
    ['text', '<p>ngx-govuk-x</p>'],
    ['an element whose name starts with the selector', '<ngx-govuk-xs />'],
  ])('does not count %s', (_case, template) => {
    expect([...matchIn(template, ['ngx-govuk-x'])]).toEqual([]);
  });
});
