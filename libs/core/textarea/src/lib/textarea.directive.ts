import { Directive, inject, input } from '@angular/core';
import {
  CommonFormInputDirective,
  injectControlState,
  injectNgControl,
} from '@ngx-uk-frontend/core/form-utils';

/**
 * Core textarea directive that provides common functionality
 * for textarea components across different design systems.
 *
 * This directive handles:
 * - Basic textarea configuration
 * - Form control integration: the bound control's state as signals
 * - Accessibility attributes
 * - Common input attributes
 */
@Directive()
export class TextareaDirective {
  /** The form control directive bound to the host: `formControl`, `formControlName` or `ngModel`. */
  readonly ngControl = injectNgControl();
  /** The common inputs (`inputId`, `extraClasses` and, where taken, `autocomplete`) from the host directive. */
  readonly commonFormInput = inject(CommonFormInputDirective);
  /** The bound control's touched, invalid, errors and disabled state as signals. */
  readonly controlState = injectControlState(this.ngControl);

  /** Visible height of the textarea in lines. Defaults to 2. */
  readonly rows = input<number>(2);
  /** Visible width of the textarea in characters. */
  readonly cols = input<number>();
  /** How the native textarea wraps the submitted text. */
  readonly wrap = input<'hard' | 'soft'>();

  /** The native textarea's `placeholder`. */
  readonly placeholder = input<string>();
  /** The native textarea's `maxlength`. */
  readonly maxlength = input<number>();
  /** The native textarea's `minlength`. */
  readonly minlength = input<number>();
  /** Makes the native textarea read-only. Defaults to false. */
  readonly readonly = input<boolean>(false);
  /** Disables the native textarea. Defaults to false. */
  readonly disabled = input<boolean>(false);

  /** The native textarea's `autocomplete` token. */
  readonly autocomplete = input<string>();
  /** The native textarea's `spellcheck`; unset leaves the browser default. */
  readonly spellcheck = input<boolean>();
  /** The native textarea's `autocapitalize`. */
  readonly autocapitalize = input<string>();
}
