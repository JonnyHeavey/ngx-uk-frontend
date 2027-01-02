import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import {
  AbstractControl,
  ControlValueAccessor,
  NG_VALIDATORS,
  ValidationErrors,
  Validator,
} from '@angular/forms';
import {
  CommonFormInputDirective,
  injectControlState,
  injectFieldAria,
  injectNgControl,
  injectUniqueId,
  inputCommonInputsWithoutAutocomplete,
} from '@ngx-uk-frontend/core/form-utils';
import {
  DateInputPart,
  DateInputParts,
  DateInputValidatorRelay,
  EMPTY_DATE_INPUT_PARTS,
  erroredDateInputParts,
  readDateInputParts,
  toDateInputValue,
  validateDateInput,
} from './date-input-validation';

/** The label of each field, in the order the reference renders them. */
const FIELDS: readonly { part: DateInputPart; label: string }[] = [
  { part: 'day', label: 'Day' },
  { part: 'month', label: 'Month' },
  { part: 'year', label: 'Year' },
];

/**
 * This component implements the GOV.UK Design System date input component.
 * It helps users enter a date by splitting it into day, month and year fields.
 *
 * The bound control holds {@link DateInputParts}, the three fields as typed,
 * or `null` when all three are empty. The component is the control's value
 * accessor and one of its validators; see `validateDateInput` for the error
 * keys. Put it in a fieldset with `role="group"`, whose legend names the
 * group and whose hint and error describe it.
 *
 * @see https://design-system.service.gov.uk/components/date-input/
 */
@Component({
  selector: 'ngx-govuk-date-input',
  templateUrl: './date-input.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    DateInputValidatorRelay,
    {
      provide: NG_VALIDATORS,
      useExisting: DateInputValidatorRelay,
      multi: true,
    },
  ],
  hostDirectives: [
    {
      directive: CommonFormInputDirective,
      inputs: inputCommonInputsWithoutAutocomplete,
    },
  ],
})
export class GovUKDateInputComponent
  implements ControlValueAccessor, Validator
{
  /** The Angular form control associated with this date input. */
  readonly ngControl = injectNgControl();

  /** Reference to the common form input directive that provides shared functionality. */
  readonly commonFormInput = inject(CommonFormInputDirective);

  /** The bound control's touched, invalid, errors and disabled state as signals. */
  readonly controlState = injectControlState(this.ngControl);

  /** Whether the field shows an error, from its wrapper and its control. */
  readonly fieldAria = injectFieldAria(this.controlState);

  /**
   * The earliest valid date as `YYYY-MM-DD`, inclusive.
   * Default is 1900-01-01.
   */
  readonly min = input('1900-01-01');

  /**
   * The latest valid date as `YYYY-MM-DD`, inclusive.
   * Default is 31 December of the year 100 years from now.
   */
  readonly max = input(`${new Date().getFullYear() + 100}-12-31`);

  /** Base of the field ids: `inputId`, or a generated id. */
  protected readonly baseId = injectUniqueId('ngx-govuk-date-input', () =>
    this.commonFormInput.inputId(),
  );

  /** What the three fields show. */
  protected readonly parts = signal<DateInputParts>(EMPTY_DATE_INPUT_PARTS);

  /** Whether the forms API has disabled the control. */
  protected readonly disabled = signal(false);

  /** The fields to mark as wrong while the field shows an error. */
  protected readonly erroredParts = computed(() =>
    this.fieldAria.invalid()
      ? erroredDateInputParts(this.controlState.errors())
      : new Set<DateInputPart>(),
  );

  /** Each field with its input id and whether it is marked as wrong. */
  protected readonly fieldViews = computed(() =>
    FIELDS.map((field) => ({
      ...field,
      id: `${this.baseId()}-${field.part}`,
      errored: this.erroredParts().has(field.part),
    })),
  );

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  private onChange: (value: DateInputParts | null) => void = () => undefined;
  private onTouched: () => void = () => undefined;
  private onValidatorChange: () => void = () => undefined;

  constructor() {
    // Registering by assignment, not through NG_VALUE_ACCESSOR: the component
    // injects the NgControl, so the NgControl cannot inject the component.
    this.ngControl.valueAccessor = this;
    inject(DateInputValidatorRelay).attach(this);

    // Check the value again when min or max changes, but not on the first
    // run, when the control has just been checked.
    let firstRun = true;
    effect(() => {
      this.min();
      this.max();
      if (firstRun) {
        firstRun = false;
        return;
      }
      untracked(() => this.onValidatorChange());
    });
  }

  /** Shows `value` in the fields; a value that is not date parts empties them. */
  writeValue(value: unknown): void {
    this.parts.set(readDateInputParts(value) ?? EMPTY_DATE_INPUT_PARTS);
  }

  /** Registers the callback the forms API gets the new value through. */
  registerOnChange(fn: (value: DateInputParts | null) => void): void {
    this.onChange = fn;
  }

  /** Registers the callback that marks the control touched. */
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  /** Disables or enables the three fields with the bound control. */
  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  /** Validates the date parts against each other and against `min` and `max`. */
  validate(control: AbstractControl): ValidationErrors | null {
    return validateDateInput(control.value, {
      min: this.min(),
      max: this.max(),
    });
  }

  /** Registers the callback that re-runs validation when `min` or `max` changes. */
  registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChange = fn;
  }

  protected onFieldInput(part: DateInputPart, text: string): void {
    this.parts.update((parts) => ({ ...parts, [part]: text }));
    this.onChange(toDateInputValue(this.parts()));
  }

  /** Marks the control touched when focus leaves the three fields, not when it moves between them. */
  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (!(next instanceof Node) || !this.host.nativeElement.contains(next)) {
      this.onTouched();
    }
  }
}
