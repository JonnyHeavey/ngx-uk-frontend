import { computed, effect, Signal, signal } from '@angular/core';
import { AbstractControl, NgControl, ValidationErrors } from '@angular/forms';

/**
 * The state of a form component's bound control, as signals. Templates read
 * these instead of `ngControl.touched` or `ngControl.errors`, so the view
 * updates in an application without Zone.js when the control changes from
 * outside the component (for example `form.markAllAsTouched()` on submit).
 */
export interface ControlState {
  /** Whether the user has left the control, or code marked it touched. */
  readonly touched: Signal<boolean>;
  /** Whether a validator reports an error. */
  readonly invalid: Signal<boolean>;
  /** The validation errors, or `null` when there are none. */
  readonly errors: Signal<ValidationErrors | null>;
  /** Whether the control is disabled. */
  readonly disabled: Signal<boolean>;
  /** The control's current value. */
  readonly value: Signal<unknown>;
  /** Touched and invalid: when a GOV.UK control shows its error styling. */
  readonly showError: Signal<boolean>;
}

/**
 * Exposes the state of the control bound to `ngControl` as signals.
 *
 * Call it in the injection context of the form component, after
 * `injectNgControl()`:
 * `readonly controlState = injectControlState(this.ngControl);`
 *
 * It starts watching the control's `events` and `valueChanges` at the
 * component's first change detection, when Angular forms has bound the control for every binding kind,
 * and stops when the component is destroyed. If the binding later swaps in a
 * different control, the signals do not follow that control's events.
 */
export function injectControlState(ngControl: NgControl): ControlState {
  const changes = signal(0);
  const value = signal<unknown>(null);

  effect((onCleanup) => {
    const control = ngControl.control;
    if (!control) {
      return;
    }
    const subscription = control.events.subscribe(() =>
      changes.update((count) => count + 1),
    );
    const valueSubscription = control.valueChanges.subscribe((next) =>
      value.set(next),
    );
    onCleanup(() => {
      subscription.unsubscribe();
      valueSubscription.unsubscribe();
    });
    value.set(control.value);
    changes.update((count) => count + 1);
  });

  function read<T>(project: (control: AbstractControl) => T, unbound: T) {
    return computed(() => {
      changes();
      const control = ngControl.control;
      return control ? project(control) : unbound;
    });
  }

  const touched = read((control) => control.touched, false);
  const invalid = read((control) => control.invalid, false);
  return {
    touched,
    invalid,
    errors: read((control) => control.errors, null),
    disabled: read((control) => control.disabled, false),
    value: value.asReadonly(),
    showError: computed(() => touched() && invalid()),
  };
}
