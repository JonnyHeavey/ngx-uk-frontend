import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  viewChild,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormGroupDirective } from '../index';

/** Puts the selectorless base directive in a template; the provider lets a query for the base class find it. */
@Directive({
  selector: '[libFormGroup]',
  providers: [
    { provide: FormGroupDirective, useExisting: TestFormGroupDirective },
  ],
})
class TestFormGroupDirective extends FormGroupDirective {}

@Component({
  imports: [TestFormGroupDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div
      libFormGroup
      label="Name"
      labelFor="name"
      errorMessage="Enter a name"
      hint="As on your passport"
      isPageTitle
    ></div>
    <div libFormGroup></div>
  `,
})
class HostComponent {
  groups = viewChild.required(FormGroupDirective);
}

function groups() {
  const fixture = TestBed.createComponent(HostComponent);
  fixture.detectChanges();
  const [full, bare] = fixture.debugElement
    .queryAll((d) => d.injector.get(FormGroupDirective, null) !== null)
    .map((d) => d.injector.get(FormGroupDirective));
  return { full, bare };
}

describe('FormGroupDirective', () => {
  it('reads every text input', () => {
    const { full } = groups();
    expect(full.label()).toBe('Name');
    expect(full.labelFor()).toBe('name');
    expect(full.errorMessage()).toBe('Enter a name');
    expect(full.hint()).toBe('As on your passport');
  });

  it('coerces the bare isPageTitle attribute to true', () => {
    expect(groups().full.isPageTitle()).toBe(true);
  });

  it('leaves everything unset by default', () => {
    const { bare } = groups();
    expect(bare.label()).toBeUndefined();
    expect(bare.labelFor()).toBeUndefined();
    expect(bare.errorMessage()).toBeUndefined();
    expect(bare.hint()).toBeUndefined();
    expect(bare.isPageTitle()).toBe(false);
  });
});

describe('FormGroupDirective field context', () => {
  it('names the hint and the error after labelFor', () => {
    const { full } = groups();
    expect(full.fieldId()).toBe('name');
    expect(full.hintId()).toBe('name-hint');
    expect(full.errorId()).toBe('name-error');
    expect(full.hasError()).toBe(true);
  });

  it('generates the base id when labelFor is not set', () => {
    const { full, bare } = groups();
    expect(bare.fieldId()).toMatch(/^ngx-uk-field-\d+$/);
    expect(bare.fieldId()).not.toBe(full.fieldId());
  });

  it('has no hint id, no error id and no error while neither is set', () => {
    const { bare } = groups();
    expect(bare.hintId()).toBeNull();
    expect(bare.errorId()).toBeNull();
    expect(bare.hasError()).toBe(false);
  });
});
