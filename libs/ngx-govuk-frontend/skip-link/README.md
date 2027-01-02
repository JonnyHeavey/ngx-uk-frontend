# ngx-govuk-frontend/skip-link

## Overview

The skip link component allows keyboard users to bypass navigation elements and jump straight to the main content on a page. It is visually hidden until it receives keyboard focus. This is an Angular implementation of the [GOV.UK Design System Skip Link component](https://design-system.service.gov.uk/components/skip-link/).

## Components

- `GovUKSkipLinkComponent` - The main skip link component

## Usage

```typescript
import { GovUKSkipLinkComponent } from 'ngx-govuk-frontend/skip-link';

@Component({
  // ...
  imports: [
    GovUKSkipLinkComponent
  ]
})
```

### Basic example

```html
<ngx-govuk-skip-link href="#main-content">Skip to main content</ngx-govuk-skip-link>

<!-- Later in the document -->
<main id="main-content">
  <!-- Main content of the page -->
</main>
```

### With default target

If no `href` is provided, the component will default to targeting `#content`:

```html
<ngx-govuk-skip-link>Skip to main content</ngx-govuk-skip-link>

<!-- Later in the document -->
<main id="content">
  <!-- Main content of the page -->
</main>
```

### With custom text

```html
<ngx-govuk-skip-link href="#main-content">Skip to content</ngx-govuk-skip-link>
```

## Behaviour

Activating the link moves focus to the element whose id the `href` fragment names, and the page stays as it is, as with the `govuk-frontend` skip link script. The component does not let the browser follow the address: in an Angular application `#main-content` resolves against the `<base href>`, so following it would load the base address on any other page.

While the target has focus it has the `govuk-skip-link-focused-element` class and, if it has no `tabindex` of its own, `tabindex="-1"`; both are removed when focus leaves it. The browser handles the click itself when a modifier key is held or the page has no element with that id.

## Accessibility considerations

- The skip link should be the first focusable element on the page, or the first after the cookie banner when the page shows one (see the [cookie banner's Position section](../cookie-banner/README.md#position)).
- The `href` must be a fragment (`#` followed by the target's id) of an element on the page

## API Reference

### Inputs

| Name   | Type     | Default      | Description                                                 |
| ------ | -------- | ------------ | ----------------------------------------------------------- |
| `href` | `string` | `'#content'` | The ID of the element to skip to (including the `#` prefix) |
