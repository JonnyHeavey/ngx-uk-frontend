import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { GovUKButtonComponent } from 'ngx-govuk-frontend/button';
import { GovUKFormGroupComponent } from 'ngx-govuk-frontend/form-group';
import { GovUKPasswordInputComponent } from 'ngx-govuk-frontend/password-input';
import { GovUKTextInputComponent } from 'ngx-govuk-frontend/text-input';
import { APPLICATIONS_PATH } from '../../application/application-tasks';
import { ApplicationStore } from '../../application/application.store';
import {
  emailAnswer,
  requiredAnswer,
} from '../../question-page/answer-validators';
import { QuestionErrorSummaryComponent } from '../../question-page/question-error-summary.component';
import { injectQuestionErrors } from '../../question-page/question-errors';

/**
 * Sign in: a simulated sign-in that accepts any email address and password,
 * then opens the list of the user's applications. Neither answer is kept.
 */
@Component({
  imports: [
    ReactiveFormsModule,
    GovUKButtonComponent,
    GovUKFormGroupComponent,
    GovUKPasswordInputComponent,
    GovUKTextInputComponent,
    QuestionErrorSummaryComponent,
  ],
  templateUrl: './sign-in-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignInPageComponent {
  private readonly store = inject(ApplicationStore);
  private readonly router = inject(Router);

  protected readonly form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [requiredAnswer, emailAnswer],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: requiredAnswer,
    }),
  });

  protected readonly errors = injectQuestionErrors(this.form, {
    email: {
      targetId: 'email',
      message: (errors) =>
        errors['required']
          ? 'Enter your email address'
          : 'Enter an email address in the correct format, like name@example.com',
    },
    password: {
      targetId: 'password',
      message: () => 'Enter your password',
    },
  });

  protected onSubmit(): void {
    if (!this.errors.check()) {
      return;
    }
    this.store.signIn();
    void this.router.navigateByUrl(APPLICATIONS_PATH);
  }
}
