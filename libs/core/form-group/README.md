# @ngx-uk-frontend/core/form-group

Secondary entry point of `@ngx-uk-frontend/core`: base directive for a form group, which holds a label, a hint and an error message around one control. Import from `@ngx-uk-frontend/core/form-group`. A design system library extends each base directive in a component with its own selector and template; see the [core README](../README.md).

## Exports

- `FormGroupDirective`: Base for a form group. It works out the ids of the hint (`{id}-hint`) and the error message (`{id}-error`), where `{id}` is `labelFor` or a generated id, and implements `FieldContext`. Inputs: `label`, `labelFor`, `errorMessage`, `hint`, `isPageTitle`.
