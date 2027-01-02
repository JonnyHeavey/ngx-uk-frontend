# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [4.0.0] - Unreleased

### Breaking Changes

- **Angular 22 only.** The library accepts Angular `^22.0.0` (`@angular/common`, `core`, `forms`, `router` and `cdk`). It needs `@ngx-uk-frontend/core` 2.x. Version 3.x accepts Angular 20 and 21.
- **Service navigation item selector.** `ngx-govuk-service-navigaiton-item` is renamed `ngx-govuk-service-navigation-item`. The old selector matches nothing.
- **Date input value.** The bound control held a `YYYY-MM-DD` string for a full date, a `{ day, month, year }` object with zero-padded day and month for a partial date, or `null`. It holds a `DateInputParts` object (`{ day: string; month: string; year: string }`, exported from `ngx-govuk-frontend/date-input`) with the fields as typed, or `null` when all three fields are empty. An ISO string written to the control is not read: the fields stay empty and the control has the `invalidDate` error.
- **Date input validation.** The date input is one of its control's validators and does not call `setErrors` on the control. The error keys change:
  - `day_pattern`, `month_pattern` and `year_pattern` become `invalidDay`, `invalidMonth` and `invalidYear`.
  - `{ dateTooEarly: true, minDate }` becomes `dateTooEarly: { min }`, and `{ dateTooLate: true, maxDate }` becomes `dateTooLate: { max }`.
  - New keys: `missingDay`, `missingMonth`, `missingYear` and `invalidDate`.
- **Date input touched state.** Typing does not mark the control touched. Leaving the date input marks it touched.
- **File upload value.** The component did not write to its bound control. The control holds the chosen `File`, or `null` when no file is chosen, and a reset clears the native input.
- **Removed inputs.**
  - `autocomplete` from `ngx-govuk-checkbox`, `ngx-govuk-radio-group`, `ngx-govuk-file-upload` and `ngx-govuk-date-input`. It set nothing. Remove the binding.
  - `disabled` from `ngx-govuk-select`. It rendered nothing. Disable the bound form control instead.
  - `checked` from `ngx-govuk-checkbox`. It rendered nothing. Set the bound control's value instead.
- **Pagination links.** The links were `href="javascript:void(0)"` and needed no router. They are router links to the current address with the `page` query parameter set (other query parameters are kept), so the application must provide the Angular router. `pageChange`, `previousClick` and `nextClick` do not emit for a click with Ctrl, Meta, Shift or Alt held.
- **Cookie confirmation inputs.** `ngx-govuk-cookie-confirmation` requires `appName` and `choice` (`'accepted' | 'rejected'`, exported as `GovUKCookieChoice`). Its region was labelled "Cookies on [name of service]" and always said "You've accepted additional cookies". It is labelled "Cookies on {appName}" and states the `choice`.
- **Skip link.** `ngx-govuk-skip-link` does not let the browser follow its `href`. Activating it moves focus to the element that the fragment names, on the current page.
- **Footer links.** The `ngx-govuk-footer-link` element is not rendered in the page. `ngx-govuk-footer-links` renders the list item and the anchor, so attributes and directives on `ngx-govuk-footer-link`, such as `lang` or `routerLink`, are dropped. Put markup such as `<span lang="cy">` inside the link, and use `href` for the address.
- **Form group and fieldset markup.** `ngx-govuk-form-group` and `ngx-govuk-fieldset` do not render an inner `div.govuk-form-group`. The host element is the form group and carries `govuk-form-group`, `govuk-form-group--error` and `govuk-!-display-block`. Styles or tests that select `ngx-govuk-form-group > .govuk-form-group` must select the host. The `hidden` attribute does not hide either element; use `@if`.
- **Checkbox markup.** `ngx-govuk-checkbox` does not render a wrapping `div.govuk-checkboxes__item`. The host element carries `govuk-checkboxes__item`, so the `hidden` attribute does not hide it; use `@if`. Put the checkboxes of a set in one `div.govuk-checkboxes`.
- **Accordion id.** The accordion renders its `id` on `div.govuk-accordion` only. The `ngx-govuk-accordion` host carried it too, so the id was on the page twice. A selector such as `ngx-govuk-accordion#faq` matches nothing, and `document.getElementById` returns the inner `div`.
- **Service navigation current page.** The link of the item that matches the router's address has `aria-current="page"`. It had `aria-current="true"`, so a selector or test that looks for `[aria-current="true"]` on the current page matches nothing; select `[aria-current="page"]`. `aria-current="true"` marks an item in the current section; see `section`.
- **Task list items.** A task list item with neither `href` nor `link` renders its title in a `div`, without `govuk-task-list__item--with-link`. It was an anchor with no address and had the modifier class. A `noLink` item renders its title in a `div`; it was a `span`.
- **Breadcrumbs and summary list actions with no address.** A breadcrumb with no `link`, and a summary list action with neither `href` nor `link`, render their text without an anchor. Each was an anchor with no address.
- **Textarea with character count.** With `showCharacterCount` the textarea does not carry the native `maxlength`, so the user can type past the limit. The count shows "You have N characters too many" and the textarea shows the error style. Add `Validators.maxLength` to the control to stop an over-limit answer.
- **Links given both `href` and `link`.** A summary list action or a task list item with both follows `link`.
- **`routerLink` input renamed to `link`.** `ngx-govuk-summary-list-action` and `ngx-govuk-task-list-item` had a `routerLink` input. When the template that used them imported Angular's `RouterLink`, that directive also matched the element and set `tabindex="0"` on it. The parent component renders the link and not that element, so a click still navigated once. Rename `routerLink` to `link` on both. `link` takes a path, a commands array or a `UrlTree`, as the `link` of `ngx-govuk-service-navigation-item` does; `href` is unchanged. The link variant of `ngx-govuk-button`, new in this release, takes the same `link` input; see Added.
- **Inline styles.** The summary list action, the footer navigation section and the task list do not set `cursor: pointer` on their anchors.

### Added

- `ngx-govuk-form-group` and `ngx-govuk-fieldset` give their hint the id `{id}-hint` and their error message the id `{id}-error`. The text input, textarea, select, password input and file upload inside them set `aria-describedby` and `aria-invalid` from those ids.
- The form group, fieldset, radio group, date input, notification banner, service navigation and task list generate the ids they render when the consumer sets none, so two instances on a page share no id.
- The text input, textarea, select, password input, file upload and date input read their control's state as signals, so their error state updates in an application without Zone.js.
- `ngx-govuk-fieldset` has a `role` input, set on the `<fieldset>`.
- `ngx-govuk-pagination` has a `landmarkLabel` input, the accessible name of its `nav`. Default "Pagination".
- `ngx-govuk-cookie-banner` has a `viewHref` input and `ngx-govuk-cookie-confirmation` has a `settingsHref` input. Both default to `/cookies`.
- `ngx-govuk-notification-banner` has `type` (`'success'`, exported as `GovUKNotificationBannerType`), `disableAutoFocus` and `titleId` inputs. A success banner has `role="alert"`, is titled "Success" and takes focus when it appears. `title` is optional and defaults to "Important" for other banners.
- `ngx-govuk-service-navigation` shows a "Menu" button that toggles the list on a screen narrower than the GOV.UK tablet breakpoint, when it has more than one item. The open menu closes when a navigation ends or an item is followed.
- `ngx-govuk-button` renders a link, `<a role="button" draggable="false">`, when it has `href` or `link`. The link has the colours, the start icon when `start` is set, and the Space activation of the `govuk-frontend` button. `link` is a router link (a path, a commands array or a `UrlTree`) and wins over `href`, and `disabled` and `type` do not apply to a link. The button entry point imports `@angular/router`, which is already a peer dependency.
- `ngx-govuk-button` has a `type` input (`'submit'`, `'button'` or `'reset'`, exported as `GovUKButtonType`). Default `submit`. The inner `<button>` always renders `type`, and the button renders `data-module="govuk-button"`.
- `ngx-govuk-service-navigation-item` has `section`, `current` and `active` inputs:
  - `section` is a router link. The item is in the current section, with `aria-current="true"`, at that address and below it.
  - `current` and `active` set the current page and the current section by hand. `false` switches the router check off, and the current page wins over the current section.
  - Both states carry the `govuk-service-navigation__item--active` class and the `<strong>` fallback.
  - A relative `link` or `section` resolves from the router root for this check.
- `ngx-govuk-tabs` gives each tab and panel the `govuk-frontend` roles and ARIA attributes, and the left and right arrow keys move between tabs.
- New type exports: `DateInputParts` (`date-input`), `PaginationMode` (`pagination`), `Phase` (`phase-banner`), `GovUKTagColor` (`task-list`), `GovUKCookieChoice` (`cookie-banner`) and `GovUKNotificationBannerType` (`notification-banner`).

### Fixed

- A click on a checkbox or on its label changes the bound control once.
- A click on a radio label selects its option, and each radio group has its own `name`.
- The error summary moves keyboard focus to itself when it appears.
- An error summary link scrolls the field's legend or label into view, then focuses the field, as the `govuk-frontend` script does.
- The textarea's character count message always has an id, and the textarea's `aria-describedby` names it.
- Breadcrumb elements are not rendered inside a breadcrumb's link.
- `[spellcheck]="false"` on the text input renders `spellcheck="false"`.
- The header logo links to `logoLink`. It linked to `#`.
- `[start]="true"` on `ngx-govuk-button` adds `govuk-button--start`.
- The cookie banner's "Accept" and "Reject" buttons and the confirmation's "Hide" button render `type="button"`, so they do not submit a form around them.
- The current page in `ngx-govuk-service-navigation` ignores the query string and fragment. An item whose `link` is `/applications` is the current page at `/applications?page=2`. Before, the query parameters had to match.
- The cookie banner's "View cookies" and the confirmation's "change your cookie settings" links have an address, so they are in the tab order.
- Two notification banners on a page do not share the title id `govuk-notification-banner-title`.
- The tabs heading shows `title`. It was always "Contents".
- These inputs change the render; they had no effect: `autocomplete` and `extraClasses` on the select, `extraClasses` on the radio group, `width` and `fixedWidth` on the text input, `current` on a breadcrumb, and `expanded` on an accordion item.
- The footer links render a `<ul>` whose children are `<li>` elements, as the reference markup does.
- Form groups inside a fieldset, and checkboxes in a set, keep the Design System spacing between them.
- A task list item that cannot start yet shows its status in grey with `govuk-task-list__status--cannot-start-yet`. Each task link's `aria-describedby` names its hint and status.
- A summary list action or a task list item given only `href` renders that address. A `RouterLink` on the same anchor removed it.
- `ngx-govuk-tag` does not add an `undefined` class when `extraClasses` is unset.

## [3.0.0] - 2025-12-27

### Breaking Changes

- **Core 1.x.** The library needs `@ngx-uk-frontend/core` `^1.0.0`. Version 2.x needed `^0.0.4`. Core 1.0.0 accepts Angular `^21.0.0 || ^22.0.0`, so an application on Angular 20 does not satisfy the peer range of core. The library's own Angular peer range stays `^20.0.0 || ^21.0.0`.
- **Removed exports.** `GovUKPhase`, from `ngx-govuk-frontend/phase-banner`, is gone; use `Phase` from `@ngx-uk-frontend/core/phase-banner`. `GovUKCommonFormInputDirective`, from `ngx-govuk-frontend/form-utils`, is gone; use `CommonFormInputDirective` from `@ngx-uk-frontend/core/form-utils`.

### Internal

- The workspace moves to Angular 21 and Nx 22.3.3, with TypeScript 5.9.3, Storybook 10.1.10 and Jest 30.
- Twenty entry points, among them the accordion, the table and the form inputs, build on the base directives of `@ngx-uk-frontend/core`.

## [2.0.0] - 2025-06-15

### Breaking Changes

- Library now supports Angular versions v20 and v21. Support for v19 has been removed.
- Library now depends on govuk-frontend v5.10 which introduces a rebrand. See [govuk-frontend v5.10.0 release notes](https://github.com/alphagov/govuk-frontend/releases/tag/v5.10.0) for details.

## [1.0.1] - 2025-06-08

### Internal

- Internal implementation refactoring.

## [1.0.0] - 2025-05-23

### Added

**Initial library implementation** - Complete Angular component library implementing the GOV.UK Design System

#### Features

- **Reactive Forms Integration** - Seamless integration with Angular reactive forms
- **Router Integration** - Built-in support for Angular Router navigation
- **Signal-based APIs** - Modern Angular signal inputs and outputs
- **Standalone components** - All components are standalone and can be imported individually for optimal bundle size
- **Customizable Styling** - Follows GOV.UK Design System CSS classes
- **Full accessibility compliance** - Components follow GOV.UK Design System accessibility standards
- **Tree-shakable** - Import only the components you need
- **SSR Compatible** - Works with Angular Universal server-side rendering

#### Included Components

**Navigation & Layout:**

- `GovUKHeaderComponent` - Service header with logo and navigation
- `GovUKFooterComponent` - Service footer with links and meta information
- `GovUKBreadcrumbsComponent` - Breadcrumb navigation trail
- `GovUKServiceNavigationComponent` - Service-level navigation menu
- `GovUKSkipLinkComponent` - Skip to main content accessibility link
- `GovUKPhaseBannerComponent` - Alpha/Beta phase indicator banner

**Content & Information:**

- `GovUKPanelComponent` - Highlighted content panel for confirmations
- `GovUKDetailsComponent` - Collapsible content disclosure widget
- `GovUKInsetTextComponent` - Highlighted text content
- `GovUKWarningTextComponent` - Important warning messages
- `GovUKNotificationBannerComponent` - Important notifications and alerts
- `GovUKTagComponent` - Status and category tags
- `GovUKAccordionComponent` - Collapsible content sections
- `GovUKTabsComponent` - Tabbed content navigation

**Forms & Input:**

- `GovUKButtonComponent` - Primary, secondary, and warning buttons
- `GovUKTextInputComponent` - Single-line text input with prefix/suffix support
- `GovUKTextareaComponent` - Multi-line text input
- `GovUKPasswordInputComponent` - Password input with show/hide toggle
- `GovUKSelectComponent` - Dropdown selection input
- `GovUKRadioComponent` - Radio button selection
- `GovUKCheckboxComponent` - Checkbox selection
- `GovUKFileUploadComponent` - File upload input
- `GovUKDateInputComponent` - Date input with day/month/year fields
- `GovUKFieldsetComponent` - Form field grouping
- `GovUKFormGroupComponent` - Form control wrapper with labels and hints

**Data Display:**

- `GovUKTableComponent` - Data tables with sorting and formatting
- `GovUKSummaryListComponent` - Key-value pair summaries
- `GovUKTaskListComponent` - Task progress tracking lists
- `GovUKPaginationComponent` - Page navigation controls

**Error Handling:**

- `GovUKErrorSummaryComponent` - Form error summary at page top
- Integrated error messaging for all form components

**Utilities:**

- `GovUKCookieBannerComponent` - Cookie consent management
- Form utilities and validation helpers
- Value accessor directives for reactive forms integration
