# ngx-govuk-frontend/select

## Overview

The select component allows users to choose an option from a dropdown list. This is an Angular implementation of the [GOV.UK Design System Select component](https://design-system.service.gov.uk/components/select/).

## Components and Interfaces

- `GovUKSelectComponent` - The main select component
- `GovUKSelectOption` - Interface defining the structure of select options

## Usage

```typescript
import { GovUKSelectComponent } from 'ngx-govuk-frontend/select';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  // ...
  imports: [
    GovUKSelectComponent,
    ReactiveFormsModule
  ]
})
```

### Basic example

```html
<form [formGroup]="form">
  <ngx-govuk-form-group label="Country" labelFor="country">
    <ngx-govuk-select [options]="countryOptions" formControlName="country" inputId="country" />
  </ngx-govuk-form-group>
</form>
```

The select also works with template-driven forms: use `name="country" [(ngModel)]="country"` in place of `formControlName`.

```typescript
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { GovUKSelectOption } from 'ngx-govuk-frontend/select';

@Component({
  // ...
})
export class SelectExampleComponent implements OnInit {
  form!: FormGroup;

  countryOptions: GovUKSelectOption[] = [
    { value: '', label: 'Please select' },
    { value: 'england', label: 'England' },
    { value: 'scotland', label: 'Scotland' },
    { value: 'wales', label: 'Wales' },
    { value: 'northern-ireland', label: 'Northern Ireland' },
  ];

  constructor(private fb: FormBuilder) {}

  ngOnInit() {
    this.form = this.fb.group({
      country: ['', Validators.required],
    });
  }
}
```

### With a hint and an error message

```html
<ngx-govuk-form-group label="Nationality" labelFor="nationality" hint="Choose the option on your passport" [errorMessage]="nationalityError()">
  <ngx-govuk-select [options]="nationalityOptions" formControlName="nationality" inputId="nationality" />
</ngx-govuk-form-group>
```

```typescript
nationalityError(): string | undefined {
  const control = this.form.controls.nationality;
  return control.touched && control.invalid ? 'Select a nationality' : undefined;
}
```

## Error state and accessibility

- The select shows the error class `govuk-select--error` and has `aria-invalid="true"` while the form group or fieldset around it shows an error message, or while its control is touched and invalid.
- Inside a form group or fieldset, the select's `aria-describedby` names the hint of the nearest one and, while one shows, its error message. Outside both, the select has no `aria-describedby`.
- The select is disabled while its control is disabled.
- The select reads its control's state as signals, so its error state updates in an application without Zone.js, for example after `form.markAllAsTouched()`.

## API Reference

### Component Inputs

| Name           | Type                  | Required | Description                                           |
| -------------- | --------------------- | -------- | ----------------------------------------------------- |
| `options`      | `GovUKSelectOption[]` | Yes      | Array of options to display in the select dropdown    |
| `inputId`      | `string`              | No       | ID attribute for the select element                   |
| `autocomplete` | `string`              | No       | HTML autocomplete attribute                           |
| `extraClasses` | `string`              | No       | Additional CSS classes to apply to the select element |

### GovUKSelectOption Interface

| Property | Type     | Description                                                  |
| -------- | -------- | ------------------------------------------------------------ |
| `value`  | `string` | The value that will be submitted when the option is selected |
| `label`  | `string` | The displayed text for the option                            |
