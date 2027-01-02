# @ngx-uk-frontend/core/form-utils

Secondary entry point of `@ngx-uk-frontend/core`: the helpers that form controls in the design system libraries share. Import from `@ngx-uk-frontend/core/form-utils`.

## Bind a control

- `injectNgControl()`: Injects the form directive on the component's own element: `formControl`, `formControlName` or `ngModel`. It throws if there is none, or if it is another kind of `NgControl`.
- `ValueAccessorDirective`: A no-op `ControlValueAccessor`, applied as a host directive. It lets the component's `NgControl` resolve when an inner native element binds `[formControl]="ngControl.control"` and carries the value.
- `CommonFormInputDirective`: The inputs every form control shares, applied as a host directive. Inputs: `autocomplete`, `extraClasses`, `inputId`.
- `inputCommonInputs`: The inputs to take from `CommonFormInputDirective`: `['autocomplete', 'extraClasses', 'inputId']`.
- `inputCommonInputsWithoutAutocomplete`: The same inputs without `autocomplete`, for a control the browser does not autofill, such as a checkbox, a radio group, a file upload or a date input.

## Read the control's state

- `injectControlState(ngControl)`: Returns a `ControlState`: the bound control's `touched`, `invalid`, `errors`, `disabled`, `value` and `showError` as signals. A template that reads these signals updates in an application without Zone.js when the control changes, for example after `form.markAllAsTouched()`.

## Tie a hint and an error message to a control

- `FieldContext`: What a wrapper, such as a form group or a fieldset, tells the controls inside it: `hintId`, `errorId` and `hasError`, as signals.
- `FIELD_CONTEXT`: The injection token a wrapper provides itself as: `providers: [{ provide: FIELD_CONTEXT, useExisting: MyWrapperComponent }]`.
- `injectFieldAria(controlState, options?)`: Returns a `FieldAria`: `describedBy`, the ids of the wrapper's hint, then its error message while one shows, then any ids from `options.describedBy` (`FieldAriaOptions`); and `invalid`, which is true while the wrapper shows an error or the control is touched and invalid. Bind them as `aria-describedby` and `aria-invalid` on the native element.

## Generate ids

- `injectUniqueId(prefix, supplied?)`: Returns a signal of the id a component renders: the id `supplied` returns when it is not empty, otherwise an id that starts with `prefix` and is unique in the application.
- `UniqueIdGenerator`: The service that counts the generated ids. Read ids through `injectUniqueId`.
