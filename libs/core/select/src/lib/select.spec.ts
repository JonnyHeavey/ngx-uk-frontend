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
import { SelectDirective, SelectOption } from '../index';

@Component({
  selector: 'test-select',
  template: '',
  hostDirectives: [ValueAccessorDirective, CommonFormInputDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
})
class TestSelectComponent extends SelectDirective {}

@Component({
  imports: [TestSelectComponent, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<test-select
    [options]="options()"
    [disabled]="disabled()"
    [formControl]="control"
  />`,
})
class ReactiveHostComponent {
  options = signal<SelectOption[]>([
    { label: 'One', value: '1' },
    { label: 'Two', value: '2' },
  ]);
  disabled = signal(false);
  control = new FormControl('1');
  select = viewChild.required(TestSelectComponent);
}

@Component({
  imports: [TestSelectComponent, FormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<test-select [options]="[]" [(ngModel)]="value" />`,
})
class TemplateHostComponent {
  value = '1';
  select = viewChild.required(TestSelectComponent);
}

describe('SelectDirective', () => {
  function reactive() {
    const fixture = TestBed.createComponent(ReactiveHostComponent);
    fixture.detectChanges();
    return {
      fixture,
      host: fixture.componentInstance,
      select: fixture.componentInstance.select(),
    };
  }

  it('reads the required options', () => {
    const { select } = reactive();
    expect(select.options()).toEqual([
      { label: 'One', value: '1' },
      { label: 'Two', value: '2' },
    ]);
  });

  it('follows a change of the options', () => {
    const { select, host, fixture } = reactive();
    host.options.set([{ label: 'Three', value: '3' }]);
    fixture.detectChanges();
    expect(select.options()).toEqual([{ label: 'Three', value: '3' }]);
  });

  it('is enabled by default and follows the disabled input', () => {
    const { select, host, fixture } = reactive();
    expect(select.disabled()).toBe(false);
    host.disabled.set(true);
    fixture.detectChanges();
    expect(select.disabled()).toBe(true);
  });

  it('injects the control it is bound to and the common input directive', () => {
    const { select, host } = reactive();
    expect(select.ngControl.control).toBe(host.control);
    expect(select.commonFormInput).toBeInstanceOf(CommonFormInputDirective);
  });

  it('exposes the bound control state and field ARIA as signals', () => {
    const { select, host } = reactive();
    expect(select.controlState.touched()).toBe(false);
    expect(select.fieldAria.invalid()).toBe(false);
    expect(select.fieldAria.describedBy()).toBeNull();

    host.control.setErrors({ required: true });
    host.control.markAsTouched();
    expect(select.controlState.showError()).toBe(true);
    expect(select.fieldAria.invalid()).toBe(true);
  });

  it('works with template-driven binding', () => {
    const fixture = TestBed.createComponent(TemplateHostComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.select().ngControl).toBeInstanceOf(
      NgModel,
    );
  });
});
