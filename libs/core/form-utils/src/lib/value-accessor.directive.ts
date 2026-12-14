import { Directive } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

/**
 * A no-op `ControlValueAccessor` for a component whose inner native element
 * binds `[formControl]="ngControl.control"`. It registers as `NG_VALUE_ACCESSOR`
 * so the component's `NgControl` resolves; the inner element's own accessor
 * carries the value, changes and touches.
 */
@Directive({
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: ValueAccessorDirective,
    },
  ],
})
export class ValueAccessorDirective implements ControlValueAccessor {
  /** Does nothing: the inner element's accessor writes the value. */
  writeValue(_value: unknown): void {
    // No-op; see the class comment.
  }

  /** Does nothing: the inner element's accessor reports changes. */
  registerOnChange(_fn: (value: unknown) => void): void {
    // No-op; see the class comment.
  }

  /** Does nothing: the inner element's accessor reports touches. */
  registerOnTouched(_fn: () => void): void {
    // No-op; see the class comment.
  }
}
