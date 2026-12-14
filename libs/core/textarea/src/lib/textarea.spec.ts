import { ChangeDetectionStrategy, Component, viewChild } from '@angular/core';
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
import { TextareaDirective } from '../index';

@Component({
  selector: 'test-textarea',
  template: '',
  hostDirectives: [ValueAccessorDirective, CommonFormInputDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
})
class TestTextareaComponent extends TextareaDirective {}

@Component({
  imports: [TestTextareaComponent, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <test-textarea #plain [formControl]="control" />
    <test-textarea
      #full
      [formControl]="control"
      [rows]="6"
      [cols]="40"
      wrap="hard"
      placeholder="Tell us more"
      [maxlength]="200"
      [minlength]="10"
      [readonly]="true"
      [disabled]="true"
      autocomplete="off"
      [spellcheck]="false"
      autocapitalize="sentences"
    />
  `,
})
class ReactiveHostComponent {
  control = new FormControl('');
  plain = viewChild.required<TestTextareaComponent>('plain');
  full = viewChild.required<TestTextareaComponent>('full');
}

@Component({
  imports: [TestTextareaComponent, FormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<test-textarea [(ngModel)]="value" />`,
})
class TemplateHostComponent {
  value = 'a';
  textarea = viewChild.required(TestTextareaComponent);
}

describe('TextareaDirective', () => {
  function reactive() {
    const fixture = TestBed.createComponent(ReactiveHostComponent);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  it('defaults to two rows with nothing else set', () => {
    const textarea = reactive().plain();
    expect(textarea.rows()).toBe(2);
    expect(textarea.cols()).toBeUndefined();
    expect(textarea.wrap()).toBeUndefined();
    expect(textarea.placeholder()).toBeUndefined();
    expect(textarea.maxlength()).toBeUndefined();
    expect(textarea.minlength()).toBeUndefined();
    expect(textarea.readonly()).toBe(false);
    expect(textarea.disabled()).toBe(false);
    expect(textarea.autocomplete()).toBeUndefined();
    expect(textarea.spellcheck()).toBeUndefined();
    expect(textarea.autocapitalize()).toBeUndefined();
  });

  it('reads every input it is given', () => {
    const textarea = reactive().full();
    expect(textarea.rows()).toBe(6);
    expect(textarea.cols()).toBe(40);
    expect(textarea.wrap()).toBe('hard');
    expect(textarea.placeholder()).toBe('Tell us more');
    expect(textarea.maxlength()).toBe(200);
    expect(textarea.minlength()).toBe(10);
    expect(textarea.readonly()).toBe(true);
    expect(textarea.disabled()).toBe(true);
    expect(textarea.autocomplete()).toBe('off');
    expect(textarea.spellcheck()).toBe(false);
    expect(textarea.autocapitalize()).toBe('sentences');
  });

  it('injects the control it is bound to and the common input directive', () => {
    const host = reactive();
    expect(host.plain().ngControl.control).toBe(host.control);
    expect(host.plain().commonFormInput).toBeInstanceOf(
      CommonFormInputDirective,
    );
  });

  it('exposes the bound control state as signals', () => {
    const host = reactive();
    const state = host.plain().controlState;
    expect(state.showError()).toBe(false);

    host.control.setErrors({ required: true });
    host.control.markAsTouched();
    expect(state.touched()).toBe(true);
    expect(state.showError()).toBe(true);
  });

  it('works with template-driven binding', () => {
    const fixture = TestBed.createComponent(TemplateHostComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.textarea().ngControl).toBeInstanceOf(
      NgModel,
    );
  });
});
