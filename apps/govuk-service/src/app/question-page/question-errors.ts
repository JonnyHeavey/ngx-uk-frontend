import { inject, signal } from '@angular/core';
import { AbstractControl, FormGroup, ValidationErrors } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';

/** One link in the error summary. */
export interface ErrorSummaryEntry {
  readonly text: string;
  /** Id of the element the link moves focus to. */
  readonly targetId: string;
}

/** How one field of a question page reports its errors. */
export interface QuestionField {
  /**
   * Id of the element the error summary links to. A field with several inputs,
   * such as a date, picks the first input with a problem from the errors.
   */
  readonly targetId: string | ((errors: ValidationErrors) => string);
  /** Turns the control's validation errors into the message the user sees. */
  readonly message: (errors: ValidationErrors) => string;
}

/** The errors found when the user last submitted the page. */
export interface ErrorReport<TField extends string> {
  /** Counts the page's submits, so each report differs from the one before. */
  readonly attempt: number;
  /** One entry per invalid field, in the page's order. */
  readonly entries: readonly ErrorSummaryEntry[];
  readonly messages: Readonly<Partial<Record<TField, string>>>;
}

/**
 * The error state of a question page. It reads the form's controls when the
 * user submits, as a GOV.UK service validates on submit and not while the
 * user types; the error summary and each field's message come from that one
 * reading.
 */
export class QuestionErrors<TControls extends Record<string, AbstractControl>> {
  private readonly lastReport = signal<ErrorReport<
    keyof TControls & string
  > | null>(null);

  private attempts = 0;

  /** The errors from the last submit, or `null` if it had none. */
  readonly report = this.lastReport.asReadonly();

  constructor(
    private readonly form: FormGroup<TControls>,
    private readonly fields: { readonly [K in keyof TControls]: QuestionField },
    private readonly setPageTitle: (hasErrors: boolean) => void,
  ) {}

  /** The message a field shows, or `undefined` while it has none. */
  message(field: keyof TControls & string): string | undefined {
    return this.lastReport()?.messages[field];
  }

  /**
   * Checks the form when the user submits. Returns `true` when every answer is
   * valid; otherwise shows the errors and returns `false`.
   */
  check(): boolean {
    const entries: ErrorSummaryEntry[] = [];
    const messages: Partial<Record<keyof TControls & string, string>> = {};
    for (const name of Object.keys(this.fields) as (keyof TControls &
      string)[]) {
      const errors = this.form.controls[name].errors;
      if (errors === null) {
        continue;
      }
      const field = this.fields[name];
      const text = field.message(errors);
      const targetId =
        typeof field.targetId === 'string'
          ? field.targetId
          : field.targetId(errors);
      messages[name] = text;
      entries.push({ text, targetId });
    }
    const hasErrors = entries.length > 0;
    this.attempts += 1;
    this.lastReport.set(
      hasErrors ? { attempt: this.attempts, entries, messages } : null,
    );
    this.setPageTitle(hasErrors);
    return !hasErrors;
  }
}

/**
 * Creates the error state of a question page's form. Call it in a field
 * initialiser of the page. `fields` lists every control in the order the page
 * shows them. While the page shows errors, its title starts with "Error: ".
 */
export function injectQuestionErrors<
  TControls extends Record<string, AbstractControl>,
>(
  form: FormGroup<TControls>,
  fields: { readonly [K in keyof TControls]: QuestionField },
): QuestionErrors<TControls> {
  const title = inject(Title);
  const pageTitle = inject(ActivatedRoute).snapshot.title ?? title.getTitle();
  return new QuestionErrors(form, fields, (hasErrors) =>
    title.setTitle(hasErrors ? `Error: ${pageTitle}` : pageTitle),
  );
}
