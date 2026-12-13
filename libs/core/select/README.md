# @ngx-uk-frontend/core/select

Secondary entry point of `@ngx-uk-frontend/core`: base directive for a select. Import from `@ngx-uk-frontend/core/select`. A design system library extends each base directive in a component with its own selector and template; see the [core README](../README.md).

## Exports

- `SelectDirective`: Base for a select bound to a form control. It exposes the control state and the field ARIA as `controlState` and `fieldAria`. Inputs: `options`.
- `SelectOption`: One option of a select: `{ value: string; label: string }`.
