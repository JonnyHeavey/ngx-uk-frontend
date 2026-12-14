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

### With RouterLink and the current page

```html
<ngx-govuk-service-navigation>
  <ngx-govuk-service-navigation-item label="Your account" [link]="['/account']" />
  <ngx-govuk-service-navigation-item label="Your applications" [link]="['/applications']" />
  <ngx-govuk-service-navigation-item label="Sign out" [link]="['/signout']" />
</ngx-govuk-service-navigation>
```

When the router is at an item's `link`, the item is the current page. Its list item gets `govuk-service-navigation__item--active`, its link gets `aria-current="page"`, and its text sits in the `<strong class="govuk-service-navigation__active-fallback">` the GOV.UK markup uses for people who override colours. The query string and fragment do not matter: `/applications?page=2` is still the `/applications` page.

### The current section

To mark the item for `/applications` as the current section on a page below it, such as `/applications/ABC-123`, give the item a `section`:

```html
<ngx-govuk-service-navigation>
  <ngx-govuk-service-navigation-item label="Apply" link="/" section="/apply" />
  <ngx-govuk-service-navigation-item label="Your applications" link="/applications" section="/applications" />
</ngx-govuk-service-navigation>
```

The item is then in the current section at `/applications` and every address below it. It gets the same `--active` class and `<strong>` as the current page, with `aria-current="true"` in place of `"page"`. At the item's own `link` the page wins: `aria-current="page"`.

For the current page and the current section, a relative `section` or `link` is read from the root of the router.

### Marking an item by hand

`current` and `active` set the state yourself, for a case the router cannot tell: `[current]="true"` gives `aria-current="page"` and `[active]="true"` gives `aria-current="true"`. Either set to `false` switches the router's answer off for that state. Left unset, the router decides.

## Menu button on narrow screens

If the navigation has more than one item, a screen narrower than the GOV.UK tablet breakpoint shows a "Menu" button instead of the list. The button toggles the list, as the `govuk-frontend` service navigation script does:

- The button carries `aria-controls`, which names the `id` of the list, and `aria-expanded`, which is `true` while the list shows.
- On a wide screen the button has `hidden` and `aria-hidden="true"`, and the list always shows.
- Until the browser renders the component, and in a browser that cannot match media queries, the button stays hidden and the list shows.

The component reads the breakpoint from the `--govuk-breakpoint-tablet` property that the GOV.UK stylesheet sets, and uses `40.0625rem` if the property is empty. Each list gets a generated `id`, so two navigations on one page share no `id`.

The component runs this behaviour itself. Its button has no `govuk-js-service-navigation-toggle` class, so the `govuk-frontend` script does not toggle the menu a second time.

## API Reference

### GovUKServiceNavigationItemDirective Inputs

| Name      | Type                           | Required | Description                                                                                                           |
| --------- | ------------------------------ | -------- | --------------------------------------------------------------------------------------------------------------------- |
| `label`   | `string`                       | Yes      | The text label for the navigation item                                                                                |
| `link`    | `string`, `any[]` or `UrlTree` | No       | The route to navigate to when the item is clicked. Compatible with Angular RouterLink                                 |
| `section` | `string`, `any[]` or `UrlTree` | No       | Where the item's section starts. The item is the current section at that address and below it (`aria-current="true"`) |
| `current` | `boolean`                      | No       | Forces the current-page state (`aria-current="page"`) on or off. Unset: on at the item's `link`                       |
| `active`  | `boolean`                      | No       | Forces the current-section state (`aria-current="true"`) on or off. Unset: on at or below `section`                   |
