import { workspaceRoot } from '@nx/devkit';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';

const ROUTES_FILE = join(
  workspaceRoot,
  'apps/govuk-service/src/app/app.routes.ts',
);

/** The path that catches every address no other route matches. */
export const WILDCARD_PATH = '**';

/**
 * The `path` of every route in the service's `appRoutes`, in table order.
 *
 * The browser tests cannot import the route table, because it loads Angular,
 * so this reads the source file. An entry is either a route object with a
 * string `path`, or a spread of a call to a function in the same file whose
 * returned routes take their `path` from a parameter, as a plain parameter or
 * inside a template string. Any other form throws, so a route table this
 * cannot read fails the test that asks for it.
 */
export function routeTablePaths(): string[] {
  const source = ts.createSourceFile(
    ROUTES_FILE,
    readFileSync(ROUTES_FILE, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
  );
  return tableEntries(source).flatMap((entry) => entryPaths(source, entry));
}

/**
 * The route path that Angular's router picks for `pathname`: the first route
 * in the table whose segments match, a `:name` segment matching any one
 * segment, and `**` matching any address.
 */
export function matchRoute(
  routePaths: readonly string[],
  pathname: string,
): string | undefined {
  const segments = pathname.split('/').filter((segment) => segment !== '');
  return routePaths.find((routePath) => {
    if (routePath === WILDCARD_PATH) return true;
    const routeSegments = routePath === '' ? [] : routePath.split('/');
    return (
      routeSegments.length === segments.length &&
      routeSegments.every(
        (routeSegment, index) =>
          routeSegment.startsWith(':') || routeSegment === segments[index],
      )
    );
  });
}

function tableEntries(source: ts.SourceFile): readonly ts.Expression[] {
  for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      if (
        ts.isIdentifier(declaration.name) &&
        declaration.name.text === 'appRoutes' &&
        declaration.initializer &&
        ts.isArrayLiteralExpression(declaration.initializer)
      ) {
        return declaration.initializer.elements;
      }
    }
  }
  throw new Error(`No array literal named appRoutes in ${ROUTES_FILE}`);
}

function entryPaths(source: ts.SourceFile, entry: ts.Expression): string[] {
  if (ts.isObjectLiteralExpression(entry)) {
    return [pathOf(entry, (expression) => stringValue(source, expression))];
  }
  if (ts.isSpreadElement(entry) && ts.isCallExpression(entry.expression)) {
    return helperPaths(source, entry.expression);
  }
  throw unreadable(source, entry);
}

/** The paths of the routes a helper function in the same file returns for one call. */
function helperPaths(source: ts.SourceFile, call: ts.CallExpression): string[] {
  const helper = source.statements.find(
    (statement): statement is ts.FunctionDeclaration =>
      ts.isFunctionDeclaration(statement) &&
      ts.isIdentifier(call.expression) &&
      statement.name?.text === call.expression.text,
  );
  const returned = helper?.body?.statements.find(ts.isReturnStatement);
  if (
    !helper ||
    !returned?.expression ||
    !ts.isArrayLiteralExpression(returned.expression)
  ) {
    throw unreadable(source, call);
  }

  const argumentValues = new Map(
    helper.parameters.map((parameter, index) => {
      const argument = call.arguments[index];
      return [
        parameter.name.getText(source),
        argument && ts.isStringLiteralLike(argument) ? argument.text : null,
      ];
    }),
  );
  const parameterValue = (name: string): string => {
    const value = argumentValues.get(name);
    if (value === undefined || value === null) throw unreadable(source, call);
    return value;
  };

  return returned.expression.elements.map((element) => {
    if (!ts.isObjectLiteralExpression(element)) {
      throw unreadable(source, element);
    }
    return pathOf(element, (expression) => {
      if (ts.isIdentifier(expression)) return parameterValue(expression.text);
      if (ts.isTemplateExpression(expression)) {
        return expression.templateSpans.reduce((text, span) => {
          if (!ts.isIdentifier(span.expression)) {
            throw unreadable(source, expression);
          }
          return (
            text + parameterValue(span.expression.text) + span.literal.text
          );
        }, expression.head.text);
      }
      return stringValue(source, expression);
    });
  });
}

/** The value of a route object's `path`, read by `read`. */
function pathOf(
  route: ts.ObjectLiteralExpression,
  read: (expression: ts.Expression) => string,
): string {
  for (const property of route.properties) {
    if (
      ts.isPropertyAssignment(property) &&
      property.name.getText() === 'path'
    ) {
      return read(property.initializer);
    }
    if (
      ts.isShorthandPropertyAssignment(property) &&
      property.name.text === 'path'
    ) {
      return read(property.name);
    }
  }
  throw unreadable(route.getSourceFile(), route);
}

function stringValue(source: ts.SourceFile, expression: ts.Expression): string {
  if (ts.isStringLiteralLike(expression)) return expression.text;
  throw unreadable(source, expression);
}

function unreadable(source: ts.SourceFile, node: ts.Node): Error {
  const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
  return new Error(
    `Cannot read the route path at ${ROUTES_FILE}:${line + 1}: ${node.getText(source)}`,
  );
}
