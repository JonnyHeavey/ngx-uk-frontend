import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { injectUniqueId } from '@ngx-uk-frontend/core/form-utils';

/**
 * This component implements the GOV.UK Design System notification banner component.
 * It provides users with important information relating to their task.
 *
 * @see https://design-system.service.gov.uk/components/notification-banner/
 */
@Component({
  selector: 'ngx-govuk-notification-banner',
  templateUrl: './notification-banner.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GovUKNotificationBannerComponent {
  /** The title of the notification banner. This input is required. */
  readonly title = input.required<string>();

  /**
   * The id of the title, which the banner's `aria-labelledby` names. When you
   * set none, the banner generates one that no other banner on the page has.
   */
  readonly titleId = input<string>();

  protected readonly resolvedTitleId = injectUniqueId(
    'ngx-govuk-notification-banner-title',
    () => this.titleId(),
  );
}
