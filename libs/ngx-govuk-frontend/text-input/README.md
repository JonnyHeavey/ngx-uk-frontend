# ngx-govuk-frontend/text-input

## Overview

The text input component allows users to enter text that's a single line. This is an Angular implementation of the [GOV.UK Design System Text Input component](https://design-system.service.gov.uk/components/text-input/).

## Components

- `GovUKTextInputComponent` - The main text input component

## Usage

```typescript
import { GovUKTextInputComponent } from 'ngx-govuk-frontend/text-input';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  // ...
  imports: [
    GovUKTextInputComponent,
    ReactiveFormsModule
  ]
})
```

### Basic example

```html
<form [formGroup]="form">
  <ngx-govuk-form-group label="First name" labelFor="first-name">
    <ngx-govuk-text-input formControlName="firstName" inputId="first-name" />
  </ngx-govuk-form-group>
</form>
```

The text input also works with template-driven forms:

```html
<ngx-govuk-form-group label="First name" labelFor="first-name">
  <ngx-govuk-text-input name="firstName" [(ngModel)]="firstName" inputId="first-name" />
</ngx-govuk-form-group>
```

### With prefix and suffix

```html
<ngx-govuk-form-group label="Cost per item" labelFor="cost">
  <ngx-govuk-text-input formControlName="cost" inputId="cost" prefix="£" suffix="per item" />
</ngx-govuk-form-group>
```

### With autocomplete

```html
<ngx-govuk-form-group label="Email address" labelFor="email">
  <ngx-govuk-text-input formControlName="email" inputId="email" autocomplete="email" />
</ngx-govuk-form-group>
```

### With a hint and an error message

```html
<ngx-govuk-form-group label="Postcode" labelFor="postcode" hint="For example, SW1A 2AA" [errorMessage]="postcodeError()">
  <ngx-govuk-text-input formControlName="postcode" inputId="postcode" autocomplete="postal-code" />
</ngx-govuk-form-group>
```

```typescript
postcodeError(): string | undefined {
  const control = this.form.controls.postcode;
  return control.touched && control.invalid ? 'Enter a real postcode' : undefined;
}
```

## Error state and accessibility

- The input shows the error class `govuk-input--error` and has `aria-invalid="true"` while the form group or fieldset around it shows an error message, or while its control is touched and invalid.
- Inside a form group or fieldset, the input's `aria-describedby` names the hint of the nearest one and, while one shows, its error message. Outside both, the input has no `aria-describedby`.
- The input reads its control's state as signals, so its error state updates in an application without Zone.js, for example after `form.markAllAsTouched()`.

## API Reference

### Inputs

| Name             | Type                                                                                       | Description                                                                                              |
| ---------------- | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| `inputId`        | `string`                                                                                   | ID attribute for the input element                                                                       |
| `autocomplete`   | `string`                                                                                   | HTML autocomplete attribute value                                                                        |
| `extraClasses`   | `string`                                                                                   | Additional CSS classes to apply to the input element                                                     |
| `prefix`         | `string`                                                                                   | Text or symbol displayed before the input field (e.g., '£')                                              |
| `suffix`         | `string`                                                                                   | Text or symbol displayed after the input field (e.g., 'per day')                                         |
| `fixedWidth`     | `2 \| 3 \| 4 \| 5 \| 10 \| 20`                                                             | Fixed width in characters: adds `govuk-input--width-{fixedWidth}`                                        |
| `width`          | `'full' \| 'three-quarters' \| 'two-thirds' \| 'one-half' \| 'one-third' \| 'one-quarter'` | Fluid width: adds `govuk-!-width-{width}`                                                                |
| `type`           | `string`                                                                                   | The input's `type`. Default `'text'`                                                                     |
| `inputmode`      | `string`                                                                                   | The input's `inputmode`                                                                                  |
| `pattern`        | `string`                                                                                   | The input's `pattern`                                                                                    |
| `spellcheck`     | `boolean`                                                                                  | `true` sets `spellcheck="true"`, `false` sets `spellcheck="false"`. Unset leaves the attribute off       |
| `autocapitalize` | `string`                                                                                   | The input's `autocapitalize`                                                                             |
| `placeholder`    | `string`                                                                                   | The input's `placeholder`                                                                                |
| `maxlength`      | `number`                                                                                   | The input's `maxlength`                                                                                  |
| `minlength`      | `number`                                                                                   | The input's `minlength`                                                                                  |
| `readonly`       | `boolean`                                                                                  | Makes the input read-only                                                                                |
| `disabled`       | `boolean`                                                                                  | Sets the input's `disabled` attribute. To disable the field in a form, disable the bound control instead |
