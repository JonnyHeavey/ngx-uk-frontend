import { Directive, input } from '@angular/core';

/**
 * The inputs a form component takes from `CommonFormInputDirective` as a host
 * directive: `hostDirectives: [{ directive: CommonFormInputDirective, inputs: inputCommonInputs }]`.
 */
export const inputCommonInputs = ['autocomplete', 'extraClasses', 'inputId'];

/**
 * The common inputs less `autocomplete`, for a control the browser does not
 * autofill: a checkbox, a radio group, a file upload or a date input.
 */
export const inputCommonInputsWithoutAutocomplete = ['extraClasses', 'inputId'];

/**
 * Inputs every form component shares, applied as a host directive with
 * `inputCommonInputs` or `inputCommonInputsWithoutAutocomplete`.
 */
@Directive()
export class CommonFormInputDirective {
  /** The native control's `autocomplete` token. */
  readonly autocomplete = input<AutoFill>();
  /** Extra classes on the control element (the container, for a radio group). */
  readonly extraClasses = input<string>();
  /** Id of the native control. */
  readonly inputId = input<string>();
}
