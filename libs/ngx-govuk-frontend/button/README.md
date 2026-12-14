# Button Component

The button component allows users to take actions, submit forms, or navigate to a new page. It's an essential interactive element for helping users complete tasks and move through a service.

## GOV.UK Design System

This component follows the [GOV.UK Design System Button component](https://design-system.service.gov.uk/components/button/).

## Usage

### Import

```typescript
import { Component } from '@angular/core';
import { GovUKButtonComponent, GovUKButtonGroupComponent } from 'ngx-govuk-frontend/button';

@Component({
  selector: 'app-example',
  imports: [GovUKButtonComponent, GovUKButtonGroupComponent],
  template: `
    <ngx-govuk-button>Save and continue</ngx-govuk-button>

    <ngx-govuk-button-group>
      <ngx-govuk-button>Save and continue</ngx-govuk-button>
      <ngx-govuk-button color="secondary">Cancel</ngx-govuk-button>
    </ngx-govuk-button-group>
  `,
})
export class ExampleComponent {}
```

### Example

```html
<!-- Default primary button -->
<ngx-govuk-button>Save and continue</ngx-govuk-button>

<!-- Secondary button -->
<ngx-govuk-button color="secondary">Cancel</ngx-govuk-button>

<!-- Warning button -->
<ngx-govuk-button color="warning">Delete account</ngx-govuk-button>

<!-- Disabled button -->
<ngx-govuk-button [disabled]="true">Disabled button</ngx-govuk-button>

<!-- Button that must not submit a form -->
<ngx-govuk-button type="button" (click)="toggle()">Show more</ngx-govuk-button>

<!-- Start button as a link to another page, with the forward arrow icon -->
<ngx-govuk-button href="/start" [start]="true">Start now</ngx-govuk-button>

<!-- Start button as a link that navigates inside the app -->
<ngx-govuk-button link="/apply" [start]="true">Start now</ngx-govuk-button>

<!-- Button group for related actions -->
<ngx-govuk-button-group>
  <ngx-govuk-button>Save and continue</ngx-govuk-button>
  <ngx-govuk-button color="secondary">Cancel</ngx-govuk-button>
</ngx-govuk-button-group>
```

### Inputs

| Name       | Type                                      | Default     | Description                                                                                      |
| ---------- | ----------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------ |
| `color`    | `GovUKButtonColorType`                    | `'primary'` | The color variant. See Available colors.                                                         |
| `start`    | `boolean`                                 | `false`     | Makes a start button. See Start button.                                                          |
| `disabled` | `boolean`                                 | `false`     | Disables the button. Does not apply to a link.                                                   |
| `type`     | `'submit' \| 'button' \| 'reset'`         | `'submit'`  | The `type` of the button. Ignored when the button is a link.                                     |
| `href`     | `string`                                  | none        | Renders the button as a link to this URL. See Links.                                             |
| `link`     | `string \| readonly unknown[] \| UrlTree` | none        | Renders the button as a link that uses the Angular router; `null` or `''` means none. See Links. |

### Button type

The component renders `type="submit"` unless you set another `type`, as the GOV.UK Design System macro does. A submit button submits the form around it. Set `type="button"` on a button that handles `(click)` and must not submit a form.

### Available colors

The button component supports the following color variants:

- primary (default)
- secondary
- warning
- inverse (for use on dark backgrounds)

### Start button

`[start]="true"` makes a start button: it adds the `govuk-button--start` class and the forward arrow icon, as in the GOV.UK Design System.

The Design System shows a start button as a link, because it takes the user to the first page of a service. Give it an `href` or a `link` (see Links).

### Links

Set `href` or `link` and the component renders `<a href role="button" draggable="false" class="govuk-button" data-module="govuk-button">` instead of a `<button>`, with the same colors and start icon. When both are set, `link` wins.

- `href` renders a plain link, for a page outside the app.
- `link` navigates in the app through the Angular router, without a full page load. It takes a path, a commands array or a `UrlTree`. Your application must provide the router (`provideRouter`).
- Use `link`, not `routerLink`. In a template that imports Angular's `RouterLink`, `routerLink` on `ngx-govuk-button` puts that directive on the element itself. The element becomes a second tab stop, and the component renders a `<button>`, not a link.
- Space activates the link, as it does a button, so the keyboard behaves as in govuk-frontend.
- `type` and `disabled` have no effect on a link. The Design System macro has no disabled link either.
