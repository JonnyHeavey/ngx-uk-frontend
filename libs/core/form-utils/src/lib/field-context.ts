import { computed, inject, InjectionToken, Signal } from '@angular/core';
import { ControlState } from './control-state';

/**
 * What a wrapper (form group, fieldset) tells the controls projected into it,
 * so each control can point assistive technology at the hint and the error
 * message the wrapper renders. Ids follow the GOV.UK scheme `{id}-hint` and
 * `{id}-error`.
 */
export interface FieldContext {
  /** Id of the rendered hint, or `null` when no hint shows. */
  readonly hintId: Signal<string | null>;
  /** Id of the rendered error message, or `null` when no error shows. */
  readonly errorId: Signal<string | null>;
  /** Whether the wrapper shows an error message. */
  readonly hasError: Signal<boolean>;
}

/**
 * Provided by a wrapper component for the controls inside it:
 * `providers: [{ provide: FIELD_CONTEXT, useExisting: MyWrapperComponent }]`.
 * Controls read it through {@link injectFieldAria}.
 */
export const FIELD_CONTEXT = new InjectionToken<FieldContext>('FIELD_CONTEXT');

/** The ARIA state a form control renders on its native element. */
export interface FieldAria {
  /** Value for `aria-describedby`, or `null` to leave the attribute off. */
  readonly describedBy: Signal<string | null>;
  /** Whether the field shows an error: set `aria-invalid="true"` and the error class. */
  readonly invalid: Signal<boolean>;
}

/** Options for {@link injectFieldAria}. */
export interface FieldAriaOptions {
  /** Reads more ids to append to the description, such as a character count message. */
  readonly describedBy?: () => string | null | undefined;
}

/**
 * Works out a control's `aria-describedby` and `aria-invalid` from the field
 * context of the wrapper it sits in, if any, and from its own control state.
 * The consumer adds no input to get this.
 *
 * Call it in the form component's injection context, after
 * {@link injectControlState}:
 * `readonly fieldAria = injectFieldAria(this.controlState);`
 * then bind `[attr.aria-describedby]="fieldAria.describedBy()"` and
 * `[attr.aria-invalid]="fieldAria.invalid() ? 'true' : null"`.
 *
 * The description lists the hint, then the error message when one shows, then
 * any extra ids. The field is invalid when the wrapper shows an error message
 * or the control is touched and invalid.
 */
export function injectFieldAria(
  state: ControlState,
  options: FieldAriaOptions = {},
): FieldAria {
  const context = inject(FIELD_CONTEXT, { optional: true });

  const describedBy = computed(() => {
    const ids = [
      context?.hintId(),
      context?.hasError() ? context.errorId() : null,
      options.describedBy?.(),
    ].filter((id): id is string => !!id);
    return ids.length ? ids.join(' ') : null;
  });
  const invalid = computed(
    () => (context?.hasError() ?? false) || state.showError(),
  );
  return { describedBy, invalid };
}
