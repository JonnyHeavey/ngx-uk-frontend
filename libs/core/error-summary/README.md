# @ngx-uk-frontend/core/error-summary

Secondary entry point of `@ngx-uk-frontend/core`: base directives for an error summary and its items. Import from `@ngx-uk-frontend/core/error-summary`. A design system library extends each base directive in a component with its own selector and template; see the [core README](../README.md).

## Exports

- `ErrorSummaryDirective`: Base for an error summary. After its first render it moves keyboard focus to the element in its template that has `tabindex="-1"`, or to the host element when there is none. Inputs: `title`.
- `ErrorSummaryItemDirective`: Base for one error in the summary: the message and the id of the field it links to. Inputs: `text`, `targetId`.
