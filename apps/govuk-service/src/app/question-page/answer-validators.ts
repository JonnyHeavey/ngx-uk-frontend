import {
  AbstractControl,
  FormControl,
  ValidationErrors,
  Validators,
} from '@angular/forms';

/**
 * Like `Validators.required`, but an answer of only spaces is missing too,
 * as a GOV.UK service treats it.
 */
export function requiredAnswer(
  control: AbstractControl,
): ValidationErrors | null {
  const value: unknown = control.value;
  const isMissing =
    value === null ||
    value === undefined ||
    (typeof value === 'string' && value.trim() === '');
  return isMissing ? { required: true } : null;
}

/** Like `Validators.email`, but ignores spaces around the address. */
export function emailAnswer(control: AbstractControl): ValidationErrors | null {
  const value: unknown = control.value;
  if (typeof value !== 'string') {
    return null;
  }
  return Validators.email(new FormControl(value.trim()));
}
