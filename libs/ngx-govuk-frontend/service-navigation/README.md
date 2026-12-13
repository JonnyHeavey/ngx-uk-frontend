# ngx-govuk-frontend/service-navigation

## Overview

The service navigation component provides a consistent way for users to navigate between different sections of a service. This is an Angular implementation of the [GOV.UK Design System Service Navigation component](https://design-system.service.gov.uk/components/service-navigation/).

## Components and Directives

- `GovUKServiceNavigationComponent` - The main service navigation container component
- `GovUKServiceNavigationItemDirective` - Applied to individual navigation items

## Usage

```typescript
import {
  GovUKServiceNavigationComponent,
  GovUKServiceNavigationItemDirective
} from 'ngx-govuk-frontend/service-navigation';
import { RouterModule } from '@angular/router';

@Component({
  // ...
  imports: [
    GovUKServiceNavigationComponent,
    GovUKServiceNavigationItemDirective,
    RouterModule
  ]
})
```

### Basic example

```html
<ngx-govuk-service-navigation>
  <ngx-govuk-service-navigation-item label="Your account" link="/account" />
  <ngx-govuk-service-navigation-item label="Your services" link="/services" />
  <ngx-govuk-service-navigation-item label="Sign out" link="/signout" />
</ngx-govuk-service-navigation>
```

### With RouterLink and active state

```html
<ngx-govuk-service-navigation>
  <ngx-govuk-service-navigation-item label="Your account" [link]="['/account']" />
  <ngx-govuk-service-navigation-item label="Your applications" [link]="['/applications']" />
  <ngx-govuk-service-navigation-item label="Sign out" [link]="['/signout']" />
</ngx-govuk-service-navigation>
```

The component automatically applies the active state to the current route using Angular's RouterLinkActive functionality.

## Menu button on narrow screens

If the navigation has more than one item, a screen narrower than the GOV.UK tablet breakpoint shows a "Menu" button instead of the list. The button toggles the list, as the `govuk-frontend` service navigation script does:

- The button carries `aria-controls`, which names the `id` of the list, and `aria-expanded`, which is `true` while the list shows.
- On a wide screen the button has `hidden` and `aria-hidden="true"`, and the list always shows.
- Until the browser renders the component, and in a browser that cannot match media queries, the button stays hidden and the list shows.

The component reads the breakpoint from the `--govuk-breakpoint-tablet` property that the GOV.UK stylesheet sets, and uses `40.0625rem` if the property is empty. Each list gets a generated `id`, so two navigations on one page share no `id`.

The component runs this behaviour itself. Its button has no `govuk-js-service-navigation-toggle` class, so the `govuk-frontend` script does not toggle the menu a second time.

## API Reference

### GovUKServiceNavigationItemDirective Inputs

| Name    | Type                | Required | Description                                                                           |
| ------- | ------------------- | -------- | ------------------------------------------------------------------------------------- |
| `label` | `string`            | Yes      | The text label for the navigation item                                                |
| `link`  | `string` or `any[]` | No       | The route to navigate to when the item is clicked. Compatible with Angular RouterLink |
