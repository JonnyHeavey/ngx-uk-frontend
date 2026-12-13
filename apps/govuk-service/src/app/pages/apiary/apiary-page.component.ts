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
import { GovUKFieldsetComponent } from 'ngx-govuk-frontend/fieldset';
import { GovUKFormGroupComponent } from 'ngx-govuk-frontend/form-group';
import {
  GovUKRadioGroupComponent,
  GovUKRadioOptionDirective,
} from 'ngx-govuk-frontend/radio';
import {
  GovUKSelectComponent,
  GovUKSelectOption,
} from 'ngx-govuk-frontend/select';
import { GovUKTextInputComponent } from 'ngx-govuk-frontend/text-input';
import {
  APIARY_REGIONS,
  APIARY_TYPES,
  ApiaryRegion,
  ApiaryType,
} from '../../application/answer-options';
import { ApplicationStore } from '../../application/application.store';
import {
  postcodeAnswer,
  requiredAnswer,
  wholeNumberAnswer,
} from '../../question-page/answer-validators';
import { QuestionErrorSummaryComponent } from '../../question-page/question-error-summary.component';
import { injectQuestionErrors } from '../../question-page/question-errors';
import { injectReturnPath } from '../../question-page/return-path';

const FEWEST_HIVES = 1;
const MOST_HIVES = 500;

/** The "Your apiary" task: where the hives are, and how many. */
@Component({
  imports: [
    ReactiveFormsModule,
    GovUKBackLinkComponent,
    GovUKButtonComponent,
    GovUKFieldsetComponent,
    GovUKFormGroupComponent,
    GovUKRadioGroupComponent,
    GovUKRadioOptionDirective,
    GovUKSelectComponent,
    GovUKTextInputComponent,
    QuestionErrorSummaryComponent,
  ],
  templateUrl: './apiary-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApiaryPageComponent {
  private readonly store = inject(ApplicationStore);
  private readonly router = inject(Router);
  private readonly saved = this.store.answers('apiary');

  /** The task list, or the check-answers page when the user came to change an answer. */
  protected readonly returnPath = injectReturnPath();
  protected readonly apiaryTypes = APIARY_TYPES;
  protected readonly regionOptions: GovUKSelectOption[] = [
    { value: '', label: 'Choose a region' },
    ...APIARY_REGIONS,
  ];

  protected readonly form = new FormGroup({
    street: new FormControl(this.saved?.street ?? '', {
      nonNullable: true,
      validators: requiredAnswer,
    }),
    town: new FormControl(this.saved?.town ?? '', {
      nonNullable: true,
      validators: requiredAnswer,
    }),
    postcode: new FormControl(this.saved?.postcode ?? '', {
      nonNullable: true,
      validators: [requiredAnswer, postcodeAnswer],
    }),
    region: new FormControl<ApiaryRegion | ''>(this.saved?.region ?? '', {
      nonNullable: true,
      validators: requiredAnswer,
    }),
    apiaryType: new FormControl<ApiaryType | null>(
      this.saved?.apiaryType ?? null,
      requiredAnswer,
    ),
    hiveCount: new FormControl(
      this.saved === undefined ? '' : String(this.saved.hiveCount),
      {
        nonNullable: true,
        validators: [
          requiredAnswer,
          wholeNumberAnswer(FEWEST_HIVES, MOST_HIVES),
        ],
      },
    ),
  });

  protected readonly errors = injectQuestionErrors(this.form, {
    street: {
      targetId: 'apiary-street',
      message: () => 'Enter the building and street of the apiary',
    },
    town: {
      targetId: 'apiary-town',
      message: () => 'Enter the town or city of the apiary',
    },
    postcode: {
      targetId: 'apiary-postcode',
      message: (errors) =>
        errors['required']
          ? 'Enter the postcode of the apiary'
          : 'Enter a real postcode',
    },
    region: {
      targetId: 'apiary-region',
      message: () => 'Select the region the apiary is in',
    },
    apiaryType: {
      targetId: 'apiary-type',
      message: () => 'Select the type of apiary',
    },
    hiveCount: {
      targetId: 'hive-count',
      message: hiveCountMessage,
    },
  });

  protected onSubmit(): void {
    if (!this.errors.check()) {
      return;
    }
    const { street, town, postcode, region, apiaryType, hiveCount } =
      this.form.getRawValue();
    if (region === '' || apiaryType === null) {
      return;
    }
    this.store.saveAnswers('apiary', {
      street: street.trim(),
      town: town.trim(),
      postcode: postcode.trim().toUpperCase(),
      region,
      apiaryType,
      hiveCount: Number(hiveCount.trim()),
    });
    void this.router.navigateByUrl(this.returnPath);
  }
}

function hiveCountMessage(errors: ValidationErrors): string {
  if (errors['required']) {
    return 'Enter the number of hives';
  }
  if (errors['wholeNumber']) {
    return 'Number of hives must be a whole number';
  }
  return `Number of hives must be between ${FEWEST_HIVES} and ${MOST_HIVES}`;
}
