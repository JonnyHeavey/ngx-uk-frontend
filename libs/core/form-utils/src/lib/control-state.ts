import {
  afterNextRender,
  computed,
  DestroyRef,
  inject,
  Signal,
  signal,
} from '@angular/core';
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
 * Every signal is a `computed` that reads the control when it is evaluated,
 * so each reads the control's state at the first render. After that render
 * the helper subscribes to the control's `events` and `valueChanges`, once Angular forms has
 * bound the control for every binding kind, and bumps a version signal on
 * each event so the computeds read the control again. It stops watching when
 * the component is destroyed. If the binding later swaps in a different
 * control, the signals do not follow that control's events.
 */
export function injectControlState(ngControl: NgControl): ControlState {
  const changes = signal(0);
  const destroyRef = inject(DestroyRef);

  afterNextRender(() => {
    const control = ngControl.control;
    if (!control) {
      return;
    }
    const bump = () => changes.update((count) => count + 1);
    const subscription = control.events.subscribe(bump);
    const valueSubscription = control.valueChanges.subscribe(bump);
    destroyRef.onDestroy(() => {
      subscription.unsubscribe();
      valueSubscription.unsubscribe();
    });
    // The control may have changed between its first read and this subscription.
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
    value: read<unknown>((control) => control.value, null),
    showError: computed(() => touched() && invalid()),
  };
}
