# @ngx-uk-frontend/core/summary-list

Secondary entry point of `@ngx-uk-frontend/core`: base directives for a summary list, its rows, actions and cards. Import from `@ngx-uk-frontend/core/summary-list`. A design system library extends each base directive in a component with its own selector and template; see the [core README](../README.md).

## Exports

- `SummaryListDirective`: Base for a summary list. Inputs: `noBorder`.
- `SummaryListItemDirective`: Base for one row: a key and a value. Inputs: `key`, `value`.
- `SummaryListValueDirective`: Base for an `<ng-template>` that holds a row's value; it exposes the template as `templateRef`.
- `SummaryListActionsDirective`: Base for the actions of a row.
- `SummaryListActionDirective`: Base for one action link. Inputs: `href`, `routerLink`, `visuallyHiddenText`.
- `SummaryListCardDirective`: Base for a summary card. Inputs: `title`.
- `SummaryListCardActionsDirective`: Base for the actions of a summary card.
