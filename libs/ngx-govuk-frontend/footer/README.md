# ngx-govuk-frontend/footer

## Overview

The footer component shows users copyright information, links to other pages, and information about the website. This is an Angular implementation of the [GOV.UK Design System Footer component](https://design-system.service.gov.uk/components/footer/).

## Components

- `GovUKFooterComponent` - The main footer container component
- `GovUKFooterLinkComponent` - For individual footer links
- `GovUKFooterLinksComponent` - Container for a group of footer links
- `GovUKFooterMetaComponent` - For meta information in the footer
- `GovUKFooterNavigationComponent` - Container for footer navigation sections
- `GovUKFooterNavigationSectionComponent` - Container for a section of navigation
- `GovUKFooterNavigationItemComponent` - For individual navigation items

## Usage

```typescript
import {
  GovUKFooterComponent,
  GovUKFooterLinkComponent,
  GovUKFooterLinksComponent,
  GovUKFooterMetaComponent,
  GovUKFooterNavigationComponent,
  GovUKFooterNavigationSectionComponent,
  GovUKFooterNavigationItemComponent
} from 'ngx-govuk-frontend/footer';

@Component({
  // ...
  imports: [
    GovUKFooterComponent,
    GovUKFooterLinkComponent,
    GovUKFooterLinksComponent,
    GovUKFooterMetaComponent,
    GovUKFooterNavigationComponent,
    GovUKFooterNavigationSectionComponent,
    GovUKFooterNavigationItemComponent
  ]
})
```

### Basic example

```html
<ngx-govuk-footer>
  <ngx-govuk-footer-links>
    <ngx-govuk-footer-link href="/accessibility">Accessibility statement</ngx-govuk-footer-link>
    <ngx-govuk-footer-link href="/cookies">Cookies</ngx-govuk-footer-link>
    <ngx-govuk-footer-link href="/privacy">Privacy policy</ngx-govuk-footer-link>
    <ngx-govuk-footer-link href="https://www.gov.wales"><span lang="cy">Cymraeg</span></ngx-govuk-footer-link>
  </ngx-govuk-footer-links>
  <ngx-govuk-footer-meta>
    Built by the
    <a class="govuk-footer__link" href="https://www.gov.uk/government/organisations/government-digital-service">Government Digital Service</a>
  </ngx-govuk-footer-meta>
</ngx-govuk-footer>
```

The footer renders the Open Government Licence statement and the Crown copyright link itself.

### Footer links

`ngx-govuk-footer-links` renders each `ngx-govuk-footer-link` it holds as a `<li class="govuk-footer__inline-list-item">` in a `<ul class="govuk-footer__inline-list">`, with the link's text in a `govuk-footer__link` anchor, as the GOV.UK Design System does. `href` sets the anchor's address; without it the anchor has none.

The `ngx-govuk-footer-link` element itself is not rendered, so attributes and directives you put on it, such as `lang` or `routerLink`, do not reach the page. Put markup such as `<span lang="cy">` inside it instead. `ngx-govuk-footer-navigation-item` works the same way.

### With navigation sections

```html
<ngx-govuk-footer>
  <ngx-govuk-footer-navigation>
    <ngx-govuk-footer-navigation-section title="Services and information">
      <ngx-govuk-footer-navigation-item href="/browse/benefits">Benefits</ngx-govuk-footer-navigation-item>
      <ngx-govuk-footer-navigation-item href="/browse/births-deaths-marriages">Births, deaths, marriages and care</ngx-govuk-footer-navigation-item>
      <ngx-govuk-footer-navigation-item href="/browse/business">Business and self-employed</ngx-govuk-footer-navigation-item>
      <ngx-govuk-footer-navigation-item href="/browse/education">Education and learning</ngx-govuk-footer-navigation-item>
    </ngx-govuk-footer-navigation-section>

    <ngx-govuk-footer-navigation-section title="Departments and policy">
      <ngx-govuk-footer-navigation-item href="/government/organisations">Departments</ngx-govuk-footer-navigation-item>
      <ngx-govuk-footer-navigation-item href="/news-and-communications">News</ngx-govuk-footer-navigation-item>
      <ngx-govuk-footer-navigation-item href="/search/policy">Policies</ngx-govuk-footer-navigation-item>
    </ngx-govuk-footer-navigation-section>
  </ngx-govuk-footer-navigation>

  <ngx-govuk-footer-meta>
    <!-- Meta content as in basic example -->
  </ngx-govuk-footer-meta>
</ngx-govuk-footer>
```

## API Reference

### GovUKFooterLinkComponent and GovUKFooterNavigationItemComponent

| Name   | Type     | Description             |
| ------ | -------- | ----------------------- |
| `href` | `string` | The address of the link |

### GovUKFooterNavigationSectionComponent

| Name      | Type     | Default  | Description                                                                                                |
| --------- | -------- | -------- | ---------------------------------------------------------------------------------------------------------- |
| `title`   | `string` | -        | Required. The heading of the section                                                                       |
| `columns` | `number` | `1`      | The number of columns the links sit in. A value above 1 adds `govuk-footer__list--columns-{columns}`       |
| `width`   | `string` | `'full'` | The width of the section in the grid, such as `one-half` or `two-thirds`: adds `govuk-grid-column-{width}` |
