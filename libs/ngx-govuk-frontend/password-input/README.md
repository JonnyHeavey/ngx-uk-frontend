# ngx-govuk-frontend/password-input

## Overview

The password input component allows users to enter passwords with a show/hide toggle button. This is an Angular implementation of the [GOV.UK Design System password input pattern](https://design-system.service.gov.uk/components/password-input/).

## Components

- `GovUKPasswordInputComponent` - The main password input component

## Usage

```typescript
import { GovUKPasswordInputComponent } from 'ngx-govuk-frontend/password-input';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  // ...
  imports: [
    GovUKPasswordInputComponent,
    ReactiveFormsModule
  ]
})
```

### Basic example

```html
<form [formGroup]="form">
  <ngx-govuk-form-group label="Password" labelFor="password">
    <ngx-govuk-password-input inputId="password" formControlName="password" />
  </ngx-govuk-form-group>
</form>
```

The password input also works with template-driven forms: use `name="password" [(ngModel)]="password"` in place of `formControlName`.

### With autocomplete attribute, hint and error message

```html
<form [formGroup]="form">
  <ngx-govuk-form-group label="Create password" labelFor="password" hint="Your password must contain at least 8 characters." [errorMessage]="passwordError()">
    <ngx-govuk-password-input inputId="password" autocomplete="new-password" formControlName="password" />
  </ngx-govuk-form-group>
</form>
```

```typescript
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  // ...
})
export class PasswordFormComponent implements OnInit {
  form!: FormGroup;

  constructor(private fb: FormBuilder) {}

  ngOnInit() {
    this.form = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(8)]],
    });
  }

  passwordError(): string | undefined {
    const control = this.form.controls['password'];
    return control.touched && control.invalid ? 'Enter a password that is at least 8 characters long' : undefined;
  }
}
```

## Error state and accessibility

- The input shows the error class `govuk-input--error` and has `aria-invalid="true"` while the form group or fieldset around it shows an error message, or while its control is touched and invalid.
- Inside a form group or fieldset, the input's `aria-describedby` names the hint of the nearest one and, while one shows, its error message. Outside both, the input has no `aria-describedby`.
- The input reads its control's state as signals, so its error state updates in an application without Zone.js, for example after `form.markAllAsTouched()`.

## API Reference

### Inputs

| Name           | Type     | Description                                                                                                                                          |
| -------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `inputId`      | `string` | The ID attribute for the input element.                                                                                                              |
| `autocomplete` | `string` | Optional. The HTML autocomplete attribute value, such as `current-password` or `new-password`. Without it the input has no `autocomplete` attribute. |
| `extraClasses` | `string` | Optional. Additional CSS classes to apply to the input element.                                                                                      |
