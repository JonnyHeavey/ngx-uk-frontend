# ngx-govuk-frontend/file-upload

## Overview

The file upload component allows users to select and upload files. This is an Angular implementation of the [GOV.UK Design System File Upload component](https://design-system.service.gov.uk/components/file-upload/).

## Components

- `GovUKFileUploadComponent` - The main file upload component

## Usage

```typescript
import { GovUKFileUploadComponent } from 'ngx-govuk-frontend/file-upload';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  // ...
  imports: [
    GovUKFileUploadComponent,
    ReactiveFormsModule
  ]
})
```

### Basic example

```html
<form [formGroup]="uploadForm">
  <ngx-govuk-form-group label="Upload a file" labelFor="file-upload">
    <ngx-govuk-file-upload formControlName="fileUpload" inputId="file-upload" />
  </ngx-govuk-form-group>
</form>
```

```typescript
import { Component } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';

@Component({
  // ...
})
export class MyComponent {
  readonly uploadForm = new FormGroup({
    fileUpload: new FormControl<File | null>(null),
  });

  onSubmit() {
    const file = this.uploadForm.controls.fileUpload.value;
    // Process the file upload
  }
}
```

The file upload also works with template-driven forms:

```html
<ngx-govuk-form-group label="Upload a file" labelFor="file-upload">
  <ngx-govuk-file-upload name="fileUpload" [(ngModel)]="file" inputId="file-upload" />
</ngx-govuk-form-group>
```

### With a hint and an error message

```html
<ngx-govuk-form-group label="Upload your CV" labelFor="file-upload" hint="Files must be PDF, DOC or DOCX format, and no larger than 2MB" [errorMessage]="fileError()">
  <ngx-govuk-file-upload formControlName="fileUpload" inputId="file-upload" />
</ngx-govuk-form-group>
```

```typescript
fileError(): string | undefined {
  const control = this.uploadForm.controls.fileUpload;
  if (control.touched && control.hasError('required')) {
    return 'Select a file';
  }
  return undefined;
}
```

Checks on the file's type or size are validators the consumer writes; the component adds none.

## Value

- The bound control holds the chosen `File`, or `null` when no file is chosen. The component reports the first file only.
- An empty selection, such as a cleared file or a closed dialog that leaves no file chosen, sets the control to `null`.
- Resetting the control, or setting it to `null`, clears the native input. Setting the control to a `File` from code does not show that file in the input, because a browser lets no script choose a file.

## Behaviour

- When the bound control is disabled, the native input is disabled.
- Leaving the input marks the control touched.
- The component works with reactive forms (`formControlName`, `[formControl]`) and template-driven forms (`[(ngModel)]`).

## Error state and accessibility

- The input shows the error class `govuk-file-upload--error` and has `aria-invalid="true"` while the form group or fieldset around it shows an error message, or while its control is touched and invalid.
- Inside a form group or fieldset, the input's `aria-describedby` names the hint of the nearest one and, while one shows, its error message. Outside both, the input has no `aria-describedby`.
- The input reads its control's state as signals, so its error state updates in an application without Zone.js, for example after `form.markAllAsTouched()`.

## API Reference

### Inputs

| Name           | Type     | Description                        |
| -------------- | -------- | ---------------------------------- |
| `inputId`      | `string` | The `id` of the native input       |
| `extraClasses` | `string` | Classes to add to the native input |
