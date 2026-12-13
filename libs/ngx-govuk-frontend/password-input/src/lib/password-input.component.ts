import { NgClass } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import {
  CommonFormInputDirective,
  injectControlState,
  injectFieldAria,
  injectNgControl,
} from '@ngx-uk-frontend/core/form-utils';
import {
  ValueAccessorDirective,
  inputCommonInputs,
} from 'ngx-govuk-frontend/form-utils';

/**
 * This component implements the GOV.UK Design System password input component.
 * It allows users to enter a password with the option to show or hide the entered text.
 *
 * @see https://design-system.service.gov.uk/components/password-input/
 */
@Component({
  selector: 'ngx-govuk-password-input',
  imports: [NgClass, ReactiveFormsModule],
  templateUrl: './password-input.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    ValueAccessorDirective,
    { directive: CommonFormInputDirective, inputs: inputCommonInputs },
  ],
})
export class GovUKPasswordInputComponent {
  readonly ngControl = injectNgControl();
  readonly commonFormInput = inject(CommonFormInputDirective);
  /** The bound control's touched, invalid, errors and disabled state as signals. */
  readonly controlState = injectControlState(this.ngControl);
  /** `aria-describedby` and `aria-invalid` for the native input. */
  readonly fieldAria = injectFieldAria(this.controlState);

  readonly isVisible = signal(false);

  toggleVisibility() {
    this.isVisible.set(!this.isVisible());
  }
}
