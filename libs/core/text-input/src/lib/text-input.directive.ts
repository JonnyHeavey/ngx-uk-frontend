import { Directive, inject, input } from '@angular/core';
import {
  CommonFormInputDirective,
  injectControlState,
  injectFieldAria,
  injectNgControl,
} from '@ngx-uk-frontend/core/form-utils';

/**
 * Core text input directive that provides common functionality
 * for text input components across different design systems.
 *
 * This directive handles:
 * - Input type configuration
 * - Width sizing options
 * - Input mode and pattern attributes
 * - Autocomplete and accessibility features
 * - Form control integration: the bound control's state as signals, and the
 *   `aria-describedby` and `aria-invalid` the field context calls for
 */
@Directive()
export class TextInputDirective {
  /** The form control directive bound to the host: `formControl`, `formControlName` or `ngModel`. */
  readonly ngControl = injectNgControl();
  /** The common inputs (`inputId`, `extraClasses` and, where taken, `autocomplete`) from the host directive. */
  readonly commonFormInput = inject(CommonFormInputDirective);
  /** The bound control's touched, invalid, errors and disabled state as signals. */
  readonly controlState = injectControlState(this.ngControl);
  /** `aria-describedby` and `aria-invalid` for the native input. */
  readonly fieldAria = injectFieldAria(this.controlState);

  /** The native input's `type`. Defaults to `text`. */
  readonly type = input<string>('text');
  /** The native input's `inputmode`, which picks the on-screen keyboard. */
  readonly inputmode = input<string>();
  /** The native input's `pattern`. */
  readonly pattern = input<string>();
  /** The native input's `autocomplete` token. */
  readonly autocomplete = input<string>();
  /** The native input's `spellcheck`; unset leaves the browser default. */
  readonly spellcheck = input<boolean>();
  /** The native input's `autocapitalize`. */
  readonly autocapitalize = input<string>();

  /** Width of the input as a fraction of its container. */
  readonly width = input<
    | 'full'
    | 'three-quarters'
    | 'two-thirds'
    | 'one-half'
    | 'one-third'
    | 'one-quarter'
  >();
  /** Width of the input in characters. */
  readonly fixedWidth = input<2 | 3 | 4 | 5 | 10 | 20>();

  /** Disables the native input. Defaults to false. */
  readonly disabled = input<boolean>(false);
  /** Makes the native input read-only. Defaults to false. */
  readonly readonly = input<boolean>(false);
  /** The native input's `placeholder`. */
  readonly placeholder = input<string>();
  /** The native input's `maxlength`. */
  readonly maxlength = input<number>();
  /** The native input's `minlength`. */
  readonly minlength = input<number>();
}
