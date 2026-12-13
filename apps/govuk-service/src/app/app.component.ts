import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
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
} from 'ngx-govuk-frontend/footer';
import { GovUKHeaderComponent } from 'ngx-govuk-frontend/header';
import { GovUKPhaseBannerComponent } from 'ngx-govuk-frontend/phase-banner';
import {
  GovUKServiceNavigationComponent,
  GovUKServiceNavigationItemDirective,
} from 'ngx-govuk-frontend/service-navigation';
import { GovUKSkipLinkComponent } from 'ngx-govuk-frontend/skip-link';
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
  ],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  protected readonly serviceName = SERVICE_NAME;
  /** The user's answer to the cookie banner; `null` until they answer. */
  protected readonly cookieChoice = signal<GovUKCookieChoice | null>(null);
  protected readonly cookieMessageHidden = signal(false);

  /** Accepting or rejecting cookies replaces the banner with a confirmation of that choice. */
  protected setCookieChoice(choice: GovUKCookieChoice): void {
    this.cookieChoice.set(choice);
  }

  protected hideCookieMessage(): void {
    this.cookieMessageHidden.set(true);
  }
}
