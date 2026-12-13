import { Directive, input } from '@angular/core';

export const inputCommonInputs = ['autocomplete', 'extraClasses', 'inputId'];

/**
 * The common inputs less `autocomplete`, for a control the browser does not
 * autofill: a checkbox, a radio group, a file upload or a date input.
 */
export const inputCommonInputsWithoutAutocomplete = ['extraClasses', 'inputId'];

@Directive()
export class CommonFormInputDirective {
  readonly autocomplete = input<AutoFill>();
  readonly extraClasses = input<string>();
  readonly inputId = input<string>();
}
