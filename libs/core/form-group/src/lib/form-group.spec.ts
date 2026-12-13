import { ChangeDetectionStrategy, Component, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormGroupDirective } from '../index';

@Component({
  imports: [FormGroupDirective],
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

describe('FormGroupDirective', () => {
  function groups() {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const [full, bare] = fixture.debugElement
      .queryAll((d) => d.injector.get(FormGroupDirective, null) !== null)
      .map((d) => d.injector.get(FormGroupDirective));
    return { full, bare };
  }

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
