import {
  ChangeDetectionStrategy,
  Component,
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
import { TextInputDirective } from '../index';

@Component({
  selector: 'test-text-input',
  template: '',
  hostDirectives: [ValueAccessorDirective, CommonFormInputDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
})
class TestTextInputComponent extends TextInputDirective {}

@Component({
  imports: [TestTextInputComponent, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <test-text-input #plain [formControl]="control" />
    <test-text-input
      #full
      [formControl]="control"
      type="email"
      inputmode="email"
      pattern="[a-z]+"
      autocomplete="email"
      [spellcheck]="false"
      autocapitalize="none"
      width="one-half"
      [fixedWidth]="10"
      [disabled]="disabled()"
      [readonly]="true"
      placeholder="you@example.com"
      [maxlength]="40"
      [minlength]="3"
    />
  `,
})
class ReactiveHostComponent {
  control = new FormControl('');
  disabled = signal(true);
  plain = viewChild.required<TestTextInputComponent>('plain');
  full = viewChild.required<TestTextInputComponent>('full');
}

@Component({
  imports: [TestTextInputComponent, FormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<test-text-input [(ngModel)]="value" />`,
})
class TemplateHostComponent {
  value = 'a';
  input = viewChild.required(TestTextInputComponent);
}

describe('TextInputDirective', () => {
  function reactive() {
    const fixture = TestBed.createComponent(ReactiveHostComponent);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  it('defaults to a text input with nothing else set', () => {
    const input = reactive().plain();
    expect(input.type()).toBe('text');
    expect(input.inputmode()).toBeUndefined();
    expect(input.pattern()).toBeUndefined();
    expect(input.autocomplete()).toBeUndefined();
    expect(input.spellcheck()).toBeUndefined();
    expect(input.autocapitalize()).toBeUndefined();
    expect(input.width()).toBeUndefined();
    expect(input.fixedWidth()).toBeUndefined();
    expect(input.disabled()).toBe(false);
    expect(input.readonly()).toBe(false);
    expect(input.placeholder()).toBeUndefined();
    expect(input.maxlength()).toBeUndefined();
    expect(input.minlength()).toBeUndefined();
  });

  it('reads every input it is given', () => {
    const input = reactive().full();
    expect(input.type()).toBe('email');
    expect(input.inputmode()).toBe('email');
    expect(input.pattern()).toBe('[a-z]+');
    expect(input.autocomplete()).toBe('email');
    expect(input.spellcheck()).toBe(false);
    expect(input.autocapitalize()).toBe('none');
    expect(input.width()).toBe('one-half');
    expect(input.fixedWidth()).toBe(10);
    expect(input.disabled()).toBe(true);
    expect(input.readonly()).toBe(true);
    expect(input.placeholder()).toBe('you@example.com');
    expect(input.maxlength()).toBe(40);
    expect(input.minlength()).toBe(3);
  });

  it('injects the control it is bound to and the common input directive', () => {
    const host = reactive();
    expect(host.plain().ngControl.control).toBe(host.control);
    expect(host.plain().commonFormInput).toBeInstanceOf(
      CommonFormInputDirective,
    );
  });

  it('exposes the bound control state and field ARIA as signals', () => {
    const host = reactive();
    const input = host.plain();
    expect(input.controlState.touched()).toBe(false);
    expect(input.fieldAria.invalid()).toBe(false);
    expect(input.fieldAria.describedBy()).toBeNull();

    host.control.setErrors({ required: true });
    host.control.markAsTouched();
    expect(input.controlState.showError()).toBe(true);
    expect(input.fieldAria.invalid()).toBe(true);
  });

  it('works with template-driven binding', () => {
    const fixture = TestBed.createComponent(TemplateHostComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.input().ngControl).toBeInstanceOf(NgModel);
  });
});
