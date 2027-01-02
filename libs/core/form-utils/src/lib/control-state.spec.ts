import {
  ChangeDetectionStrategy,
  Component,
  provideZonelessChangeDetection,
  signal,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  AbstractControl,
  ControlEvent,
  FormControl,
  FormGroup,
  FormsModule,
  NgModel,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { By } from '@angular/platform-browser';
import { Subject } from 'rxjs';
import {
  injectControlState,
  injectNgControl,
  ValueAccessorDirective,
} from '../index';

@Component({
  selector: 'lib-probe',
  hostDirectives: [ValueAccessorDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span [class.error]="state.showError()">{{
    state.touched()
  }}</span>`,
})
class ProbeComponent {
  readonly ngControl = injectNgControl();
  readonly state = injectControlState(this.ngControl);
}

@Component({
  imports: [ProbeComponent, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (shown()) {
      <lib-probe [formControl]="control" />
    }
  `,
})
class ReactiveHostComponent {
  readonly control = new FormControl('', Validators.required);
  readonly shown = signal(true);
}

@Component({
  selector: 'lib-value-probe',
  hostDirectives: [ValueAccessorDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `{{ record(state.value()) }}`,
})
class ValueProbeComponent {
  readonly ngControl = injectNgControl();
  readonly state = injectControlState(this.ngControl);
  /** Every value the template read, in render order. */
  readonly rendered: unknown[] = [];

  record(value: unknown) {
    this.rendered.push(value);
    return value;
  }
}

@Component({
  imports: [ValueProbeComponent, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<form [formGroup]="group">
    <lib-value-probe formControlName="name" />
  </form>`,
})
class ValueHostComponent {
  readonly group = new FormGroup({
    name: new FormControl('Sam'),
  });
}

@Component({
  imports: [ProbeComponent, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<form [formGroup]="group">
    <lib-probe formControlName="name" />
  </form>`,
})
class NamedHostComponent {
  readonly group = new FormGroup({
    name: new FormControl('Sam', Validators.required),
  });
}

@Component({
  imports: [ProbeComponent, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<lib-probe name="name" [(ngModel)]="value" required />`,
})
class TemplateHostComponent {
  value = '';
}

function probe(fixture: {
  debugElement: import('@angular/core').DebugElement;
}) {
  return fixture.debugElement
    .query(By.directive(ProbeComponent))
    .injector.get(ProbeComponent);
}

describe('injectControlState', () => {
  it('reads the state of a reactive control', () => {
    const fixture = TestBed.createComponent(ReactiveHostComponent);
    fixture.detectChanges();
    const { state } = probe(fixture);

    expect(state.touched()).toBe(false);
    expect(state.invalid()).toBe(true);
    expect(state.errors()).toEqual({ required: true });
    expect(state.disabled()).toBe(false);
    expect(state.showError()).toBe(false);
  });

  it('follows the control as it is touched, filled in and disabled', () => {
    const fixture = TestBed.createComponent(ReactiveHostComponent);
    fixture.detectChanges();
    const { state } = probe(fixture);
    const control = fixture.componentInstance.control;

    control.markAsTouched();
    expect(state.touched()).toBe(true);
    expect(state.showError()).toBe(true);

    control.setValue('Sam');
    expect(state.invalid()).toBe(false);
    expect(state.errors()).toBeNull();
    expect(state.showError()).toBe(false);

    control.disable();
    expect(state.disabled()).toBe(true);
  });

  it('follows the value of the control', () => {
    const fixture = TestBed.createComponent(ReactiveHostComponent);
    fixture.detectChanges();
    const { state } = probe(fixture);
    expect(state.value()).toBe('');

    fixture.componentInstance.control.setValue('Sam');

    expect(state.value()).toBe('Sam');
  });

  it('reads the value the control already holds at the first render', () => {
    const fixture = TestBed.createComponent(ValueHostComponent);
    fixture.detectChanges();
    const { rendered } = fixture.debugElement
      .query(By.directive(ValueProbeComponent))
      .injector.get(ValueProbeComponent);

    // The first pass runs before the post-render subscription bumps the signals.
    expect(rendered[0]).toBe('Sam');
  });

  it('reads a control that formControlName binds after the component is created', () => {
    const fixture = TestBed.createComponent(NamedHostComponent);
    fixture.detectChanges();
    const { state } = probe(fixture);

    expect(state.invalid()).toBe(false);
    fixture.componentInstance.group.controls.name.setValue('');
    expect(state.invalid()).toBe(true);
  });

  it('reads a template-driven control', async () => {
    const fixture = TestBed.createComponent(TemplateHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const { state } = probe(fixture);
    const control = fixture.debugElement
      .query(By.directive(NgModel))
      .injector.get(NgModel).control;

    expect(state.invalid()).toBe(true);
    control.markAsTouched();
    expect(state.showError()).toBe(true);
  });

  it('updates the view without Zone.js when the control changes from outside', async () => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
    const fixture = TestBed.createComponent(ReactiveHostComponent);
    await fixture.whenStable();
    const span: HTMLElement = fixture.nativeElement.querySelector('span');
    expect(span.classList).not.toContain('error');

    fixture.componentInstance.control.markAsTouched();
    await fixture.whenStable();

    expect(span.textContent?.trim()).toBe('true');
    expect(span.classList).toContain('error');
  });

  it('stops watching the control when the component is destroyed', () => {
    const fixture = TestBed.createComponent(ReactiveHostComponent);
    const control: AbstractControl = fixture.componentInstance.control;
    const events = new Subject<ControlEvent>();
    Object.defineProperty(control, 'events', { value: events });

    fixture.detectChanges();
    expect(events.observed).toBe(true);

    fixture.componentInstance.shown.set(false);
    fixture.detectChanges();
    expect(events.observed).toBe(false);
  });
});
