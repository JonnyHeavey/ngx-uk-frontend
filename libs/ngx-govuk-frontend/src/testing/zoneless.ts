import { provideZonelessChangeDetection, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

/**
 * Renders `component` in a TestBed that schedules change detection without
 * Zone.js, as an Angular 22 application does by default, and waits for the
 * first render.
 *
 * Use it in the spec that proves a component updates its view without Zone.js.
 * Keep the host's state in signals or form controls, change it the way an
 * application would (for example `control.markAsTouched()`), then
 * `await fixture.whenStable()` before asserting. Do not call
 * `fixture.detectChanges()`: that forces a render and would hide a component
 * that never asks for one.
 */
export async function createZonelessFixture<T>(
  component: Type<T>,
): Promise<ComponentFixture<T>> {
  TestBed.configureTestingModule({
    providers: [provideZonelessChangeDetection()],
  });
  const fixture = TestBed.createComponent(component);
  await fixture.whenStable();
  return fixture;
}
