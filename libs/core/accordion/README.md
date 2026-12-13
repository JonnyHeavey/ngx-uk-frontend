# @ngx-uk-frontend/core/accordion

Secondary entry point of `@ngx-uk-frontend/core`: base directives for an accordion and its items. Import from `@ngx-uk-frontend/core/accordion`. A design system library extends each base directive in a component with its own selector and template; see the [core README](../README.md).

## Exports

- `AccordionDirective`: Base for an accordion. It holds which items are open, and opens the `initialExpanded` items when it starts with no item open. Inputs: `id`, `initialExpanded`, `expandedItems`. Outputs: `expandedItemsChange`.
- `AccordionItemDirective`: Base for one section of an accordion. Inputs: `itemId`, `heading`, `summary`, `expanded`.
