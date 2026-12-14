# Changelog

All notable changes to `@ngx-uk-frontend/core` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - Unreleased

### Breaking Changes

- **Angular 22 only.** The library accepts Angular `^22.0.0` (`@angular/core`, `forms` and `router`). Version 1.x accepts Angular 21 and 22.
- **Base directives have no selector.** These directives lost their selectors and are base classes only. Extend them in a component or directive that has its own selector.

  | Directive                    | Removed selector         |
  | ---------------------------- | ------------------------ |
  | `TableDirective`             | `[libTable]`             |
  | `NotificationPanelDirective` | `[libNotificationPanel]` |
  | `ErrorSummaryDirective`      | `[libErrorSummary]`      |
  | `ErrorSummaryItemDirective`  | `error-summary-item`     |
  | `TextInputDirective`         | `[libTextInput]`         |
  | `RadioDirective`             | `[libRadio]`             |
  | `TextareaDirective`          | `[libTextarea]`          |
  | `FormGroupDirective`         | `[libFormGroup]`         |
  | `CheckboxDirective`          | `[libCheckbox]`          |
  | `SelectDirective`            | `[libSelect]`            |

- **Pagination exports.** `@ngx-uk-frontend/core/pagination` exported `PageItem` and `PaginationDirective`. It exports only `PaginationDirective`.
- **Pagination ellipsis.** The protected `createEllipsisItem()` takes the gap it stands for: `createEllipsisItem('start' | 'end')`. Ellipsis ids are `ellipsis-start` and `ellipsis-end`; they were `ellipsis-1`, `ellipsis-2` and so on.
- **Removed inputs.**
  - `SelectDirective` does not declare `disabled`. `GovScotSelectComponent` declares it, so the Scottish select keeps its API.
  - `CheckboxDirective` does not declare `checked`. `GovScotCheckboxComponent` declares it, so the Scottish checkbox keeps its API.

### Changed

- `ErrorSummaryDirective` moves focus, after its first render, to the element in the template that has `tabindex="-1"`. It focuses the host element only when the template has no such element. In 1.x it focused the host element.

### Added

- `@ngx-uk-frontend/core/form-utils` exports these helpers, which the [form-utils README](./form-utils/README.md) describes:
  - `injectControlState` and `ControlState`
  - `FIELD_CONTEXT`, `FieldContext`, `injectFieldAria`, `FieldAria` and `FieldAriaOptions`
  - `injectUniqueId` and `UniqueIdGenerator`
  - `inputCommonInputsWithoutAutocomplete`
- `FormGroupDirective` implements `FieldContext`: it has `fieldId`, `hintId`, `errorId` and `hasError`.
- `RadioDirective` has `groupId` and `optionId(index)`.
- `TextInputDirective` and `SelectDirective` have `controlState` and `fieldAria`. `TextareaDirective` has `controlState`.
