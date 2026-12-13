import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import {
  GovUKButtonComponent,
  GovUKButtonGroupComponent,
} from 'ngx-govuk-frontend/button';

/**
 * This component implements the confirmation message within the GOV.UK Design System cookie banner.
 * It displays after the user accepts or rejects cookies.
 *
 * @see https://design-system.service.gov.uk/components/cookie-banner/
 */
@Component({
  selector: 'ngx-govuk-cookie-confirmation',
  imports: [GovUKButtonComponent, GovUKButtonGroupComponent],
  templateUrl: './cookie-confirmation.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GovUKCookieConfirmationComponent {
  /** The name of the application or service, used in the region label. This input is required, as on the cookie banner. */
  readonly appName = input.required<string>();

  /** The address of the page where users change their cookie settings. Defaults to `/cookies`. */
  readonly settingsHref = input('/cookies');

  /** Event emitted when the user follows the link to change their cookie settings. */
  readonly changeSettings = output<void>();

  /** Event emitted when the user wants to hide the confirmation banner. */
  readonly hide = output<void>();
}
