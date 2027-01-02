# ngx-govuk-frontend/breadcrumbs

## GOV.UK Design System

This component follows the [GOV.UK Design System Breadcrumbs component](https://design-system.service.gov.uk/components/breadcrumbs/).

## Usage

### Import

```typescript
import {
  GovUKBreadcrumbsComponent,
  GovUKBreadcrumbDirective
} from 'ngx-govuk-frontend/breadcrumbs';

@Component({
  // ...
  imports: [
    GovUKBreadcrumbsComponent,
    GovUKBreadcrumbDirective
  ]
})
```

### Example

```html
<ngx-govuk-breadcrumbs>
  <ngx-govuk-breadcrumb link="/" label="Home" />
  <ngx-govuk-breadcrumb link="/section" label="Section" />
  <ngx-govuk-breadcrumb link="/section/page" label="Current Page" [current]="true" />
</ngx-govuk-breadcrumbs>
```

A breadcrumb with `[current]="true"` renders its label as text, not a link, on a list item marked `aria-current="page"`. `current` has no boolean attribute coercion, so bind it: write `[current]="true"`. The bare attribute `current` passes an empty string, which a strict template type check rejects and which otherwise counts as false.

### Dynamic example

```html
<ngx-govuk-breadcrumbs>
  @for (item of breadcrumbs; track item.text) {
  <ngx-govuk-breadcrumb [link]="item.link" [label]="item.text" />
  }
</ngx-govuk-breadcrumbs>
```

```typescript
breadcrumbs = [
  { text: 'Home', link: '/' },
  { text: 'Section', link: '/section' },
  { text: 'Current Page', link: '/section/page' },
];
```

## Inputs

### GovUKBreadcrumbDirective

| Name      | Type                       | Default | Description                                                               |
| --------- | -------------------------- | ------- | ------------------------------------------------------------------------- |
| `label`   | `string`                   |         | Required. The text of the breadcrumb.                                     |
| `link`    | `RouterLink['routerLink']` |         | The router link of the breadcrumb. Without it, the label renders as text. |
| `current` | `boolean`                  | `false` | Marks the breadcrumb as the current page: text with `aria-current`.       |
