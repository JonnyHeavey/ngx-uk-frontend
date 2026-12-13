import { Injectable } from '@angular/core';
import { AbstractControl, ValidationErrors, Validator } from '@angular/forms';

/**
 * The value of a date input: the day, month and year fields as the user typed
 * them. A control bound to a date input holds this, or `null` when all three
 * fields are empty.
 */
export interface DateInputParts {
  day: string;
  month: string;
  year: string;
}

/** One of the three fields of a date input. */
export type DateInputPart = keyof DateInputParts;

/** The fields in the order the date input renders them. */
export const DATE_INPUT_PARTS: readonly DateInputPart[] = [
  'day',
  'month',
  'year',
];

/** The error keys that name one field. */
const PART_ERROR_KEYS: Record<
  DateInputPart,
  { missing: string; invalid: string }
> = {
  day: { missing: 'missingDay', invalid: 'invalidDay' },
  month: { missing: 'missingMonth', invalid: 'invalidMonth' },
  year: { missing: 'missingYear', invalid: 'invalidYear' },
};

/** What each field must hold, once trimmed. */
const PART_PATTERNS: Record<DateInputPart, RegExp> = {
  day: /^(0?[1-9]|[12]\d|3[01])$/,
  month: /^(0?[1-9]|1[0-2])$/,
  year: /^\d{4}$/,
};

/** The earliest and latest dates allowed, as `YYYY-MM-DD`, both inclusive. */
export interface DateInputRange {
  readonly min: string;
  readonly max: string;
}

/** Fields with nothing in them. */
export const EMPTY_DATE_INPUT_PARTS: DateInputParts = {
  day: '',
  month: '',
  year: '',
};

/**
 * Reads a control value as date parts: `null` for `null`, `undefined` and
 * `''`; the parts of an object, with a missing or non-string part read as
 * empty; `undefined` for any other value, which a date input cannot show.
 */
export function readDateInputParts(
  value: unknown,
): DateInputParts | null | undefined {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  if (typeof value !== 'object') {
    return undefined;
  }
  const record = value as Partial<Record<DateInputPart, unknown>>;
  const text = (part: unknown) => (typeof part === 'string' ? part : '');
  return {
    day: text(record.day),
    month: text(record.month),
    year: text(record.year),
  };
}

/** The value a date input reports: the parts, or `null` when all are empty. */
export function toDateInputValue(parts: DateInputParts): DateInputParts | null {
  return DATE_INPUT_PARTS.every((part) => !parts[part].trim())
    ? null
    : { ...parts };
}

/**
 * Checks a date input's value.
 *
 * - `null` is valid: add `Validators.required` to require a date.
 * - A field that is empty gives `missingDay`, `missingMonth` or `missingYear`;
 *   a field that is not a day (1 to 31), a month (1 to 12) or a four-digit
 *   year gives `invalidDay`, `invalidMonth` or `invalidYear`. Every such
 *   field is named.
 * - Three good fields that make no date (31 April) give `invalidDate`, as
 *   does a value that is not date parts.
 * - A date before `min` gives `dateTooEarly: { min }`, after `max`
 *   `dateTooLate: { max }`.
 */
export function validateDateInput(
  value: unknown,
  range: DateInputRange,
): ValidationErrors | null {
  const parts = readDateInputParts(value);
  if (parts === undefined) {
    return { invalidDate: true };
  }
  if (parts === null || toDateInputValue(parts) === null) {
    return null;
  }

  const partErrors: ValidationErrors = {};
  for (const part of DATE_INPUT_PARTS) {
    const text = parts[part].trim();
    if (!text) {
      partErrors[PART_ERROR_KEYS[part].missing] = true;
    } else if (!PART_PATTERNS[part].test(text)) {
      partErrors[PART_ERROR_KEYS[part].invalid] = true;
    }
  }
  if (Object.keys(partErrors).length) {
    return partErrors;
  }

  const isoDate = toIsoDate(parts);
  if (!isoDate) {
    return { invalidDate: true };
  }
  if (isoDate < range.min) {
    return { dateTooEarly: { min: range.min } };
  }
  if (isoDate > range.max) {
    return { dateTooLate: { max: range.max } };
  }
  return null;
}

/**
 * The fields to mark as wrong for `errors`: the fields an error names, or all
 * three when no error names a field (the whole date is wrong).
 */
export function erroredDateInputParts(
  errors: ValidationErrors | null,
): ReadonlySet<DateInputPart> {
  const named = DATE_INPUT_PARTS.filter(
    (part) =>
      !!errors?.[PART_ERROR_KEYS[part].missing] ||
      !!errors?.[PART_ERROR_KEYS[part].invalid],
  );
  return new Set(named.length ? named : DATE_INPUT_PARTS);
}

/** `YYYY-MM-DD` for parts that pass the field patterns, or `null` when no such day exists. */
function toIsoDate(parts: DateInputParts): string | null {
  const day = Number(parts.day.trim());
  const month = Number(parts.month.trim());
  const year = Number(parts.year.trim());
  // setUTCFullYear, not Date.UTC: Date.UTC reads years 0 to 99 as 1900 to 1999.
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    return null;
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${parts.year.trim()}-${pad(month)}-${pad(day)}`;
}

/**
 * The date input's entry in `NG_VALIDATORS`. It hands each call to the date
 * input that attaches to it. The date input cannot be provided as the
 * validator itself: it injects the `NgControl`, and the `NgControl` injects
 * the validators, so each would need the other first.
 */
@Injectable()
export class DateInputValidatorRelay implements Validator {
  private target: Validator | null = null;

  /** Sets the date input that receives the calls. */
  attach(target: Validator): void {
    this.target = target;
  }

  /** Passes the call to the attached date input; valid when none is attached. */
  validate(control: AbstractControl): ValidationErrors | null {
    return this.target?.validate(control) ?? null;
  }

  /** Passes the callback to the attached date input. */
  registerOnValidatorChange(fn: () => void): void {
    this.target?.registerOnValidatorChange?.(fn);
  }
}
