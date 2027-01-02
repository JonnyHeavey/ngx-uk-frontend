# @ngx-uk-frontend/core/pagination

Secondary entry point of `@ngx-uk-frontend/core`: base directive for pagination. Import from `@ngx-uk-frontend/core/pagination`. A design system library extends each base directive in a component with its own selector and template; see the [core README](../README.md).

## Exports

- `PaginationDirective`: Base for pagination. It works out the pages to show, with an ellipsis for each gap, from `itemCount`, `itemsPerPage` and `currentPage`. Inputs: `itemCount`, `itemsPerPage`, `currentPage`, `previousTitle`, `previousLabel`, `nextTitle`, `nextLabel`. Outputs: `pageChange`, `previousClick`, `nextClick`.
