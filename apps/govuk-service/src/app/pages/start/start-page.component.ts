import { ChangeDetectionStrategy, Component } from '@angular/core';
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
export class StartPageComponent {}
