# ngx-govuk-frontend/pagination

## Overview

The pagination component helps users navigate through a series of pages of search results or documents. This is an Angular implementation of the [GOV.UK Design System Pagination component](https://design-system.service.gov.uk/components/pagination/).

## Components

- `GovUKPaginationComponent` - The main pagination component

## Types

- `PaginationMode` - The type of the `mode` input: `'list' | 'block'`

## Navigation

Each link is an Angular router link to the current address, with the `page` query parameter set to the page that the link leads to. The link keeps the other query parameters of the address. The application must provide the router, for example with `provideRouter(routes)`.

The outputs emit when a user follows a link in the current view, by a click or with the Enter key. A click with a modifier key opens the address in a new tab or window, so the outputs do not emit for it.

## Usage

```typescript
import { GovUKPaginationComponent } from 'ngx-govuk-frontend/pagination';

@Component({
  // ...
  imports: [
    GovUKPaginationComponent
  ]
})
```

### Basic example with list-style pagination

```html
<ngx-govuk-pagination [itemCount]="100" [itemsPerPage]="10" [currentPage]="1" (pageChange)="onPageChange($event)"> </ngx-govuk-pagination>
```

```typescript
onPageChange(page: number) {
  // Handle page change logic
  console.log(`Navigating to page ${page}`);
}
```

### Block-style pagination

```html
<ngx-govuk-pagination mode="block" [itemCount]="5" [itemsPerPage]="1" [currentPage]="3" previousLabel="2 of 5" nextLabel="4 of 5" (previousClick)="onPreviousClick()" (nextClick)="onNextClick()"> </ngx-govuk-pagination>
```

```typescript
onPreviousClick() {
  // Handle previous page navigation
}

onNextClick() {
  // Handle next page navigation
}
```

### Customizing labels

```html
<ngx-govuk-pagination [itemCount]="50" [itemsPerPage]="10" [currentPage]="3" previousTitle="Previous page" nextTitle="Next page" (pageChange)="onPageChange($event)"> </ngx-govuk-pagination>
```

## API Reference

### Inputs

| Name            | Type             | Default        | Description                                                    |
| --------------- | ---------------- | -------------- | -------------------------------------------------------------- |
| `itemCount`     | `number`         | `0`            | Total number of items                                          |
| `itemsPerPage`  | `number`         | `10`           | Number of items per page                                       |
| `currentPage`   | `number`         | `1`            | Current page number (1-based)                                  |
| `mode`          | `PaginationMode` | `'list'`       | Pagination mode                                                |
| `landmarkLabel` | `string`         | `'Pagination'` | Accessible name of the pagination landmark (the `nav` element) |
| `previousTitle` | `string`         | `'Previous'`   | Title for the previous button                                  |
| `previousLabel` | `string \| null` | `null`         | Label for the previous button (additional context)             |
| `nextTitle`     | `string`         | `'Next'`       | Title for the next button                                      |
| `nextLabel`     | `string \| null` | `null`         | Label for the next button (additional context)                 |

### Outputs

| Name            | Type                   | Description                                                         |
| --------------- | ---------------------- | ------------------------------------------------------------------- |
| `pageChange`    | `EventEmitter<number>` | Emitted when a pagination item is clicked, provides the page number |
| `previousClick` | `EventEmitter<void>`   | Emitted when the previous link is clicked                           |
| `nextClick`     | `EventEmitter<void>`   | Emitted when the next link is clicked                               |
