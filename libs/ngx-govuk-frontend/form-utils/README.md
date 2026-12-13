# ngx-govuk-frontend/form-utils

## Overview

This entry point re-exports three form helpers from `@ngx-uk-frontend/core/form-utils`. The form controls of this library use them, and you can use them to build a form control of your own. The [core form-utils README](../../core/form-utils/README.md) describes them and the other helpers that `@ngx-uk-frontend/core/form-utils` exports.

## Exports

- `injectNgControl` - Injects the form directive on the component's own element: `formControl`, `formControlName` or `ngModel`
- `ValueAccessorDirective` - A no-op value accessor, applied as a host directive, for a component whose inner native element carries the value
- `inputCommonInputs` - The inputs a component takes from `CommonFormInputDirective` (`@ngx-uk-frontend/core/form-utils`): `autocomplete`, `extraClasses` and `inputId`

## Usage

A custom text field that the GOV.UK form group labels and describes:

```typescript
import { Component, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonFormInputDirective, injectControlState, injectFieldAria } from '@ngx-uk-frontend/core/form-utils';
import { ValueAccessorDirective, injectNgControl, inputCommonInputs } from 'ngx-govuk-frontend/form-utils';

@Component({
  selector: 'app-reference-number',
  imports: [ReactiveFormsModule],
  hostDirectives: [ValueAccessorDirective, { directive: CommonFormInputDirective, inputs: inputCommonInputs }],
  template: ` <input class="govuk-input govuk-input--width-10" type="text" [formControl]="ngControl.control" [attr.id]="commonFormInput.inputId() ?? null" [class.govuk-input--error]="fieldAria.invalid()" [attr.aria-invalid]="fieldAria.invalid() ? 'true' : null" [attr.aria-describedby]="fieldAria.describedBy()" /> `,
})
export class ReferenceNumberComponent {
  readonly ngControl = injectNgControl();
  readonly commonFormInput = inject(CommonFormInputDirective);
  readonly controlState = injectControlState(this.ngControl);
  readonly fieldAria = injectFieldAria(this.controlState);
}
```

```html
<ngx-govuk-form-group label="Reference number" labelFor="reference" [errorMessage]="referenceError()">
  <app-reference-number formControlName="reference" inputId="reference" />
</ngx-govuk-form-group>
```
