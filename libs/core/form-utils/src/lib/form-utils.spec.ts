import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  forwardRef,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  FormControl,
  FormControlDirective,
  FormControlName,
  FormGroup,
  FormsModule,
  NG_VALUE_ACCESSOR,
  NgControl,
  NgModel,
  ReactiveFormsModule,
} from '@angular/forms';
import {
  CommonFormInputDirective,
  injectNgControl,
  inputCommonInputs,
  inputCommonInputsWithoutAutocomplete,
  ValueAccessorDirective,
} from '../index';

@Directive({ selector: '[probe]', hostDirectives: [ValueAccessorDirective] })
class ProbeDirective {
  readonly ngControl = injectNgControl();
}

@Directive({ selector: '[bareProbe]' })
class BareProbeDirective {
  readonly ngControl = injectNgControl();
}

@Directive({
  selector: '[customControl]',
  providers: [
    { provide: NgControl, useExisting: forwardRef(() => CustomControl) },
  ],
})
class CustomControl extends NgControl {
  constructor() {
    super();
  }
  override viewToModelUpdate(): void {
    // never called: this control only exists to be rejected by injectNgControl
  }
}

@Directive({ selector: '[customProbe]' })
class CustomProbeDirective {
  readonly ngControl = injectNgControl();
}

@Component({
  imports: [ProbeDirective, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div probe [formControl]="control"></div>
    <form [formGroup]="group"><div probe formControlName="a"></div></form>
  `,
})
class ReactiveHostComponent {
  control = new FormControl('x');
  group = new FormGroup({ a: new FormControl('y') });
}

@Component({
  imports: [ProbeDirective, FormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<div probe [(ngModel)]="value"></div>`,
})
class TemplateHostComponent {
  value = 'z';
}

@Component({
  imports: [BareProbeDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<div bareProbe></div>`,
})
class NoControlHostComponent {}

@Component({
  imports: [CustomProbeDirective, CustomControl],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<div customProbe customControl></div>`,
})
class CustomControlHostComponent {}

describe('injectNgControl', () => {
  it('returns the FormControlDirective of a reactive [formControl]', () => {
    const fixture = TestBed.createComponent(ReactiveHostComponent);
    fixture.detectChanges();
    const probe = fixture.debugElement
      .queryAll((d) => d.injector.get(ProbeDirective, null) !== null)[0]
      .injector.get(ProbeDirective);
    expect(probe.ngControl).toBeInstanceOf(FormControlDirective);
    expect(probe.ngControl.control).toBe(fixture.componentInstance.control);
  });

  it('returns the FormControlName of a formControlName', () => {
    const fixture = TestBed.createComponent(ReactiveHostComponent);
    fixture.detectChanges();
    const probe = fixture.debugElement
      .queryAll((d) => d.injector.get(ProbeDirective, null) !== null)[1]
      .injector.get(ProbeDirective);
    expect(probe.ngControl).toBeInstanceOf(FormControlName);
    expect(probe.ngControl.control).toBe(
      fixture.componentInstance.group.controls['a'],
    );
  });

  it('returns the NgModel of a template-driven binding', () => {
    const fixture = TestBed.createComponent(TemplateHostComponent);
    fixture.detectChanges();
    const probe = fixture.debugElement
      .queryAll((d) => d.injector.get(ProbeDirective, null) !== null)[0]
      .injector.get(ProbeDirective);
    expect(probe.ngControl).toBeInstanceOf(NgModel);
  });

  it('throws when the element carries no form control', () => {
    expect(() => TestBed.createComponent(NoControlHostComponent)).toThrow(
      'NgControl is required. Make sure the component is used within a form control.',
    );
  });

  it('throws when the control is of a type it does not know', () => {
    expect(() => TestBed.createComponent(CustomControlHostComponent)).toThrow(
      'NgControl is not an expected type',
    );
  });
});

describe('ValueAccessorDirective', () => {
  const accessor = new ValueAccessorDirective();

  it('accepts a value, a change callback and a touched callback without acting on them', () => {
    const onChange = jest.fn();
    const onTouched = jest.fn();
    accessor.writeValue('anything');
    accessor.registerOnChange(onChange);
    accessor.registerOnTouched(onTouched);
    expect(onChange).not.toHaveBeenCalled();
    expect(onTouched).not.toHaveBeenCalled();
  });

  it('registers itself as a value accessor on its host', () => {
    const fixture = TestBed.createComponent(ReactiveHostComponent);
    fixture.detectChanges();
    const el = fixture.debugElement.queryAll(
      (d) => d.injector.get(ProbeDirective, null) !== null,
    )[0];
    expect(el.injector.get(NG_VALUE_ACCESSOR)).toEqual([
      expect.any(ValueAccessorDirective),
    ]);
  });
});

describe('CommonFormInputDirective', () => {
  it('lists autocomplete, extraClasses and inputId as its shared inputs', () => {
    expect(inputCommonInputs).toEqual([
      'autocomplete',
      'extraClasses',
      'inputId',
    ]);
  });

  it('lists the shared inputs less autocomplete for controls the browser does not autofill', () => {
    expect(inputCommonInputsWithoutAutocomplete).toEqual([
      'extraClasses',
      'inputId',
    ]);
  });

  it('leaves every shared input unset by default', () => {
    const directive = TestBed.runInInjectionContext(
      () => new CommonFormInputDirective(),
    );
    expect(directive.autocomplete()).toBeUndefined();
    expect(directive.extraClasses()).toBeUndefined();
    expect(directive.inputId()).toBeUndefined();
  });
});
