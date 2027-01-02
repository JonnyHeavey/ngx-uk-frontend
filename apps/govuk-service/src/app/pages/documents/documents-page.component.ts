import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
} from '@angular/forms';
import { Router } from '@angular/router';
import { GovUKBackLinkComponent } from 'ngx-govuk-frontend/back-link';
import { GovUKButtonComponent } from 'ngx-govuk-frontend/button';
import { GovUKDetailsComponent } from 'ngx-govuk-frontend/details';
import { GovUKFileUploadComponent } from 'ngx-govuk-frontend/file-upload';
import { GovUKFormGroupComponent } from 'ngx-govuk-frontend/form-group';
import { GovUKWarningTextComponent } from 'ngx-govuk-frontend/warning-text';
import { ApplicationStore } from '../../application/application.store';
import { requiredAnswer } from '../../question-page/answer-validators';
import { QuestionErrorSummaryComponent } from '../../question-page/question-error-summary.component';
import { injectQuestionErrors } from '../../question-page/question-errors';
import { injectReturnPath } from '../../question-page/return-path';

const ACCEPTED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png'] as const;
const MOST_MEGABYTES = 10;
const MOST_BYTES = MOST_MEGABYTES * 1024 * 1024;

/**
 * The "Site plan" task: the applicant uploads a plan of the apiary. The
 * service keeps the file's name, not the file, so a page opened after an
 * upload shows that name and needs no new file to be saved again.
 */
@Component({
  imports: [
    ReactiveFormsModule,
    GovUKBackLinkComponent,
    GovUKButtonComponent,
    GovUKDetailsComponent,
    GovUKFileUploadComponent,
    GovUKFormGroupComponent,
    GovUKWarningTextComponent,
    QuestionErrorSummaryComponent,
  ],
  templateUrl: './documents-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocumentsPageComponent {
  private readonly store = inject(ApplicationStore);
  private readonly router = inject(Router);

  /** The task list, or the check-answers page when the user came to change an answer. */
  protected readonly returnPath = injectReturnPath();
  protected readonly sitePlanHint = `The file must be a PDF, JPG or PNG and smaller than ${MOST_MEGABYTES}MB`;
  /** The name of the site plan uploaded earlier, or `undefined` before one is. */
  protected readonly uploadedFileName =
    this.store.answers('documents')?.sitePlanFileName;

  protected readonly form = new FormGroup({
    sitePlan: new FormControl<File | null>(
      null,
      this.uploadedFileName === undefined
        ? [requiredAnswer, sitePlanFile]
        : sitePlanFile,
    ),
  });

  protected readonly errors = injectQuestionErrors(this.form, {
    sitePlan: { targetId: 'site-plan', message: sitePlanMessage },
  });

  protected onSubmit(): void {
    if (!this.errors.check()) {
      return;
    }
    const sitePlanFileName =
      this.form.controls.sitePlan.value?.name ?? this.uploadedFileName;
    if (sitePlanFileName === undefined) {
      return;
    }
    this.store.saveAnswers('documents', { sitePlanFileName });
    void this.router.navigateByUrl(this.returnPath);
  }
}

/** Checks a chosen file's type and size. No file chosen is for `requiredAnswer`. */
function sitePlanFile(control: AbstractControl): ValidationErrors | null {
  const file: unknown = control.value;
  if (!(file instanceof File)) {
    return null;
  }
  const name = file.name.toLowerCase();
  if (!ACCEPTED_EXTENSIONS.some((extension) => name.endsWith(extension))) {
    return { fileType: true };
  }
  if (file.size === 0) {
    return { emptyFile: true };
  }
  return file.size > MOST_BYTES ? { fileTooLarge: true } : null;
}

function sitePlanMessage(errors: ValidationErrors): string {
  if (errors['required']) {
    return 'Select a site plan';
  }
  if (errors['fileType']) {
    return 'The selected file must be a PDF, JPG or PNG';
  }
  if (errors['emptyFile']) {
    return 'The selected file is empty';
  }
  return `The selected file must be smaller than ${MOST_MEGABYTES}MB`;
}
