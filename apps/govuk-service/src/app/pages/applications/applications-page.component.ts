import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { GovUKNotificationBannerComponent } from 'ngx-govuk-frontend/notification-banner';
import { GovUKPaginationComponent } from 'ngx-govuk-frontend/pagination';
import {
  GovUKSummaryListComponent,
  GovUKSummaryListItemComponent,
} from 'ngx-govuk-frontend/summary-list';
import { GovUKTabComponent, GovUKTabsComponent } from 'ngx-govuk-frontend/tabs';
import { GovUKTagComponent } from 'ngx-govuk-frontend/tag';
import { map } from 'rxjs';
import { APPLICATION_STATUSES } from '../../application/application-statuses';
import {
  applicationPath,
  START_PATH,
} from '../../application/application-tasks';
import {
  ApplicationStore,
  SubmittedApplication,
} from '../../application/application.store';
import { submittedDate } from '../../application/submitted-date';

/** How many applications one page of the list shows. */
export const APPLICATIONS_PER_PAGE = 5;

/**
 * Your applications: the user's sent applications, newest first, a page at a
 * time, with what each status means on a second tab.
 */
@Component({
  imports: [
    RouterLink,
    GovUKNotificationBannerComponent,
    GovUKPaginationComponent,
    GovUKSummaryListComponent,
    GovUKSummaryListItemComponent,
    GovUKTabComponent,
    GovUKTabsComponent,
    GovUKTagComponent,
  ],
  templateUrl: './applications-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApplicationsPageComponent {
  private readonly store = inject(ApplicationStore);

  protected readonly startPath = START_PATH;
  protected readonly perPage = APPLICATIONS_PER_PAGE;
  protected readonly statuses = Object.values(APPLICATION_STATUSES);
  protected readonly statusOf = (application: SubmittedApplication) =>
    APPLICATION_STATUSES[application.status];
  protected readonly detailPath = applicationPath;
  protected readonly dateOf = submittedDate;

  /** The page number the address asks for; any value that is not a whole number reads as 1. */
  private readonly requestedPage = toSignal(
    inject(ActivatedRoute).queryParamMap.pipe(
      map((params) => Number(params.get('page'))),
    ),
    { initialValue: 1 },
  );

  protected readonly applications = computed(() =>
    [...this.store.submittedApplications()].sort((a, b) =>
      b.submittedAt.localeCompare(a.submittedAt),
    ),
  );

  protected readonly pageCount = computed(() =>
    Math.max(1, Math.ceil(this.applications().length / APPLICATIONS_PER_PAGE)),
  );

  /** The page shown: the one asked for, kept within the pages there are. */
  protected readonly currentPage = computed(() => {
    const requested = this.requestedPage();
    if (!Number.isInteger(requested) || requested < 1) {
      return 1;
    }
    return Math.min(requested, this.pageCount());
  });

  protected readonly pageOfApplications = computed(() => {
    const start = (this.currentPage() - 1) * APPLICATIONS_PER_PAGE;
    return this.applications().slice(start, start + APPLICATIONS_PER_PAGE);
  });
}
