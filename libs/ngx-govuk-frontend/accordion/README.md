# Accordion Component

The accordion component lets users show and hide sections of related content on a page. It helps users view only the content they need by dividing information into manageable sections that can be expanded and collapsed.

## GOV.UK Design System

This component follows the [GOV.UK Design System Accordion component](https://design-system.service.gov.uk/components/accordion/).

## Usage

### Import

```typescript
import { Component } from '@angular/core';
import { GovUKAccordionComponent, GovUKAccordionItemComponent } from 'ngx-govuk-frontend/accordion';

@Component({
  selector: 'app-example',
  imports: [GovUKAccordionComponent, GovUKAccordionItemComponent],
  template: `
    <ngx-govuk-accordion id="accordion-default">
      <ngx-govuk-accordion-item itemId="section-1" heading="Section 1" summary="This is a summary of section 1">
        <p>This is the content for section 1.</p>
      </ngx-govuk-accordion-item>
      <ngx-govuk-accordion-item itemId="section-2" heading="Section 2">
        <p>This is the content for section 2.</p>
      </ngx-govuk-accordion-item>
    </ngx-govuk-accordion>
  `,
})
export class ExampleComponent {}
```

### Example

```html
<ngx-govuk-accordion id="accordion-default">
  <ngx-govuk-accordion-item itemId="section-1" heading="Section 1" summary="This is a summary of section 1">
    <p>This is the content for section 1.</p>
  </ngx-govuk-accordion-item>
  <ngx-govuk-accordion-item itemId="section-2" heading="Section 2">
    <p>This is the content for section 2.</p>
  </ngx-govuk-accordion-item>
</ngx-govuk-accordion>
```

### A section open when the page loads

```html
<ngx-govuk-accordion id="accordion-expanded">
  <ngx-govuk-accordion-item itemId="section-1" heading="Section 1" expanded>
    <p>This section is open when the accordion first renders.</p>
  </ngx-govuk-accordion-item>
</ngx-govuk-accordion>
```

An item marked `expanded` is open when the accordion first renders, and the user can close it. The accordion's `initialExpanded` input names items to open in the same way, by `itemId`.

## API Reference

### GovUKAccordionComponent

| Name              | Type       | Description                                                                                                             |
| ----------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------- |
| `id`              | `string`   | Required. The `id` of the accordion                                                                                     |
| `initialExpanded` | `string[]` | The `itemId` of each item to open when the accordion first renders with no item open                                    |
| `expandedItems`   | `string[]` | The `itemId` of each open item. Supports two-way binding: `[(expandedItems)]`; `expandedItemsChange` emits the new list |

### GovUKAccordionItemComponent

| Name       | Type      | Description                                        |
| ---------- | --------- | -------------------------------------------------- |
| `itemId`   | `string`  | Required. The `id` of the section                  |
| `heading`  | `string`  | Required. The text of the section heading          |
| `summary`  | `string`  | A summary line under the heading                   |
| `expanded` | `boolean` | Opens the section when the accordion first renders |
