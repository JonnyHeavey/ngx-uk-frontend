import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  GovUKBreadcrumbDirective,
  GovUKBreadcrumbsComponent,
} from 'ngx-govuk-frontend/breadcrumbs';
import { GovUKInsetTextComponent } from 'ngx-govuk-frontend/inset-text';
import {
  GovUKSummaryListActionComponent,
  GovUKSummaryListCardActionsComponent,
  GovUKSummaryListCardComponent,
  GovUKSummaryListComponent,
  GovUKSummaryListItemComponent,
  GovUKSummaryListValueDirective,
} from 'ngx-govuk-frontend/summary-list';
import { GovUKTagComponent } from 'ngx-govuk-frontend/tag';
import { map } from 'rxjs';
import { summariseAnswers } from '../../application/answer-summary';
import {
  APPLICATION_STATUSES,
  canWithdraw,
} from '../../application/application-statuses';
import {
  APPLICATIONS_PATH,
  START_PATH,
  withdrawApplicationPath,
} from '../../application/application-tasks';
import { ApplicationStore } from '../../application/application.store';
import { submittedDate } from '../../application/submitted-date';

/**
 * One sent application: its status, what that means, and every answer it was
 * sent with. While it is not decided, its status card offers to withdraw it.
 */
@Component({
  imports: [
    RouterLink,
    GovUKBreadcrumbDirective,
    GovUKBreadcrumbsComponent,
    GovUKInsetTextComponent,
    GovUKSummaryListActionComponent,
    GovUKSummaryListCardActionsComponent,
    GovUKSummaryListCardComponent,
    GovUKSummaryListComponent,
    GovUKSummaryListItemComponent,
    GovUKSummaryListValueDirective,
    GovUKTagComponent,
  ],
  templateUrl: './application-detail-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApplicationDetailPageComponent {
  private readonly store = inject(ApplicationStore);

  protected readonly startPath = START_PATH;
  protected readonly applicationsPath = APPLICATIONS_PATH;

  private readonly reference = toSignal(
    inject(ActivatedRoute).paramMap.pipe(
      map((params) => params.get('reference') ?? ''),
    ),
    { initialValue: '' },
  );

  /**
   * What the page shows of the application the address names, or `null` when
   * the user has none with that reference.
   */
  protected readonly view = computed(() => {
    const application = this.store.findApplication(this.reference());
    if (application === null) {
      return null;
    }
    return {
      reference: application.reference,
      status: APPLICATION_STATUSES[application.status],
      withdrawPath: canWithdraw(application.status)
        ? withdrawApplicationPath(application.reference)
        : null,
      sentOn: submittedDate(application.submittedAt),
      sections: summariseAnswers(application.answers),
    };
  });
}
