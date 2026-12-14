# @ngx-uk-frontend/core

Base directives and form utilities that `ngx-govuk-frontend` and `ngx-govscot-frontend` build upon. This page is for people who build or change a design system library in this repository. To build a service, use one of those libraries.

## Overview

Each entry point holds base directives for one component, such as `@ngx-uk-frontend/core/details`. A base directive declares the component's inputs, outputs and state, and has no selector and no template. A design system library extends it in a component that has its own selector and renders the design system's markup:

```typescript
import { Component } from '@angular/core';
import { DetailsDirective } from '@ngx-uk-frontend/core/details';

@Component({
  selector: 'my-design-system-details',
  template: `
    <details>
      <summary>{{ summary() }}</summary>
      <ng-content />
    </details>
  `,
})
export class MyDetailsComponent extends DetailsDirective {}
```

`@ngx-uk-frontend/core/form-utils` holds the helpers that form controls share: the bound control's state as signals, the field context that ties a hint and an error message to a control, and generated ids that are unique on the page. Its README describes them.

The README in each entry point folder lists what the entry point exports.

## Version Compatibility

| @ngx-uk-frontend/core Version | Angular Version Support |
| ----------------------------- | ----------------------- |
| 1.x                           | 21, 22                  |
| 2.x                           | 22                      |

The [changelog](./CHANGELOG.md) lists the changes in each version.

## Building

Run `nx build core` to build the library. The build artifacts will be stored in the `dist/` directory.

## Running unit tests

Run `nx test core` to execute the unit tests via [Jest](https://jestjs.io).
