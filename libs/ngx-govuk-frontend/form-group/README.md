# ngx-govuk-frontend/form-group

## Overview

The form group component wraps one form control with its label, hint and error message. This is an Angular implementation of the [GOV.UK Design System form group](https://design-system.service.gov.uk/components/text-input/#using-hint-text).

## Components

- `GovUKFormGroupComponent` - The main form group component

## Usage

```typescript
import { GovUKFormGroupComponent } from 'ngx-govuk-frontend/form-group';
import { GovUKTextInputComponent } from 'ngx-govuk-frontend/text-input';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  // ...
  imports: [GovUKFormGroupComponent, GovUKTextInputComponent, ReactiveFormsModule],
})
```

### Basic example

```html
<form [formGroup]="form">
  <ngx-govuk-form-group label="Full name" labelFor="full-name">
    <ngx-govuk-text-input formControlName="fullName" inputId="full-name" />
  </ngx-govuk-form-group>
</form>
```

### With hint text and error message

```html
<ngx-govuk-form-group label="Email address" labelFor="email" hint="We'll only use this to send you a receipt" [errorMessage]="emailError()">
  <ngx-govuk-text-input formControlName="email" inputId="email" autocomplete="email" />
</ngx-govuk-form-group>
```

```typescript
emailError(): string | undefined {
  const control = this.form.controls.email;
  if (!control.touched) {
    return undefined;
  }
  if (control.hasError('required')) {
    return 'Enter your email address';
  }
  if (control.hasError('email')) {
    return 'Enter an email address in the correct format, like name@example.com';
  }
  return undefined;
}
```

The group renders the hint and the error message whether or not it has a label.

### Label as the page heading

```html
<ngx-govuk-form-group label="What is your National Insurance number?" labelFor="national-insurance-number" isPageTitle>
  <ngx-govuk-text-input formControlName="nationalInsuranceNumber" inputId="national-insurance-number" />
</ngx-govuk-form-group>
```

## Markup and spacing

The `ngx-govuk-form-group` element is the form group: it carries `govuk-form-group`, and `govuk-form-group--error` while an error shows, with no wrapper `div` inside it. Form groups placed together, such as the fields of an address in `ngx-govuk-fieldset`, are siblings, so the Design System stylesheet keeps its bottom margin between them and removes it from the last one only.

The element also carries `govuk-!-display-block`, because a custom element is inline unless styled, and an inline element takes no bottom margin. That override class sets `display: block !important`, so the `hidden` attribute does not hide a form group; use `@if` to leave one out.

Sibling form groups and fieldsets nested in one wrapper are spaced by element name: when an `ngx-govuk-fieldset` is followed by an `ngx-govuk-form-group` inside another form group or fieldset, the stylesheet treats each as the last of its type and the fieldset loses its bottom margin. The GOV.UK Design System advises against nesting fieldsets.

## Accessibility

- The hint has the id `{id}-hint` and the error message has the id `{id}-error`. `{id}` is the value of `labelFor`. Without `labelFor`, the group generates an id that is unique on the page.
- The group gives these ids to the control inside it. The text input, textarea, select, password input and file upload set their own `aria-describedby` to the hint and the error message, and set `aria-invalid="true"` while the group shows an error. You add no input for this.
- Set `labelFor` and the control's `inputId` to the same value, so the label names the control.

## API Reference

### Inputs

| Name           | Type      | Description                                                                 |
| -------------- | --------- | --------------------------------------------------------------------------- |
| `label`        | `string`  | Text of the label                                                           |
| `labelFor`     | `string`  | Id of the control the label is for; also the base of the hint and error ids |
| `hint`         | `string`  | Hint text                                                                   |
| `errorMessage` | `string`  | Error message; the group shows its error state while one is set             |
| `isPageTitle`  | `boolean` | Renders the label inside an `h1`, as the page heading                       |
