import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
} from '@angular/forms';
import { Router } from '@angular/router';
import { GovUKBackLinkComponent } from 'ngx-govuk-frontend/back-link';
import { GovUKButtonComponent } from 'ngx-govuk-frontend/button';
import {
  DateInputParts,
  GovUKDateInputComponent,
} from 'ngx-govuk-frontend/date-input';
import { GovUKFieldsetComponent } from 'ngx-govuk-frontend/fieldset';
import { GovUKFormGroupComponent } from 'ngx-govuk-frontend/form-group';
import { GovUKTextInputComponent } from 'ngx-govuk-frontend/text-input';
import { ApplicationStore } from '../../application/application.store';
import {
  emailAnswer,
  requiredAnswer,
} from '../../question-page/answer-validators';
import { QuestionErrorSummaryComponent } from '../../question-page/question-error-summary.component';
import { injectQuestionErrors } from '../../question-page/question-errors';
import { injectReturnPath } from '../../question-page/return-path';

const DATE_OF_BIRTH_ID = 'date-of-birth';
const DATE_PARTS = ['day', 'month', 'year'] as const;
const EARLIEST_DATE_OF_BIRTH = '1900-01-01';

/** The "About you" task: the applicant's name, email address and date of birth. */
@Component({
  imports: [
    ReactiveFormsModule,
    GovUKBackLinkComponent,
    GovUKButtonComponent,
    GovUKDateInputComponent,
    GovUKFieldsetComponent,
    GovUKFormGroupComponent,
    GovUKTextInputComponent,
    QuestionErrorSummaryComponent,
  ],
  templateUrl: './about-you-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutYouPageComponent {
  private readonly store = inject(ApplicationStore);
  private readonly router = inject(Router);
  private readonly saved = this.store.answers('about-you');

  /** The task list, or the check-answers page when the user came to change an answer. */
  protected readonly returnPath = injectReturnPath();
  protected readonly earliestDateOfBirth = EARLIEST_DATE_OF_BIRTH;
  /** A date of birth must be in the past, so the latest is yesterday. */
  protected readonly latestDateOfBirth = localIsoDate(daysAgo(1));

  protected readonly form = new FormGroup({
    fullName: new FormControl(this.saved?.fullName ?? '', {
      nonNullable: true,
      validators: requiredAnswer,
    }),
    email: new FormControl(this.saved?.email ?? '', {
      nonNullable: true,
      validators: [requiredAnswer, emailAnswer],
    }),
    dateOfBirth: new FormControl<DateInputParts | null>(
      this.saved?.dateOfBirth ?? null,
      requiredAnswer,
    ),
  });

  protected readonly errors = injectQuestionErrors(this.form, {
    fullName: {
      targetId: 'full-name',
      message: () => 'Enter your full name',
    },
    email: {
      targetId: 'email',
      message: (errors) =>
        errors['required']
          ? 'Enter your email address'
          : 'Enter an email address in the correct format, like name@example.com',
    },
    dateOfBirth: {
      targetId: (errors) =>
        `${DATE_OF_BIRTH_ID}-${firstDatePartWithError(errors)}`,
      message: dateOfBirthMessage,
    },
  });

  protected onSubmit(): void {
    if (!this.errors.check()) {
      return;
    }
    const { fullName, email, dateOfBirth } = this.form.getRawValue();
    if (dateOfBirth === null) {
      return;
    }
    this.store.saveAnswers('about-you', {
      fullName: fullName.trim(),
      email: email.trim(),
      dateOfBirth,
    });
    void this.router.navigateByUrl(this.returnPath);
  }
}

function dateOfBirthMessage(errors: ValidationErrors): string {
  if (errors['required']) {
    return 'Enter your date of birth';
  }
  const missing = DATE_PARTS.filter(
    (part) => errors[`missing${capitalise(part)}`],
  );
  if (missing.length > 0) {
    return `Date of birth must include a ${missing.join(' and ')}`;
  }
  if (errors['dateTooLate']) {
    return 'Date of birth must be in the past';
  }
  if (errors['dateTooEarly']) {
    return 'Date of birth must be the same as or after 1 January 1900';
  }
  return 'Date of birth must be a real date';
}

/** The part the error summary links to: the first one the errors name, or the day. */
function firstDatePartWithError(
  errors: ValidationErrors,
): (typeof DATE_PARTS)[number] {
  return (
    DATE_PARTS.find(
      (part) =>
        errors[`missing${capitalise(part)}`] ||
        errors[`invalid${capitalise(part)}`],
    ) ?? 'day'
  );
}

function capitalise(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function daysAgo(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

/** `YYYY-MM-DD` in the user's time zone; `toISOString` would give the UTC date. */
function localIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}
