import { ChangeDetectionStrategy, Component, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  FormControl,
  FormsModule,
  NgModel,
  ReactiveFormsModule,
} from '@angular/forms';
import { By } from '@angular/platform-browser';
import {
  CommonFormInputDirective,
  ValueAccessorDirective,
} from '@ngx-uk-frontend/core/form-utils';
import { RadioDirective, RadioOptionDirective } from '../index';

@Component({
  selector: 'test-radio',
  template: '',
  hostDirectives: [
    ValueAccessorDirective,
    { directive: CommonFormInputDirective, inputs: ['inputId'] },
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
})
class TestRadioComponent extends RadioDirective {}

@Component({
  selector: 'test-radio-option',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
})
class TestRadioOptionComponent extends RadioOptionDirective {}

@Component({
  imports: [TestRadioComponent, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<test-radio [formControl]="control" />
    <test-radio [formControl]="control" small inline />`,
})
class ReactiveHostComponent {
  control = new FormControl<string | null>(null);
  radio = viewChild.required(TestRadioComponent);
}

@Component({
  imports: [TestRadioComponent, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<test-radio inputId="where" [formControl]="control" />`,
})
class IdHostComponent {
  control = new FormControl<string | null>(null);
  radio = viewChild.required(TestRadioComponent);
}

@Component({
  imports: [TestRadioComponent, FormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<test-radio [(ngModel)]="value" />`,
})
class TemplateHostComponent {
  value: string | null = null;
  radio = viewChild.required(TestRadioComponent);
}

@Component({
  imports: [TestRadioOptionComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <test-radio-option #plain label="Yes" value="yes" />
    <test-radio-option
      #full
      label="No"
      value="no"
      hint="Skip the next question"
      isDivided
    />
  `,
})
class OptionHostComponent {
  plain = viewChild.required<TestRadioOptionComponent>('plain');
  full = viewChild.required<TestRadioOptionComponent>('full');
}

describe('RadioDirective', () => {
  function reactive() {
    const fixture = TestBed.createComponent(ReactiveHostComponent);
    fixture.detectChanges();
    return {
      fixture,
      host: fixture.componentInstance,
      radio: fixture.componentInstance.radio(),
    };
  }

  it('is neither small nor inline by default', () => {
    const { radio } = reactive();
    expect(radio.small()).toBe(false);
    expect(radio.inline()).toBe(false);
  });

  it('injects the control it is bound to and the common input directive', () => {
    const { radio, host } = reactive();
    expect(radio.ngControl.control).toBe(host.control);
    expect(radio.commonFormInput).toBeInstanceOf(CommonFormInputDirective);
  });

  it('setValue writes a new value to the control', () => {
    const { radio, host } = reactive();
    radio.setValue('yes');
    expect(host.control.value).toBe('yes');
  });

  it('setValue does not touch the control when the value is unchanged', () => {
    const { radio, host } = reactive();
    radio.setValue('yes');
    const spy = jest.spyOn(host.control, 'setValue');
    radio.setValue('yes');
    expect(spy).not.toHaveBeenCalled();
  });

  it('setValue replaces an earlier choice', () => {
    const { radio, host } = reactive();
    radio.setValue('yes');
    radio.setValue('no');
    expect(host.control.value).toBe('no');
  });

  it('generates a group id unique to each instance', () => {
    const { fixture } = reactive();
    const [first, second] = fixture.debugElement
      .queryAll(By.directive(TestRadioComponent))
      .map((el) => el.componentInstance as TestRadioComponent);
    expect(first.groupId()).toMatch(/^ngx-uk-radio-\d+$/);
    expect(second.groupId()).not.toBe(first.groupId());
  });

  it('takes inputId as the group id when one is supplied', () => {
    const fixture = TestBed.createComponent(IdHostComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.radio().groupId()).toBe('where');
  });

  it('gives the first option the group id and later options a numbered id', () => {
    const fixture = TestBed.createComponent(IdHostComponent);
    fixture.detectChanges();
    const radio = fixture.componentInstance.radio();
    expect([0, 1, 2].map((index) => radio.optionId(index))).toEqual([
      'where',
      'where-2',
      'where-3',
    ]);
  });

  it('works with template-driven binding', async () => {
    const fixture = TestBed.createComponent(TemplateHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const radio = fixture.componentInstance.radio();
    expect(radio.ngControl).toBeInstanceOf(NgModel);
    radio.setValue('no');
    expect(fixture.componentInstance.value).toBe('no');
  });
});

describe('RadioOptionDirective', () => {
  function host() {
    const fixture = TestBed.createComponent(OptionHostComponent);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  it('reads the required label and value', () => {
    const { plain } = host();
    expect(plain().label()).toBe('Yes');
    expect(plain().value()).toBe('yes');
  });

  it('has no hint and is not divided by default', () => {
    const { plain } = host();
    expect(plain().hint()).toBeUndefined();
    expect(plain().isDivided()).toBe(false);
  });

  it('reads the hint and the bare isDivided attribute', () => {
    const { full } = host();
    expect(full().hint()).toBe('Skip the next question');
    expect(full().isDivided()).toBe(true);
  });
});
