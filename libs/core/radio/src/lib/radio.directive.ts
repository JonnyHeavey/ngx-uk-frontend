import { Directive, inject, input } from '@angular/core';
import {
  CommonFormInputDirective,
  injectNgControl,
  injectUniqueId,
} from '@ngx-uk-frontend/core/form-utils';

/**
 * Core radio directive that provides common functionality
 * for radio components across different design systems.
 *
 * This directive handles:
 * - Form control integration
 * - Basic radio configuration
 * - Accessibility attributes
 * - Common radio functionality
 */
@Directive()
export class RadioDirective {
  /** The form control directive bound to the host: `formControl`, `formControlName` or `ngModel`. */
  readonly ngControl = injectNgControl();
  /** The common inputs (`inputId`, `extraClasses` and, where taken, `autocomplete`) from the host directive. */
  readonly commonFormInput = inject(CommonFormInputDirective);

  /** Shows the smaller radios. Defaults to false. */
  readonly small = input<boolean>(false);
  /** Lays the options out on one line. Defaults to false. */
  readonly inline = input<boolean>(false);

  /**
   * Id of the group: `inputId` when the consumer sets it, otherwise a generated
   * id. It names the native radios, so they form one group, and is the base of
   * each option's id.
   */
  readonly groupId = injectUniqueId('ngx-uk-radio', () =>
    this.commonFormInput.inputId(),
  );

  /**
   * Id of the option at `index`, following the GOV.UK scheme: the first option
   * takes the group id, later ones `{groupId}-{n}` where `n` counts from 2.
   */
  optionId(index: number): string {
    return index === 0 ? this.groupId() : `${this.groupId()}-${index + 1}`;
  }

  /**
   * Sets the selected value of the radio group.
   * Only updates the form control if the value has changed.
   *
   * @param value The value to set for the radio group
   */
  setValue(value: string) {
    if (this.ngControl.control && this.ngControl.control.value !== value) {
      this.ngControl.control.setValue(value);
    }
  }
}
