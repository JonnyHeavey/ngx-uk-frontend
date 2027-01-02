# @ngx-uk-frontend/core/radio

Secondary entry point of `@ngx-uk-frontend/core`: base directives for a radio group and its options. Import from `@ngx-uk-frontend/core/radio`. A design system library extends each base directive in a component with its own selector and template; see the [core README](../README.md).

## Exports

- `RadioDirective`: Base for a radio group bound to a form control. `groupId` is `inputId` or a generated id; `optionId(index)` gives the id of each option. Inputs: `small`, `inline`.
- `RadioOptionDirective`: Base for one option of a radio group. Inputs: `label`, `value`, `hint`, `isDivided`.
