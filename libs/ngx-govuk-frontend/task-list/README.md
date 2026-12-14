# ngx-govuk-frontend/task-list

## Overview

The task list component helps users understand the tasks they need to complete, the order they need to complete tasks in, and when they have completed a task. This is an Angular implementation of the [GOV.UK Design System Task List pattern](https://design-system.service.gov.uk/patterns/task-list-pages/).

## Components, Directives and Types

- `GovUKTaskListComponent` - The main container component for a task list
- `GovUKTaskListItemDirective` - Applied to individual task list items
- `GovUKTagColor` - The type of the `tagColor` input, re-exported from `ngx-govuk-frontend/tag`

## Usage

```typescript
import {
  GovUKTaskListComponent,
  GovUKTaskListItemDirective
} from 'ngx-govuk-frontend/task-list';

@Component({
  // ...
  imports: [
    GovUKTaskListComponent,
    GovUKTaskListItemDirective
  ]
})
```

### Basic example

```html
<ngx-govuk-task-list>
  <ngx-govuk-task-list-item title="Check eligibility" href="/check-eligibility" statusText="Completed"> </ngx-govuk-task-list-item>

  <ngx-govuk-task-list-item title="Personal details" link="/personal-details" statusText="In progress" tagColor="blue"> </ngx-govuk-task-list-item>

  <ngx-govuk-task-list-item title="Submit application" noLink="true" statusText="Cannot start yet"> </ngx-govuk-task-list-item>
</ngx-govuk-task-list>
```

### With hints

```html
<ngx-govuk-task-list>
  <ngx-govuk-task-list-item title="Review your answers" link="/review" hint="Check your application before submitting" statusText="Not started" tagColor="grey"> </ngx-govuk-task-list-item>

  <ngx-govuk-task-list-item title="Declaration" link="/declaration" hint="Agree to our terms and conditions" statusText="Not started" tagColor="grey"> </ngx-govuk-task-list-item>
</ngx-govuk-task-list>
```

### With custom status tags

```html
<ngx-govuk-task-list>
  <ngx-govuk-task-list-item title="Personal details" link="/personal-details" statusText="Completed" tagColor="green"> </ngx-govuk-task-list-item>

  <ngx-govuk-task-list-item title="Employment history" link="/employment" statusText="In progress" tagColor="blue"> </ngx-govuk-task-list-item>

  <ngx-govuk-task-list-item title="References" link="/references" statusText="Not started" tagColor="grey"> </ngx-govuk-task-list-item>
</ngx-govuk-task-list>
```

## API Reference

### GovUKTaskListItemDirective Inputs

| Name         | Type                                      | Required | Description                                                                                                                    |
| ------------ | ----------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `title`      | `string`                                  | Yes      | The title of the task to display                                                                                               |
| `statusText` | `string`                                  | Yes      | Text to display as the status of the task                                                                                      |
| `href`       | `string`                                  | No       | URL for the task link, which the browser loads                                                                                 |
| `link`       | `string \| readonly unknown[] \| UrlTree` | No       | Angular router link for the task, which the router follows; it wins over `href` when both are set                              |
| `hint`       | `string`                                  | No       | Hint text to display below the task title                                                                                      |
| `tagColor`   | `GovUKTagColor`                           | No       | Color of the tag to use for the status (if provided, status will be shown as a tag)                                            |
| `noLink`     | `boolean`                                 | No       | When true, the task item will not be rendered as a link, and its status is shown as one that cannot start yet (default: false) |

## Markup

Each item renders as the `govuk-frontend` 5.x reference does:

- A task's title is a link only when the task has an address (`href` or `link`) and is not `noLink`. Only then does the item have `govuk-task-list__item--with-link`, and the link's `aria-describedby` names the hint, when there is one, and then the status, so a screen reader announces the status with the task.
- A task with no address renders its title as plain text in a `div`. A task with `noLink` does too, and its status carries `govuk-task-list__status--cannot-start-yet`, which shows it in grey. Use it for a task that cannot start yet.
- The hint has the id `{id}-{n}-hint` and the status `{id}-{n}-status`, where `{id}` is generated and unique on the page and `n` counts the items from 1.
