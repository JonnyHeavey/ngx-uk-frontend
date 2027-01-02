import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { GovUKBackLinkComponent } from 'ngx-govuk-frontend/back-link';
import { GovUKButtonComponent } from 'ngx-govuk-frontend/button';
import { GovUKCheckboxComponent } from 'ngx-govuk-frontend/checkbox';
import { GovUKFieldsetComponent } from 'ngx-govuk-frontend/fieldset';
import { GovUKFormGroupComponent } from 'ngx-govuk-frontend/form-group';
import {
  GovUKRadioGroupComponent,
  GovUKRadioOptionDirective,
} from 'ngx-govuk-frontend/radio';
import { GovUKTextareaComponent } from 'ngx-govuk-frontend/textarea';
import {
  BEE_SPECIES,
  BEEKEEPING_EXPERIENCE,
  BeekeepingExperience,
  BeeSpecies,
} from '../../application/answer-options';
import { BeesAnswers } from '../../application/application-tasks';
import { ApplicationStore } from '../../application/application.store';
import {
  anyTicked,
  requiredAnswer,
} from '../../question-page/answer-validators';
import { QuestionErrorSummaryComponent } from '../../question-page/question-error-summary.component';
import { injectQuestionErrors } from '../../question-page/question-errors';
import { injectReturnPath } from '../../question-page/return-path';

type YesOrNo = 'yes' | 'no';

const MOST_INSPECTION_DETAIL_CHARACTERS = 500;

/** The "Your bees" task: which bees the applicant keeps, and their experience. */
@Component({
  imports: [
    ReactiveFormsModule,
    GovUKBackLinkComponent,
    GovUKButtonComponent,
    GovUKCheckboxComponent,
    GovUKFieldsetComponent,
    GovUKFormGroupComponent,
    GovUKRadioGroupComponent,
    GovUKRadioOptionDirective,
    GovUKTextareaComponent,
    QuestionErrorSummaryComponent,
  ],
  templateUrl: './bees-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BeesPageComponent {
  private readonly store = inject(ApplicationStore);
  private readonly router = inject(Router);
  private readonly saved = this.store.answers('bees');

  /** The task list, or the check-answers page when the user came to change an answer. */
  protected readonly returnPath = injectReturnPath();
  protected readonly beeSpecies = BEE_SPECIES;
  protected readonly experienceOptions = BEEKEEPING_EXPERIENCE;
  protected readonly mostInspectionDetailCharacters =
    MOST_INSPECTION_DETAIL_CHARACTERS;

  protected readonly form = new FormGroup({
    species: speciesBoxes(this.saved?.species ?? []),
    experience: new FormControl<BeekeepingExperience | null>(
      this.saved?.experience ?? null,
      requiredAnswer,
    ),
    hasBeenInspected: new FormControl<YesOrNo | null>(
      this.saved === undefined
        ? null
        : this.saved.hasBeenInspected
          ? 'yes'
          : 'no',
      requiredAnswer,
    ),
    inspectionDetails: new FormControl(this.saved?.inspectionDetails ?? '', {
      nonNullable: true,
      validators: [
        requiredWhenInspected,
        Validators.maxLength(MOST_INSPECTION_DETAIL_CHARACTERS),
      ],
    }),
  });

  protected readonly errors = injectQuestionErrors(this.form, {
    species: {
      targetId: `species-${BEE_SPECIES[0].value}`,
      message: () => 'Select which bees you keep',
    },
    experience: {
      targetId: 'experience',
      message: () => 'Select how long you have kept bees',
    },
    hasBeenInspected: {
      targetId: 'has-been-inspected',
      message: () => 'Select yes if a bee inspector has visited your apiary',
    },
    inspectionDetails: {
      targetId: 'inspection-details',
      message: (errors) =>
        errors['required']
          ? 'Enter what the bee inspector found'
          : `What the bee inspector found must be ${MOST_INSPECTION_DETAIL_CHARACTERS} characters or less`,
    },
  });

  protected onSubmit(): void {
    // The details depend on the yes or no answer, which may have changed
    // since the details control last checked itself.
    this.form.controls.inspectionDetails.updateValueAndValidity();
    if (!this.errors.check()) {
      return;
    }
    const answers = toAnswers(this.form.getRawValue());
    if (answers === null) {
      return;
    }
    this.store.saveAnswers('bees', answers);
    void this.router.navigateByUrl(this.returnPath);
  }
}

/** One box per kind of bee, ticked for each kind saved; one must be ticked. */
function speciesBoxes(
  ticked: readonly BeeSpecies[],
): FormGroup<Record<BeeSpecies, FormControl<boolean>>> {
  const boxes = Object.fromEntries(
    BEE_SPECIES.map(({ value }) => [
      value,
      new FormControl(ticked.includes(value), { nonNullable: true }),
    ]),
  ) as Record<BeeSpecies, FormControl<boolean>>;
  return new FormGroup(boxes, anyTicked);
}

/** What the inspector found is needed only when an inspector has visited. */
function requiredWhenInspected(
  control: AbstractControl,
): ValidationErrors | null {
  const hasBeenInspected = control.parent?.get('hasBeenInspected')?.value;
  return hasBeenInspected === 'yes' ? requiredAnswer(control) : null;
}

function toAnswers(form: {
  species: Record<BeeSpecies, boolean>;
  experience: BeekeepingExperience | null;
  hasBeenInspected: YesOrNo | null;
  inspectionDetails: string;
}): BeesAnswers | null {
  if (form.experience === null || form.hasBeenInspected === null) {
    return null;
  }
  const hasBeenInspected = form.hasBeenInspected === 'yes';
  return {
    species: BEE_SPECIES.map(({ value }) => value).filter(
      (species) => form.species[species],
    ),
    experience: form.experience,
    hasBeenInspected,
    inspectionDetails: hasBeenInspected ? form.inspectionDetails.trim() : '',
  };
}
