# ngx-govuk-frontend/cookie-banner

## Overview

The cookie banner component lets users know that your service uses cookies and allows them to accept or reject them. This is an Angular implementation of the [GOV.UK Design System Cookie Banner component](https://design-system.service.gov.uk/components/cookie-banner/).

## Components

- `GovUKCookieBannerComponent` - The main cookie banner component
- `GovUKCookieConfirmationComponent` - The confirmation message shown after users have accepted or rejected cookies

## Usage

```typescript
import {
  GovUKCookieBannerComponent,
  GovUKCookieConfirmationComponent
} from 'ngx-govuk-frontend/cookie-banner';

@Component({
  // ...
  imports: [
    GovUKCookieBannerComponent,
    GovUKCookieConfirmationComponent
  ]
})
```

### Basic cookie banner example

```html
@if (showCookieBanner) {
<ngx-govuk-cookie-banner appName="this service" viewHref="/cookies" (accept)="onAcceptCookies()" (reject)="onRejectCookies()" />
}
```

### Confirmation message example

```html
@if (showConfirmation) {
<ngx-govuk-cookie-confirmation appName="this service" [choice]="cookieChoice" settingsHref="/cookies" (hide)="hideConfirmation()" />
}
```

```typescript
import { Component } from '@angular/core';
import { GovUKCookieChoice } from 'ngx-govuk-frontend/cookie-banner';

@Component({
  // ...
})
export class MyComponent {
  showCookieBanner = true;
  showConfirmation = false;
  cookieChoice: GovUKCookieChoice = 'accepted';

  onAcceptCookies() {
    this.showCookieBanner = false;
    this.showConfirmation = true;
    this.cookieChoice = 'accepted';
    // Add logic to set cookies
  }

  onRejectCookies() {
    this.showCookieBanner = false;
    this.showConfirmation = true;
    this.cookieChoice = 'rejected';
    // Add logic to reject cookies
  }

  hideConfirmation() {
    this.showConfirmation = false;
  }
}
```

## Confirmation message

The confirmation states the user's choice: "You've accepted additional cookies" when `choice` is `'accepted'`, and "You've rejected additional cookies" when it is `'rejected'`. As in the GOV.UK Design System, the message has `role="alert"`, so screen readers announce it when it replaces the banner.

## Position

Place the banner, or the confirmation that replaces it, after the opening `<body>` tag and before the skip link, as the GOV.UK page template does. While the banner shows, its buttons are the first focusable elements on the page.

## Keyboard and links

"Accept analytics cookies", "Reject analytics cookies" and "Hide cookie message" are buttons. "View cookies" and "change your cookie settings" are links with an address, so they sit in the tab order and Enter follows them. The browser goes to the address after the output emits; set the address with `viewHref` or `settingsHref`, as in the GOV.UK Design System.

## API Reference

### `GovUKCookieBannerComponent`

| Name       | Type     | Description                                                                  |
| ---------- | -------- | ---------------------------------------------------------------------------- |
| `appName`  | `string` | Required. The name of the service, used in the heading and the region label. |
| `viewHref` | `string` | The address of the "View cookies" link. Defaults to `/cookies`.              |
| `accept`   | output   | Emits when the user accepts analytics cookies.                               |
| `reject`   | output   | Emits when the user rejects analytics cookies.                               |
| `view`     | output   | Emits when the user follows "View cookies".                                  |

### `GovUKCookieConfirmationComponent`

| Name             | Type                | Description                                                                    |
| ---------------- | ------------------- | ------------------------------------------------------------------------------ |
| `appName`        | `string`            | Required. The name of the service, used in the region label.                   |
| `choice`         | `GovUKCookieChoice` | Required. `'accepted'` or `'rejected'`: the choice the message states.         |
| `settingsHref`   | `string`            | The address of the "change your cookie settings" link. Defaults to `/cookies`. |
| `changeSettings` | output              | Emits when the user follows "change your cookie settings".                     |
| `hide`           | output              | Emits when the user presses "Hide cookie message".                             |
