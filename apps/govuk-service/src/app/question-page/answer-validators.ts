import {
  AbstractControl,
  FormControl,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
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

/**
 * A whole number from `min` to `max`, with spaces around it allowed. Reports
 * `wholeNumber` for any other text, and `outOfRange` with the limits for a
 * whole number outside them. An empty answer is for `requiredAnswer`.
 */
export function wholeNumberAnswer(min: number, max: number): ValidatorFn {
  return (control) => {
    const answer = trimmedText(control.value);
    if (answer === '') {
      return null;
    }
    if (!/^-?\d+$/.test(answer)) {
      return { wholeNumber: true };
    }
    const actual = Number(answer);
    return actual < min || actual > max
      ? { outOfRange: { min, max, actual } }
      : null;
  };
}

/** The shape of a UK postcode, in any case, with or without its space. */
const POSTCODE = /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i;

/**
 * Checks the shape of a UK postcode, ignoring spaces around it. It cannot
 * tell whether the postcode exists. An empty answer is for `requiredAnswer`.
 */
export function postcodeAnswer(
  control: AbstractControl,
): ValidationErrors | null {
  const answer = trimmedText(control.value);
  return answer === '' || POSTCODE.test(answer) ? null : { postcode: true };
}

/**
 * For a group of checkboxes, one boolean control per box: reports `required`
 * while no box is ticked.
 */
export function anyTicked(group: AbstractControl): ValidationErrors | null {
  const boxes = group instanceof FormGroup ? Object.values(group.controls) : [];
  return boxes.some((box) => box.value === true) ? null : { required: true };
}

/** The answer without spaces around it; `''` for a value that is not text. */
function trimmedText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}
