import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {
  GovUKCookieBannerComponent,
  GovUKCookieChoice,
  GovUKCookieConfirmationComponent,
} from 'ngx-govuk-frontend/cookie-banner';
import {
  GovUKFooterComponent,
  GovUKFooterLinkComponent,
  GovUKFooterLinksComponent,
  GovUKFooterMetaComponent,
  GovUKFooterNavigationComponent,
  GovUKFooterNavigationItemComponent,
  GovUKFooterNavigationSectionComponent,
} from 'ngx-govuk-frontend/footer';
import { GovUKHeaderComponent } from 'ngx-govuk-frontend/header';
import { GovUKPhaseBannerComponent } from 'ngx-govuk-frontend/phase-banner';
import {
  GovUKServiceNavigationComponent,
  GovUKServiceNavigationItemDirective,
} from 'ngx-govuk-frontend/service-navigation';
import { GovUKSkipLinkComponent } from 'ngx-govuk-frontend/skip-link';
import { ApplicationStore } from './application/application.store';
import { SERVICE_NAME } from './service-name';

/**
 * The GOV.UK page template every page of the service sits in: skip link,
 * cookie message, header, service navigation, phase banner with the
 * demonstration notice, one `<main>` in the width container, and footer.
 */
@Component({
  selector: 'ngx-govuk-frontend-root',
  imports: [
    RouterOutlet,
    GovUKSkipLinkComponent,
    GovUKCookieBannerComponent,
    GovUKCookieConfirmationComponent,
    GovUKHeaderComponent,
    GovUKServiceNavigationComponent,
    GovUKServiceNavigationItemDirective,
    GovUKPhaseBannerComponent,
    GovUKFooterComponent,
    GovUKFooterLinksComponent,
    GovUKFooterLinkComponent,
    GovUKFooterMetaComponent,
    GovUKFooterNavigationComponent,
    GovUKFooterNavigationSectionComponent,
    GovUKFooterNavigationItemComponent,
  ],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  private readonly store = inject(ApplicationStore);

  protected readonly serviceName = SERVICE_NAME;
  /** The user's answer to analytics cookies, kept for the session; the banner shows until there is one. */
  protected readonly cookieChoice = this.store.cookieChoice;
  /**
   * Whether the confirmation of an answer given in the banner shows. It is
   * not saved: as in the reference, it shows on the page where the user
   * answered, until they hide it or the page reloads.
   */
  protected readonly cookieConfirmationShown = signal(false);

  /** Accepting or rejecting cookies replaces the banner with a confirmation of that choice. */
  protected answerCookieBanner(choice: GovUKCookieChoice): void {
    this.store.setCookieChoice(choice);
    this.cookieConfirmationShown.set(true);
  }

  protected hideCookieConfirmation(): void {
    this.cookieConfirmationShown.set(false);
  }
}
