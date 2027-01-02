import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import {
  GovUKErrorSummaryComponent,
  GovUKErrorSummaryItemDirective,
} from 'ngx-govuk-frontend/error-summary';
import { ErrorReport } from './question-errors';

/**
 * The error summary of a question page. It shows nothing while the page has
 * no errors.
 */
@Component({
  selector: 'ngx-govuk-frontend-question-error-summary',
  imports: [GovUKErrorSummaryComponent, GovUKErrorSummaryItemDirective],
  templateUrl: './question-error-summary.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuestionErrorSummaryComponent {
  /** The page's `QuestionErrors.report()`: the errors from the last submit. */
  readonly report = input.required<ErrorReport<string> | null>();

  /**
   * The report as a list of none or one. Tracked by attempt, so each failed
   * submit draws the summary again and it takes focus, as after a page load.
   */
  protected readonly reports = computed(() => {
    const report = this.report();
    return report === null ? [] : [report];
  });
}
