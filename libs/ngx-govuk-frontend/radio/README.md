# ngx-govuk-frontend/radio

## Overview

The radio component lets users select a single option from a list. This is an Angular implementation of the [GOV.UK Design System Radio component](https://design-system.service.gov.uk/components/radios/).

## Components and Directives

- `GovUKRadioGroupComponent` - The main container component for a group of radio buttons
- `GovUKRadioOptionDirective` - Applied to individual radio options

## Usage

```typescript
import {
  GovUKRadioGroupComponent,
  GovUKRadioOptionDirective
} from 'ngx-govuk-frontend/radio';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  // ...
  imports: [
    GovUKRadioGroupComponent,
    GovUKRadioOptionDirective,
    ReactiveFormsModule
  ]
})
```

### Basic example

Put the radio group in a fieldset. The legend asks the question, and the fieldset ties its hint and error message to the group.

```html
<form [formGroup]="form">
  <ngx-govuk-fieldset legend="Where do you live?" isPageTitle>
    <ngx-govuk-radio-group formControlName="location" inputId="location">
      <ngx-govuk-radio-option value="england" label="England" />
      <ngx-govuk-radio-option value="scotland" label="Scotland" />
      <ngx-govuk-radio-option value="wales" label="Wales" />
      <ngx-govuk-radio-option value="northern-ireland" label="Northern Ireland" />
    </ngx-govuk-radio-group>
  </ngx-govuk-fieldset>
</form>
```

Import `GovUKFieldsetComponent` from `ngx-govuk-frontend/fieldset` as well.

## Accessibility

- Each label has a `for` that matches its input, so a click on a label selects its option.
- The first input takes the id `{id}`, and later inputs take `{id}-2`, `{id}-3` and so on. `{id}` is `inputId` when you set it, otherwise a generated id that no other component on the page uses.
- All inputs in a group share `{id}` as their `name`, so they form one native radio group.
- An option with a hint renders it with the id `{optionId}-item-hint`, and its input names that id in `aria-describedby`.

### With hints and dividers

```html
<ngx-govuk-radio-group formControlName="contactPreference">
  <ngx-govuk-radio-option value="email" label="Email" hint="We'll only use this for this application" />
  <ngx-govuk-radio-option value="phone" label="Phone" hint="We'll only call during business hours" />
  <ngx-govuk-radio-option value="none" label="I don't want to be contacted" isDivided />
</ngx-govuk-radio-group>
```

### Inline or small radio options

`inline` and `small` have no boolean attribute coercion, so bind them with `[inline]="true"` or `[small]="true"`.

```html
<ngx-govuk-radio-group formControlName="yesNo" [inline]="true">
  <ngx-govuk-radio-option value="yes" label="Yes" />
  <ngx-govuk-radio-option value="no" label="No" />
</ngx-govuk-radio-group>

<ngx-govuk-radio-group formControlName="consent" [small]="true">
  <ngx-govuk-radio-option value="yes" label="Yes" />
  <ngx-govuk-radio-option value="no" label="No" />
</ngx-govuk-radio-group>
```

## API Reference

### GovUKRadioGroupComponent Inputs

| Name           | Type      | Default      | Description                                                                         |
| -------------- | --------- | ------------ | ----------------------------------------------------------------------------------- |
| `small`        | `boolean` | `false`      | Makes the radio buttons smaller than the default size                               |
| `inline`       | `boolean` | `false`      | Displays the radio buttons in a horizontal line                                     |
| `inputId`      | `string`  | Generated id | Id of the first input and base of the other ids                                     |
| `extraClasses` | `string`  |              | Classes to add to the `govuk-radios` container, such as `govuk-radios--conditional` |

### GovUKRadioOptionDirective Inputs

| Name        | Type      | Required | Description                                                             |
| ----------- | --------- | -------- | ----------------------------------------------------------------------- |
| `value`     | `string`  | Yes      | The value of the radio option                                           |
| `label`     | `string`  | Yes      | The text label for the radio option                                     |
| `hint`      | `string`  | No       | Optional hint text to provide additional information                    |
| `isDivided` | `boolean` | No       | When true, adds a divider before this option (typically with "Or" text) |
