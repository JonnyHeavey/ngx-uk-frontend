import { Directive, inject, input } from '@angular/core';
import {
  CommonFormInputDirective,
  injectNgControl,
} from '@ngx-uk-frontend/core/form-utils';

/**
 * Core checkbox directive that provides common functionality
 * for checkbox components across different design systems.
 *
 * This directive handles:
 * - Form control integration
 * - Basic checkbox configuration
 * - Accessibility attributes
 * - Common checkbox functionality
 */
@Directive()
export class CheckboxDirective {
  /** The form control directive bound to the host: `formControl`, `formControlName` or `ngModel`. */
  readonly ngControl = injectNgControl();
  /** The common inputs (`inputId`, `extraClasses` and, where taken, `autocomplete`) from the host directive. */
  readonly commonFormInput = inject(CommonFormInputDirective);

  /** Text of the checkbox label. */
  readonly label = input.required<string>();
  /** Id of the native checkbox; the label's `for` names it. */
  readonly inputId = input.required<string>();
  /** Hint text shown under the label. */
  readonly hint = input<string>();
  /** Disables the native checkbox. Defaults to false. */
  readonly disabled = input<boolean>(false);

  /**
   * Toggles the checkbox state between checked and unchecked.
   */
  toggle() {
    if (this.ngControl.control && !this.disabled()) {
      this.ngControl.control.setValue(!this.ngControl.control.value);
    }
  }
}
