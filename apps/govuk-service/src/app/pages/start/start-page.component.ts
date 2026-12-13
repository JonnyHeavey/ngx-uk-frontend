import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { GovUKButtonComponent } from 'ngx-govuk-frontend/button';
import { GovUKDetailsComponent } from 'ngx-govuk-frontend/details';
import { GovUKInsetTextComponent } from 'ngx-govuk-frontend/inset-text';

/** The start page: what the service does, what to have ready, and the start button. */
@Component({
  imports: [
    GovUKButtonComponent,
    GovUKDetailsComponent,
    GovUKInsetTextComponent,
  ],
  templateUrl: './start-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StartPageComponent {
  private readonly router = inject(Router);

  /**
   * `ngx-govuk-button` renders only a `<button>`, so the start button
   * navigates from its click handler instead of being a link.
   */
  protected startApplication(): void {
    void this.router.navigateByUrl('/apply');
  }
}
