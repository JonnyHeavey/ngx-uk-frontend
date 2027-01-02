# Error Summary Component

A component that implements the [GOV.UK Error Summary component](https://design-system.service.gov.uk/components/error-summary/).

Use this component at the top of a page to summarise any errors a user has made. When a user makes an error, you should show both an error summary and an error message next to each answer that contains an error.

## Usage

```html
<ngx-govuk-error-summary title="There is a problem">
  <ngx-govuk-error-summary-item text="Enter your full name" targetId="full-name"></ngx-govuk-error-summary-item>
  <ngx-govuk-error-summary-item text="The date your passport was issued must be in the past" targetId="passport-issued-year"></ngx-govuk-error-summary-item>
</ngx-govuk-error-summary>
```

## Focus

When the error summary renders, keyboard focus moves to it, so a screen reader announces the title and the list of errors. Render the component only while there are errors to show.

## Configuration

A plain click on an error link scrolls the field's legend or label into view, focuses the field and adds the field's fragment to the address, as the `govuk-frontend` script does. The legend is used for a radio or checkbox in a fieldset, and for a text input only when the legend and the input fit in half the viewport. Otherwise the label is used. A click with a modifier key is left to the browser.

Only when the field, or its legend or label, is missing does the link fall back to the Angular router's navigation to the fragment. That fallback scrolls only if anchor scrolling is enabled.

### Enable Anchor Scrolling

To make the fallback scroll, enable anchor scrolling in one of two ways:

1. With the Router Module:

```typescript
import { RouterModule } from '@angular/router';

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      anchorScrolling: 'enabled',
    }),
  ],
})
export class AppModule {}
```

2. With Standalone API using `withInMemoryScrolling`:

```typescript
import { provideRouter, withInMemoryScrolling } from '@angular/router';

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes, withInMemoryScrolling({ anchorScrolling: 'enabled' }))],
};
```

Without anchor scrolling, that fallback navigation changes the address but does not scroll.

## API Documentation

### Error Summary Component

#### Inputs

| Name    | Type     | Default                | Description                                             |
| ------- | -------- | ---------------------- | ------------------------------------------------------- |
| `title` | `string` | `'There is a problem'` | Text to use for the heading of the error summary block. |

### Error Summary Item Directive

#### Inputs

| Name       | Type     | Default | Description                                                                                               |
| ---------- | -------- | ------- | --------------------------------------------------------------------------------------------------------- |
| `text`     | `string` | -       | Text for the error link item. Required.                                                                   |
| `targetId` | `string` | -       | ID of the form field with the error. Required. The link's address is the current page with this fragment. |
