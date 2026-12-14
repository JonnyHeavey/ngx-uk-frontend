# ngx-govuk-frontend/fieldset

## Overview

The fieldset component is used to group related form inputs. This is an Angular implementation of the [GOV.UK Design System Fieldset component](https://design-system.service.gov.uk/components/fieldset/).

## Components

- `GovUKFieldsetComponent` - The main fieldset component

## Usage

```typescript
import { GovUKFieldsetComponent } from 'ngx-govuk-frontend/fieldset';

@Component({
  // ...
  imports: [
    GovUKFieldsetComponent
  ]
})
```

### Basic example

```html
<ngx-govuk-fieldset legend="What is your address?">
  <div class="govuk-form-group">
    <label class="govuk-label" for="address-line-1">Address line 1</label>
    <input class="govuk-input" id="address-line-1" name="address-line-1" type="text" />
  </div>

  <div class="govuk-form-group">
    <label class="govuk-label" for="address-line-2">Address line 2 (optional)</label>
    <input class="govuk-input" id="address-line-2" name="address-line-2" type="text" />
  </div>

  <div class="govuk-form-group">
    <label class="govuk-label" for="address-town">Town or city</label>
    <input class="govuk-input govuk-!-width-two-thirds" id="address-town" name="address-town" type="text" />
  </div>

  <div class="govuk-form-group">
    <label class="govuk-label" for="address-postcode">Postcode</label>
    <input class="govuk-input govuk-input--width-10" id="address-postcode" name="address-postcode" type="text" />
  </div>
</ngx-govuk-fieldset>
```

### With form group components

```html
<ngx-govuk-fieldset legend="What is your address?">
  <ngx-govuk-form-group label="Building and street" labelFor="address-street">
    <ngx-govuk-text-input formControlName="street" inputId="address-street" />
  </ngx-govuk-form-group>

  <ngx-govuk-form-group label="Postcode" labelFor="address-postcode">
    <ngx-govuk-text-input formControlName="postcode" inputId="address-postcode" [fixedWidth]="10" />
  </ngx-govuk-form-group>
</ngx-govuk-fieldset>
```

### Legend as the page heading

```html
<ngx-govuk-fieldset legend="What is your address?" isPageTitle>
  <!-- Form inputs here -->
</ngx-govuk-fieldset>
```

### With hint text and an error message

```html
<ngx-govuk-fieldset legend="What is your current address?" hint="This is the address where you currently live" [errorMessage]="addressError()">
  <!-- Form inputs here -->
</ngx-govuk-fieldset>
```

## Markup and spacing

The `ngx-govuk-fieldset` element is the form group that wraps the `<fieldset>`: it carries `govuk-form-group`, and `govuk-form-group--error` while an error shows, as `ngx-govuk-form-group` does. Form groups inside the fieldset are siblings, so the Design System stylesheet keeps its bottom margin between them and removes it from the last one only. The element also carries `govuk-!-display-block`, so its own bottom margin applies; that class overrides the `hidden` attribute, so use `@if` to leave a fieldset out. An `ngx-govuk-fieldset` followed by an `ngx-govuk-form-group` inside another wrapper loses its bottom margin; see [Markup and spacing](../form-group/README.md#markup-and-spacing).

## Accessibility

- The hint takes the id `{id}-hint` and the error message `{id}-error`, where `{id}` is generated and unique on the page.
- The `<fieldset>` names the hint, then the error message while one shows, in `aria-describedby`.
- The fieldset provides the same field context as `ngx-govuk-form-group`. A control that reads the field context, such as a text input, uses the nearest wrapper. Directly inside the fieldset, it adds the hint and error ids to its own `aria-describedby` and sets `aria-invalid` while the error shows.
- `role` goes on the `<fieldset>` element. Set `role="group"` when the fieldset wraps a date input.

## API Reference

### GovUKFieldsetComponent Inputs

| Name           | Type      | Default | Description                                                 |
| -------------- | --------- | ------- | ----------------------------------------------------------- |
| `legend`       | `string`  | —       | Required. Text of the legend                                |
| `hint`         | `string`  | —       | Hint text shown under the legend                            |
| `errorMessage` | `string`  | —       | Error message; the fieldset shows its error state while set |
| `isPageTitle`  | `boolean` | `false` | Renders the legend as the page's `h1`                       |
| `role`         | `string`  | —       | ARIA role for the `<fieldset>` element                      |
