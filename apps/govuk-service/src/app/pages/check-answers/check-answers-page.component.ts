import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { GovUKBackLinkComponent } from 'ngx-govuk-frontend/back-link';
import { GovUKButtonComponent } from 'ngx-govuk-frontend/button';
import { GovUKCheckboxComponent } from 'ngx-govuk-frontend/checkbox';
import { GovUKFieldsetComponent } from 'ngx-govuk-frontend/fieldset';
import {
  GovUKSummaryListActionComponent,
  GovUKSummaryListActionsComponent,
  GovUKSummaryListCardComponent,
  GovUKSummaryListComponent,
  GovUKSummaryListItemComponent,
  GovUKSummaryListValueDirective,
} from 'ngx-govuk-frontend/summary-list';
import { summariseAnswers } from '../../application/answer-summary';
import {
  changeAnswersPath,
  CONFIRMATION_PATH,
  TASK_LIST_PATH,
} from '../../application/application-tasks';
import { ApplicationStore } from '../../application/application.store';
import { QuestionErrorSummaryComponent } from '../../question-page/question-error-summary.component';
import { injectQuestionErrors } from '../../question-page/question-errors';

/**
 * Check your answers: every answer of the application, each with a link to
 * change it, and the declaration the user accepts to send the application.
 */
@Component({
  imports: [
    ReactiveFormsModule,
    GovUKBackLinkComponent,
    GovUKButtonComponent,
    GovUKCheckboxComponent,
    GovUKFieldsetComponent,
    GovUKSummaryListActionComponent,
    GovUKSummaryListActionsComponent,
    GovUKSummaryListCardComponent,
    GovUKSummaryListComponent,
    GovUKSummaryListItemComponent,
    GovUKSummaryListValueDirective,
    QuestionErrorSummaryComponent,
  ],
  templateUrl: './check-answers-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckAnswersPageComponent {
  private readonly store = inject(ApplicationStore);
  private readonly router = inject(Router);

  protected readonly taskListPath = TASK_LIST_PATH;
  protected readonly changePath = changeAnswersPath;

  /** Every answer, by task; empty once the application has been sent. */
  protected readonly sections = computed(() => {
    const answers = this.store.completedAnswers();
    return answers === null ? [] : summariseAnswers(answers);
  });

  protected readonly form = new FormGroup({
    declaration: new FormControl(false, {
      nonNullable: true,
      validators: Validators.requiredTrue,
    }),
  });

  protected readonly errors = injectQuestionErrors(this.form, {
    declaration: {
      targetId: 'declaration',
      message: () => 'Confirm that the information you have given is correct',
    },
  });

  protected onSubmit(): void {
    if (!this.errors.check()) {
      return;
    }
    const application = this.store.submitApplication();
    void this.router.navigateByUrl(
      application === null ? TASK_LIST_PATH : CONFIRMATION_PATH,
    );
  }
}
