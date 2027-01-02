# ngx-govuk-frontend/textarea

## Overview

The textarea component allows users to enter multiple lines of text. This is an Angular implementation of the [GOV.UK Design System Textarea component](https://design-system.service.gov.uk/components/textarea/).

## Components

- `GovUKTextareaComponent` - The main textarea component

## Usage

```typescript
import { GovUKTextareaComponent } from 'ngx-govuk-frontend/textarea';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  // ...
  imports: [
    GovUKTextareaComponent,
    ReactiveFormsModule
  ]
})
```

### Basic example

```html
<form [formGroup]="form">
  <ngx-govuk-form-group label="Can you provide more detail?" labelFor="more-detail" hint="Do not include personal or financial information.">
    <ngx-govuk-textarea formControlName="moreDetail" inputId="more-detail" [rows]="5" />
  </ngx-govuk-form-group>
</form>
```

The textarea also works with template-driven forms: use `name="moreDetail" [(ngModel)]="moreDetail"` in place of `formControlName`.

### With character count

```html
<ngx-govuk-form-group label="How did you feel about the service you received today?" labelFor="feedback">
  <ngx-govuk-textarea formControlName="feedback" inputId="feedback" [rows]="4" [maxlength]="200" [showCharacterCount]="true" />
</ngx-govuk-form-group>
```

The count starts from the value the control holds and follows every change to it.

### With an error message

```html
<ngx-govuk-form-group label="Description" labelFor="description" [errorMessage]="descriptionError()">
  <ngx-govuk-textarea formControlName="description" inputId="description" [rows]="3" />
</ngx-govuk-form-group>
```

```typescript
descriptionError(): string | undefined {
  const control = this.form.controls.description;
  return control.touched && control.invalid ? 'Enter a description' : undefined;
}
```

## Error state and accessibility

- The textarea has the error class `govuk-textarea--error` while the form group or fieldset shows an error message, or while its control is touched and invalid. `aria-invalid="true"` follows the same conditions.
- With `showCharacterCount`, the textarea also has the error class, without `aria-invalid`, while the text is over `maxlength`.
- Inside a form group or fieldset, the textarea's `aria-describedby` names the hint of the nearest one, then its error message while one shows, then the character count message while one shows. Outside both it names only the character count message.
- The character count message has the id `{inputId}-info`. Without an `inputId` it has a generated id ending in `-info`, and the textarea refers to it.
- With `showCharacterCount` the textarea has no native `maxlength`, so the user can type past the limit and sees "You have N characters too many" as an error.
- Add `Validators.maxLength` to the control to stop an over-limit answer being submitted. Without `showCharacterCount`, `maxlength` is the native attribute.
- The textarea reads its control's state as signals, so its error state updates in an application without Zone.js, for example after `form.markAllAsTouched()`.

## API Reference

### Inputs

| Name                 | Type               | Default | Description                                                                                                 |
| -------------------- | ------------------ | ------- | ----------------------------------------------------------------------------------------------------------- |
| `inputId`            | `string`           | -       | The ID attribute for the textarea element; also the base of the character count message id                  |
| `rows`               | `number`           | `2`     | Number of visible text rows for the textarea                                                                |
| `maxlength`          | `number`           | -       | Maximum number of characters; with `showCharacterCount` it only sets the count, it does not stop typing     |
| `showCharacterCount` | `boolean`          | `false` | Whether to show the character count                                                                         |
| `autocomplete`       | `string`           | -       | HTML autocomplete attribute value                                                                           |
| `extraClasses`       | `string`           | -       | Additional CSS classes to apply to the textarea                                                             |
| `cols`               | `number`           | -       | The textarea's `cols`                                                                                       |
| `wrap`               | `'hard' \| 'soft'` | -       | The textarea's `wrap`                                                                                       |
| `placeholder`        | `string`           | -       | The textarea's `placeholder`                                                                                |
| `minlength`          | `number`           | -       | The textarea's `minlength`                                                                                  |
| `spellcheck`         | `boolean`          | -       | The textarea's `spellcheck`                                                                                 |
| `autocapitalize`     | `string`           | -       | The textarea's `autocapitalize`                                                                             |
| `readonly`           | `boolean`          | `false` | Makes the textarea read-only                                                                                |
| `disabled`           | `boolean`          | `false` | Sets the textarea's `disabled` attribute. To disable the field in a form, disable the bound control instead |
