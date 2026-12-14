# @ngx-uk-frontend/core/tabs

Secondary entry point of `@ngx-uk-frontend/core`: base directives for tabs. Import from `@ngx-uk-frontend/core/tabs`. A design system library extends each base directive in a component with its own selector and template; see the [core README](../README.md).

## Exports

- `TabsDirective`: Base for a set of tabs. `activeTab` is the index of the selected tab and supports two-way binding. Inputs: `title`, `activeTab`. Outputs: `activeTabChange`.
- `TabDirective`: Base for one tab and its panel. Inputs: `id`, `title`.
