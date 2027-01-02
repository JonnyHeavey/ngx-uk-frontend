import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  GovUKAccordionComponent,
  GovUKAccordionItemComponent,
} from 'ngx-govuk-frontend/accordion';
import {
  GovUKBreadcrumbDirective,
  GovUKBreadcrumbsComponent,
} from 'ngx-govuk-frontend/breadcrumbs';
import { GovUKDetailsComponent } from 'ngx-govuk-frontend/details';
import { GovUKWarningTextComponent } from 'ngx-govuk-frontend/warning-text';
import { START_PATH } from '../../application/application-tasks';

/** Keeping bees: guidance on what a licence holder must do, in sections the user opens. */
@Component({
  imports: [
    RouterLink,
    GovUKAccordionComponent,
    GovUKAccordionItemComponent,
    GovUKBreadcrumbsComponent,
    GovUKBreadcrumbDirective,
    GovUKDetailsComponent,
    GovUKWarningTextComponent,
  ],
  templateUrl: './guidance-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GuidancePageComponent {
  protected readonly startPath = START_PATH;
}
