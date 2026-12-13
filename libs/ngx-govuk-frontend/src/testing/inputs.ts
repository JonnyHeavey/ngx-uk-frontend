import { ChangeDetectionStrategy, Component, Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

/**
 * Fails the spec unless binding `input` on `selector` is rejected because the
 * component declares no such input, counting the inputs it takes from host
 * directives, which `reflectComponentType` does not list.
 *
 * The component is rendered with `[formControl]="control"` and `attributes`,
 * which must hold any required input, then `[input]` is bound. Unknown
 * property bindings are made errors, so the render throws only when no
 * directive on the element takes `input`. The forms directive declares
 * `disabled`, so check that one with `reflectComponentType`. Call it in a
 * test of its own: it resets the TestBed.
 */
export function expectNoInput(
  component: Type<unknown>,
  selector: string,
  input: string,
  attributes = '',
): void {
  const template = `<${selector} [formControl]="control" ${attributes} [${input}]="'on'"></${selector}>`;

  @Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [component, ReactiveFormsModule],
    template,
  })
  class InputProbeHostComponent {
    readonly control = new FormControl<unknown>(null);
  }

  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ errorOnUnknownProperties: true });
  expect(() =>
    TestBed.createComponent(InputProbeHostComponent).detectChanges(),
  ).toThrow(`Can't bind to '${input}'`);
}
