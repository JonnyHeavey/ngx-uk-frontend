import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonDirective } from '@ngx-uk-frontend/core/button';

/**
 * The color type for GovUK buttons
 * @typedef {('primary'|'secondary'|'warning'|'inverse')} GovUKButtonColorType
 * - 'primary' - Default blue button
 * - 'secondary' - Grey button for secondary actions
 * - 'warning' - Red warning button
 * - 'inverse' - White button on dark background
 */
export type GovUKButtonColorType =
  'primary' | 'secondary' | 'warning' | 'inverse';

/**
 * The `type` of a button element: `submit` (the default), `button` or `reset`.
 */
export type GovUKButtonType = 'submit' | 'button' | 'reset';

/**
 * This component implements the GOV.UK Design System button component.
 * It allows users to take actions, submit forms, or navigate to a new page.
 *
 * @see https://design-system.service.gov.uk/components/button/
 */
@Component({
  selector: 'ngx-govuk-button',
  imports: [NgTemplateOutlet, RouterLink],
  templateUrl: './button.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GovUKButtonComponent extends ButtonDirective {
  /**
   * Whether this is a start button: adds the `govuk-button--start` class and
   * the start icon (forward arrow). Defaults to false.
   */
  readonly start = input(false, { transform: booleanAttribute });

  /**
   * The color variant of the button. Defaults to 'primary'.
   * Can be 'primary', 'secondary', 'warning', or 'inverse'.
   */
  readonly color = input<GovUKButtonColorType>('primary');

  /**
   * The `type` of the button: `submit` (the default, as in the GOV.UK macro),
   * `button` or `reset`. Use `button` for a button that must not submit its
   * form. Ignored when the button is a link.
   */
  readonly type = input<GovUKButtonType>('submit');

  /**
   * Renders the button as a link (`<a role="button">`) to this URL. Use it for
   * a start button that goes to another page. Takes the place of `type`;
   * `disabled` does not apply to a link, as in the GOV.UK macro.
   */
  readonly href = input<string>();

  /**
   * Renders the button as a link that navigates inside the app with the
   * Angular router, given as a path, a commands array or a `UrlTree`. Takes
   * the place of `href` and `type`. The input is not called `routerLink`, so
   * Angular's `RouterLink` does not also match the host element.
   */
  readonly link = input<RouterLink['routerLink']>();

  protected readonly classes = computed(() => ({
    'govuk-button--secondary': this.color() === 'secondary',
    'govuk-button--warning': this.color() === 'warning',
    'govuk-button--inverse': this.color() === 'inverse',
    'govuk-button--start': this.start(),
  }));

  /**
   * Activates the link on Space, as a native button does and as the
   * govuk-frontend button module does for `role="button"`.
   */
  protected activateWithSpace(event: Event): void {
    event.preventDefault();
    (event.currentTarget as HTMLElement).click();
  }
}
