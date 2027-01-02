import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  viewChild,
} from '@angular/core';
import { injectUniqueId } from '@ngx-uk-frontend/core/form-utils';

/** The kinds of notification banner. `'success'` confirms that an action worked. */
export type GovUKNotificationBannerType = 'success';

/**
 * This component implements the GOV.UK Design System notification banner component.
 * It provides users with important information relating to their task.
 *
 * A banner of type `'success'` is announced and takes focus when it appears,
 * as the `govuk-frontend` notification banner script does on page load.
 *
 * @see https://design-system.service.gov.uk/components/notification-banner/
 */
@Component({
  selector: 'ngx-govuk-notification-banner',
  templateUrl: './notification-banner.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GovUKNotificationBannerComponent {
  /**
   * The kind of banner. `'success'` adds the success style and `role="alert"`,
   * and moves focus to the banner when it appears. When you set none, the
   * banner is a `region` landmark and does not take focus.
   */
  readonly type = input<GovUKNotificationBannerType>();

  /**
   * The title of the notification banner. When you set none (or an empty
   * string), it is "Success" for a success banner and "Important" otherwise.
   */
  readonly title = input<string>();

  /**
   * The id of the title, which the banner's `aria-labelledby` names. When you
   * set none, the banner generates one that no other banner on the page has.
   */
  readonly titleId = input<string>();

  /** Stops a success banner taking focus when it appears. */
  readonly disableAutoFocus = input(false, { transform: booleanAttribute });

  protected readonly resolvedTitleId = injectUniqueId(
    'ngx-govuk-notification-banner-title',
    () => this.titleId(),
  );

  protected readonly isSuccess = computed(() => this.type() === 'success');

  protected readonly role = computed(() =>
    this.isSuccess() ? 'alert' : 'region',
  );

  protected readonly resolvedTitle = computed(
    () => this.title() || (this.isSuccess() ? 'Success' : 'Important'),
  );

  private readonly banner =
    viewChild.required<ElementRef<HTMLElement>>('banner');

  constructor() {
    afterNextRender(() => {
      if (this.role() === 'alert' && !this.disableAutoFocus()) {
        focusUntilBlur(this.banner().nativeElement);
      }
    });
  }
}

/**
 * Focuses the element, making it focusable with `tabindex="-1"` until it loses
 * focus if it has no tabindex of its own, as `govuk-frontend`'s `setFocus` does.
 */
function focusUntilBlur(element: HTMLElement): void {
  const addsTabIndex = !element.hasAttribute('tabindex');
  if (addsTabIndex) {
    element.setAttribute('tabindex', '-1');
    element.addEventListener(
      'blur',
      () => element.removeAttribute('tabindex'),
      { once: true },
    );
  }
  element.focus();
}
