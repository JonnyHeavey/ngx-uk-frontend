import { NgClass } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonFormInputDirective } from '@ngx-uk-frontend/core/form-utils';
import { TextInputDirective } from '@ngx-uk-frontend/core/text-input';
import {
  ValueAccessorDirective,
  inputCommonInputs,
} from 'ngx-govuk-frontend/form-utils';

/**
 * This component implements the GOV.UK Design System text input component.
 * It allows users to enter text that's a single line.
 *
 * @see https://design-system.service.gov.uk/components/text-input/
 */
@Component({
  selector: 'ngx-govuk-text-input',
  imports: [NgClass, ReactiveFormsModule],
  templateUrl: './text-input.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    ValueAccessorDirective,
    { directive: CommonFormInputDirective, inputs: inputCommonInputs },
  ],
})
export class GovUKTextInputComponent extends TextInputDirective {
  readonly prefix = input<string>();
  readonly suffix = input<string>();

  /**
   * The classes of the native input: `extraClasses`, then the reference's
   * `govuk-input--width-{fixedWidth}` and `govuk-!-width-{width}`.
   */
  protected readonly inputClasses = computed(() => {
    const fixedWidth = this.fixedWidth();
    const width = this.width();
    return [
      this.commonFormInput.extraClasses(),
      fixedWidth ? `govuk-input--width-${fixedWidth}` : undefined,
      width ? `govuk-!-width-${width}` : undefined,
    ]
      .filter(Boolean)
      .join(' ');
  });
}
