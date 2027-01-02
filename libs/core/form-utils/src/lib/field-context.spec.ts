import { Component, signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ControlState,
  FIELD_CONTEXT,
  FieldAriaOptions,
  FieldContext,
  injectFieldAria,
} from '../index';

/** A control state whose showError the spec sets. */
function fakeState(): ControlState & { showError: WritableSignal<boolean> } {
  return {
    touched: signal(false),
    invalid: signal(false),
    errors: signal(null),
    disabled: signal(false),
    value: signal(null),
    showError: signal(false),
  };
}

function fakeContext() {
  return {
    hintId: signal<string | null>('name-hint'),
    errorId: signal<string | null>(null),
    hasError: signal(false),
  } satisfies FieldContext;
}

function fieldAria(
  context: FieldContext | null,
  state = fakeState(),
  options?: FieldAriaOptions,
) {
  TestBed.configureTestingModule({
    providers: context ? [{ provide: FIELD_CONTEXT, useValue: context }] : [],
  });
  return TestBed.runInInjectionContext(() => injectFieldAria(state, options));
}

describe('injectFieldAria', () => {
  describe('outside a wrapper', () => {
    it('describes the field by nothing and follows the control for invalid', () => {
      const state = fakeState();
      const aria = fieldAria(null, state);
      expect(aria.describedBy()).toBeNull();
      expect(aria.invalid()).toBe(false);

      state.showError.set(true);
      expect(aria.invalid()).toBe(true);
    });

    it('describes the field by the extra ids alone', () => {
      const aria = fieldAria(null, fakeState(), {
        describedBy: () => 'name-info',
      });
      expect(aria.describedBy()).toBe('name-info');
    });
  });

  describe('inside a wrapper', () => {
    it('describes a field with no error by its hint', () => {
      const aria = fieldAria(fakeContext());
      expect(aria.describedBy()).toBe('name-hint');
      expect(aria.invalid()).toBe(false);
    });

    it('describes an errored field by its hint, then its error, then the extra ids', () => {
      const context = fakeContext();
      context.errorId.set('name-error');
      context.hasError.set(true);
      const aria = fieldAria(context, fakeState(), {
        describedBy: () => 'name-info',
      });
      expect(aria.describedBy()).toBe('name-hint name-error name-info');
      expect(aria.invalid()).toBe(true);
    });

    it('leaves the description off when there is no hint and no error', () => {
      const context = fakeContext();
      context.hintId.set(null);
      expect(fieldAria(context).describedBy()).toBeNull();
    });

    it('marks the field invalid when the control shows an error the wrapper does not', () => {
      const state = fakeState();
      state.showError.set(true);
      const aria = fieldAria(fakeContext(), state);
      expect(aria.invalid()).toBe(true);
      expect(aria.describedBy()).toBe('name-hint');
    });
  });

  it('is provided to content by a wrapper component', () => {
    @Component({
      selector: 'lib-wrapper',
      template: '<ng-content />',
      providers: [{ provide: FIELD_CONTEXT, useValue: fakeContext() }],
    })
    class WrapperComponent {}

    @Component({ selector: 'lib-field', template: '' })
    class FieldComponent {
      readonly aria = injectFieldAria(fakeState());
    }

    @Component({
      imports: [WrapperComponent, FieldComponent],
      template: '<lib-wrapper><lib-field /></lib-wrapper>',
    })
    class HostComponent {}

    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const field = fixture.debugElement.query(
      (d) => d.componentInstance instanceof FieldComponent,
    ).componentInstance as FieldComponent;
    expect(field.aria.describedBy()).toBe('name-hint');
  });
});
