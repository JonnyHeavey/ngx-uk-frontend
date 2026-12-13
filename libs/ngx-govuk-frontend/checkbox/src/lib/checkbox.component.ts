import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { CheckboxDirective } from '@ngx-uk-frontend/core/checkbox';
import {
  CommonFormInputDirective,
  inputCommonInputsWithoutAutocomplete,
} from '@ngx-uk-frontend/core/form-utils';
import { ValueAccessorDirective } from 'ngx-govuk-frontend/form-utils';

/**
 * This component implements the GOV.UK Design System checkbox component.
 * It allows users to select one or more options by ticking a box.
 *
 * @see https://design-system.service.gov.uk/components/checkboxes/
 */
@Component({
  selector: 'ngx-govuk-checkbox',
  imports: [NgClass, ReactiveFormsModule],
  templateUrl: './checkbox.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    ValueAccessorDirective,
    {
      directive: CommonFormInputDirective,
      inputs: inputCommonInputsWithoutAutocomplete,
    },
  ],
})
export class GovUKCheckboxComponent extends CheckboxDirective {
  /**
   * Marks the bound control touched when the user ticks or unticks the box.
   * The native accessor marks it touched only on blur, and a click does not
   * blur the box.
   */
  protected markTouched(): void {
    this.ngControl.control.markAsTouched();
  }
}
