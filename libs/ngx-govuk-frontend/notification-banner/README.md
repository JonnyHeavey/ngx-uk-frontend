# ngx-govuk-frontend/notification-banner

## Overview

The notification banner component provides a way to display important information or updates that users need to know about. This is an Angular implementation of the [GOV.UK Design System Notification Banner component](https://design-system.service.gov.uk/components/notification-banner/).

## Components

- `GovUKNotificationBannerComponent` - The main notification banner component

## Usage

```typescript
import { GovUKNotificationBannerComponent } from 'ngx-govuk-frontend/notification-banner';

@Component({
  // ...
  imports: [
    GovUKNotificationBannerComponent
  ]
})
```

### Basic example

```html
<ngx-govuk-notification-banner title="Important">
  <p class="govuk-notification-banner__heading">The tax year 2023 to 2024 has ended. The deadline for tax returns is 31 January 2025.</p>
</ngx-govuk-notification-banner>
```

### With links

```html
<ngx-govuk-notification-banner title="Important">
  <p class="govuk-notification-banner__heading">
    You have 7 days left to send your application.
    <a class="govuk-notification-banner__link" href="#">View application</a>.
  </p>
</ngx-govuk-notification-banner>
```

### Success banner

Use a success banner to confirm that an action the user took worked, for example after they save their settings. Show it when the action completes:

```html
@if (saved()) {
<ngx-govuk-notification-banner type="success">
  <p class="govuk-notification-banner__heading">You've set your cookie preferences.</p>
</ngx-govuk-notification-banner>
}
```

A success banner carries `govuk-notification-banner--success`, has `role="alert"` so that screen readers announce it, and is titled "Success" unless you set a `title`. When it appears it takes keyboard focus, as the `govuk-frontend` script does on page load: the banner gets `tabindex="-1"` until it loses focus. Set `disableAutoFocus` to stop it taking focus. A banner that stays on the page does not take focus again, so show a new one (remove it and add it back) for each action it confirms.

### With multiple paragraphs

```html
<ngx-govuk-notification-banner type="success">
  <h3 class="govuk-notification-banner__heading">Application complete</h3>
  <p>Your reference number is <strong>HDJ2123F</strong>.</p>
  <p>We have sent you a confirmation email.</p>
  <p>
    <a class="govuk-notification-banner__link" href="#"> Download a copy of your application </a>
  </p>
</ngx-govuk-notification-banner>
```

## API Reference

### Inputs

| Name               | Type        | Description                                                                                                                                                                            |
| ------------------ | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `type`             | `'success'` | Optional. `'success'` gives the banner the success style and `role="alert"`, and moves focus to it when it appears. Without it the banner has `role="region"` and does not take focus. |
| `title`            | `string`    | Optional. The title of the notification banner. Defaults to "Success" for a success banner and "Important" otherwise, also when it is an empty string.                                 |
| `titleId`          | `string`    | The id of the title element, which `aria-labelledby` names. When you set none, the banner generates a unique one, so two banners on a page never share an id.                          |
| `disableAutoFocus` | `boolean`   | Optional. Stops a success banner taking focus when it appears. Default `false`. The banner then carries `data-disable-auto-focus="true"`, as the reference markup does.                |

### Types

`GovUKNotificationBannerType` is the type of the `type` input: `'success'`.
