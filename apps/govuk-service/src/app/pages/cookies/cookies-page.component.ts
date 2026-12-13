import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { GovUKButtonComponent } from 'ngx-govuk-frontend/button';
import { GovUKCookieChoice } from 'ngx-govuk-frontend/cookie-banner';
import { GovUKFieldsetComponent } from 'ngx-govuk-frontend/fieldset';
import { GovUKNotificationBannerComponent } from 'ngx-govuk-frontend/notification-banner';
import {
  GovUKRadioGroupComponent,
  GovUKRadioOptionDirective,
} from 'ngx-govuk-frontend/radio';
import {
  GovUKTableColumn,
  GovUKTableComponent,
} from 'ngx-govuk-frontend/table';
import { ApplicationStore } from '../../application/application.store';

/** A row of the table of what the service saves in the browser. */
interface StoredItem {
  readonly name: string;
  readonly purpose: string;
  readonly expires: string;
}

/**
 * Cookies: what the service saves in the browser, and the user's answer to
 * analytics cookies, which they can change here. The answer is the one the
 * cookie banner records, so the banner does not show once it is saved.
 */
@Component({
  imports: [
    ReactiveFormsModule,
    GovUKButtonComponent,
    GovUKFieldsetComponent,
    GovUKNotificationBannerComponent,
    GovUKRadioGroupComponent,
    GovUKRadioOptionDirective,
    GovUKTableComponent,
  ],
  templateUrl: './cookies-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CookiesPageComponent {
  private readonly store = inject(ApplicationStore);

  protected readonly essentialColumns: GovUKTableColumn[] = [
    { header: 'Name', key: 'name', isRowHeader: true },
    { header: 'Purpose', key: 'purpose' },
    { header: 'Expires', key: 'expires' },
  ];

  protected readonly essentialItems: StoredItem[] = [
    {
      name: 'beekeeping-licence-service',
      purpose:
        'Saves your answers, the applications you have sent and your cookie settings',
      expires: 'When you close your browser',
    },
  ];

  /** Analytics cookies stay off until the user accepts them. */
  protected readonly form = new FormGroup({
    analytics: new FormControl<GovUKCookieChoice>('rejected', {
      nonNullable: true,
    }),
  });

  /** How many times the user has saved their settings on this visit to the page. */
  private readonly saveCount = signal(0);

  /**
   * The success banner to show: none before the user saves, then one per
   * save. The template tracks it by the count, so each save renders a new
   * banner, which is announced and takes focus as the first one did.
   */
  protected readonly successBanner = computed(() => {
    const count = this.saveCount();
    return count === 0 ? [] : [count];
  });

  constructor() {
    // The cookie banner can answer while this page is open, so the radios follow the saved answer.
    effect(() => {
      const choice = this.store.cookieChoice();
      if (choice !== null) {
        this.form.controls.analytics.setValue(choice);
      }
    });
  }

  protected onSubmit(): void {
    this.store.setCookieChoice(this.form.controls.analytics.value);
    this.saveCount.update((count) => count + 1);
  }
}
