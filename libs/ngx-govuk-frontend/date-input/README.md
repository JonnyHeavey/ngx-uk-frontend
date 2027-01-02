# ngx-govuk-frontend/date-input

## Overview

The date input component lets users enter a date in three fields: day, month and year. This is an Angular implementation of the [GOV.UK Design System Date input component](https://design-system.service.gov.uk/components/date-input/).

## Components and types

- `GovUKDateInputComponent` - The date input component
- `DateInputParts` - The value of a date input: `{ day: string; month: string; year: string }`

## Usage

```typescript
import { GovUKDateInputComponent, DateInputParts } from 'ngx-govuk-frontend/date-input';
import { GovUKFieldsetComponent } from 'ngx-govuk-frontend/fieldset';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  // ...
  imports: [GovUKDateInputComponent, GovUKFieldsetComponent, ReactiveFormsModule],
})
```

### Basic example

Put the date input in a fieldset with `role="group"`. The legend asks the question and names the group for assistive technology.

```html
<form [formGroup]="form">
  <ngx-govuk-fieldset legend="What is your date of birth?" hint="For example, 27 3 2007" role="group" [errorMessage]="dateOfBirthError()">
    <ngx-govuk-date-input formControlName="dateOfBirth" inputId="date-of-birth" />
  </ngx-govuk-fieldset>
</form>
```

```typescript
readonly form = new FormGroup({
  dateOfBirth: new FormControl<DateInputParts | null>(null, Validators.required),
});
```

The date input also works with template-driven forms:

```html
<ngx-govuk-fieldset legend="What is your date of birth?" role="group">
  <ngx-govuk-date-input name="dateOfBirth" [(ngModel)]="dateOfBirth" inputId="date-of-birth" />
</ngx-govuk-fieldset>
```

### Error messages

The component names the problem in its error keys, so the message can say which part is wrong:

```typescript
dateOfBirthError(): string | undefined {
  const control = this.form.controls.dateOfBirth;
  if (!control.touched || control.valid) {
    return undefined;
  }
  if (control.hasError('required')) {
    return 'Enter your date of birth';
  }
  const missing = [
    control.hasError('missingDay') ? 'day' : null,
    control.hasError('missingMonth') ? 'month' : null,
    control.hasError('missingYear') ? 'year' : null,
  ].filter((part) => part !== null);
  if (missing.length) {
    return `Date of birth must include a ${missing.join(' and ')}`;
  }
  return 'Date of birth must be a real date';
}
```

## Inputs

- `inputId` - Optional. The base of the ids: the wrapper gets `{inputId}` and the fields get `{inputId}-day`, `{inputId}-month` and `{inputId}-year`. Without it, the component generates a unique base id.
- `extraClasses` - Optional. Classes added to each of the three fields.
- `min` - Optional. The earliest valid date as `YYYY-MM-DD`, inclusive. Default `1900-01-01`.
- `max` - Optional. The latest valid date as `YYYY-MM-DD`, inclusive. Default 31 December of the year 100 years from now.

## Value

- The bound control holds a `DateInputParts` object with the three fields as the user typed them, for example `{ day: '7', month: '03', year: '2007' }`. The component does not pad or convert the parts.
- The control holds `null` when all three fields are empty.
- Setting the control to a `DateInputParts` object fills the fields. Setting it to `null`, `undefined` or `''` empties them. Any other value empties the fields and is an `invalidDate` error.

## Validation

The component is one of its control's validators. An empty date (`null`) is valid: add `Validators.required`, or `required` with `ngModel`, to require a date. The component gives these error keys:

| Key                                         | When                                                                             |
| ------------------------------------------- | -------------------------------------------------------------------------------- |
| `missingDay`, `missingMonth`, `missingYear` | The field is empty and another field is not. Every empty field gets its key.     |
| `invalidDay`, `invalidMonth`, `invalidYear` | The field is not a day from 1 to 31, a month from 1 to 12, or a four-digit year. |
| `invalidDate`                               | The three fields make no real date, such as 31 4 2020.                           |
| `dateTooEarly`                              | The date is before `min`. The value is `{ min }`.                                |
| `dateTooLate`                               | The date is after `max`. The value is `{ max }`.                                 |

The component ignores spaces around a field's text when it validates.

## Behaviour

- When the bound control is disabled, the three fields are disabled.
- Typing does not mark the control touched. Moving focus between the three fields does not mark it touched. Leaving the date input marks the control touched.
- The component works with reactive forms (`formControlName`, `[formControl]`) and template-driven forms (`[(ngModel)]`).

## Error state and accessibility

- The fieldset with `role="group"` makes assistive technology announce the three fields as one group, named by the legend. The fieldset's `aria-describedby` names its hint and error message.
- While the fieldset shows an error message, or the control is touched and invalid, the component marks the fields with the problem: the error class `govuk-input--error` and `aria-invalid="true"`. If the errors name one or more fields, only those fields get the marks. Otherwise all three fields get them.
- The component reads its control's state as signals, so its error state updates in an application without Zone.js, for example after `form.markAllAsTouched()`.
