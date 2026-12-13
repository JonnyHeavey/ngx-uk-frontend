# ngx-govuk-frontend/checkbox

## Overview

The checkbox component allows users to select one or more options by ticking a box. This is an Angular implementation of the [GOV.UK Design System Checkbox component](https://design-system.service.gov.uk/components/checkboxes/).

## Components

- `GovUKCheckboxComponent` - The main checkbox component

## Usage

```typescript
import { GovUKCheckboxComponent } from 'ngx-govuk-frontend/checkbox';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  // ...
  imports: [
    GovUKCheckboxComponent,
    ReactiveFormsModule
  ]
})
```

### Basic example with Reactive Forms

```html
<form [formGroup]="myForm">
  <ngx-govuk-checkbox inputId="terms" label="I agree to the terms and conditions" formControlName="terms"> </ngx-govuk-checkbox>
</form>
```

```typescript
this.myForm = new FormGroup({
  terms: new FormControl(false),
});
```

### Multiple checkbox example

```html
<form [formGroup]="myForm">
  <div class="govuk-form-group">
    <fieldset class="govuk-fieldset">
      <legend class="govuk-fieldset__legend">Select your areas of interest</legend>
      <div class="govuk-checkboxes" data-module="govuk-checkboxes">
        <ngx-govuk-checkbox inputId="area1" label="Health" formControlName="health" />
        <ngx-govuk-checkbox inputId="area2" label="Education" formControlName="education" />
        <ngx-govuk-checkbox inputId="area3" label="Environment" formControlName="environment" />
      </div>
    </fieldset>
  </div>
</form>
```

### With a hint

```html
<ngx-govuk-checkbox inputId="updates" label="Send me email updates" hint="We send about one email a month" formControlName="updates" />
```

## Inputs

| Input          | Type      | Description                                                                                   |
| -------------- | --------- | --------------------------------------------------------------------------------------------- |
| `inputId`      | `string`  | Required. The `id` of the native input. The label's `for` names it.                           |
| `label`        | `string`  | Required. The label text.                                                                     |
| `hint`         | `string`  | Hint text under the label.                                                                    |
| `disabled`     | `boolean` | Disables the native input. To disable the field in a form, disable the bound control instead. |
| `extraClasses` | `string`  | Classes to add to the native input.                                                           |

## Markup

The `ngx-govuk-checkbox` element is the `govuk-checkboxes__item` itself: it carries that class and holds the input, the label and the hint, with no wrapping `div`. Put the checkboxes of a set side by side in one `<div class="govuk-checkboxes">`, as in the multiple checkbox example. They are then siblings, as in the GOV.UK Design System markup, so the stylesheet keeps its 10px gap between them and takes the bottom margin off the last one only.

Because the item class makes the element a flex container, the `hidden` attribute does not hide an `ngx-govuk-checkbox`. Leave it out of the template with `@if` instead.

## Behaviour

- A click on the box or on its label ticks or unticks it. The bound control changes value once per click and is marked touched.
- When the bound control is disabled, the native input is disabled and a click does not change the value.
- The component works with reactive forms (`formControlName`, `[formControl]`) and template-driven forms (`[(ngModel)]`).

## Accessibility

- The label has a `for` that matches the input's `id`.
- A hint renders with the classes `govuk-hint govuk-checkboxes__hint` and the id `{inputId}-item-hint`. The input names that id in `aria-describedby`.
