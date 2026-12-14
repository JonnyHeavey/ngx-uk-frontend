import {
  ChangeDetectionStrategy,
  Component,
  reflectComponentType,
  signal,
  viewChild,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  FormControl,
  FormsModule,
  NgModel,
  ReactiveFormsModule,
} from '@angular/forms';
import {
  CommonFormInputDirective,
  ValueAccessorDirective,
} from '@ngx-uk-frontend/core/form-utils';
import { CheckboxDirective } from '../index';

@Component({
  selector: 'test-checkbox',
  template: '',
  hostDirectives: [ValueAccessorDirective, CommonFormInputDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
})
class TestCheckboxComponent extends CheckboxDirective {}

@Component({
  imports: [TestCheckboxComponent, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<test-checkbox
    label="Accept"
    inputId="accept"
    [disabled]="disabled()"
    [formControl]="control"
  />`,
})
class ReactiveHostComponent {
  control = new FormControl(false);
  disabled = signal(false);
  checkbox = viewChild.required(TestCheckboxComponent);
}

@Component({
  imports: [TestCheckboxComponent, FormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<test-checkbox
    label="Accept"
    inputId="accept"
    [(ngModel)]="value"
  />`,
})
class TemplateHostComponent {
  value = false;
  checkbox = viewChild.required(TestCheckboxComponent);
}

describe('CheckboxDirective', () => {
  function reactive() {
    const fixture = TestBed.createComponent(ReactiveHostComponent);
    fixture.detectChanges();
    return {
      fixture,
      host: fixture.componentInstance,
      checkbox: fixture.componentInstance.checkbox(),
    };
  }

  it('reads its label and input id', () => {
    const { checkbox } = reactive();
    expect(checkbox.label()).toBe('Accept');
    expect(checkbox.inputId()).toBe('accept');
  });

  it('defaults hint to undefined and disabled to false', () => {
    const { checkbox } = reactive();
    expect(checkbox.hint()).toBeUndefined();
    expect(checkbox.disabled()).toBe(false);
  });

  it('declares no checked input, which no checkbox template renders', () => {
    const inputs = reflectComponentType(TestCheckboxComponent)?.inputs.map(
      (input) => input.propName,
    );
    expect(inputs).toEqual(
      expect.arrayContaining(['label', 'inputId', 'hint', 'disabled']),
    );
    expect(inputs).not.toContain('checked');
  });

  it('injects the reactive control it is bound to', () => {
    const { checkbox, host } = reactive();
    expect(checkbox.ngControl.control).toBe(host.control);
  });

  it('injects the common input directive from the host', () => {
    const { checkbox } = reactive();
    expect(checkbox.commonFormInput).toBeInstanceOf(CommonFormInputDirective);
  });

  it('toggle flips the control value', () => {
    const { checkbox, host } = reactive();
    checkbox.toggle();
    expect(host.control.value).toBe(true);
    checkbox.toggle();
    expect(host.control.value).toBe(false);
  });

  it('toggle leaves the value alone while the input disabled is set', () => {
    const { checkbox, host, fixture } = reactive();
    host.disabled.set(true);
    fixture.detectChanges();
    checkbox.toggle();
    expect(host.control.value).toBe(false);
  });

  it('works with template-driven binding', async () => {
    const fixture = TestBed.createComponent(TemplateHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const checkbox = fixture.componentInstance.checkbox();
    expect(checkbox.ngControl).toBeInstanceOf(NgModel);
    checkbox.toggle();
    expect(fixture.componentInstance.value).toBe(true);
  });
});
