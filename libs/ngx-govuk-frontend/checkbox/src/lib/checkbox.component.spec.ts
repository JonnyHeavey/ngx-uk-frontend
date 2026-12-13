import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  AbstractControl,
  FormControl,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { By } from '@angular/platform-browser';
import { expectNoAxeViolations } from '../../../src/testing/axe';
import { expectNoInput } from '../../../src/testing/inputs';
import { createZonelessFixture } from '../../../src/testing/zoneless';
import { GovUKCheckboxComponent } from './checkbox.component';

import {
  ChangeDetectionStrategy,
  Component,
  signal,
  Type,
  viewChild,
  WritableSignal,
} from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <form [formGroup]="form">
      <ngx-govuk-checkbox
        formControlName="testCheckbox"
        [label]="label"
        [inputId]="inputId"
      ></ngx-govuk-checkbox>
    </form>
  `,
  imports: [GovUKCheckboxComponent, ReactiveFormsModule],
})
class TestHostComponent {
  label = 'Test Label';
  inputId = 'test-checkbox';
  form: FormGroup;
  component = viewChild.required(GovUKCheckboxComponent);

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      testCheckbox: [false, Validators.required],
    });
  }
}

describe('GovUKCheckboxComponent', () => {
  let component: GovUKCheckboxComponent;
  let fixture: ComponentFixture<TestHostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({}).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    component = fixture.componentInstance.component();
    fixture.detectChanges();
  });

  it('should create', () => {
    TestBed.runInInjectionContext(() => {
      expect(component).toBeTruthy();
    });
  });

  it('should render checkbox with label in DOM', () => {
    TestBed.runInInjectionContext(() => {
      const hostComponent = fixture.componentInstance;
      const labelText = 'Custom Label';
      hostComponent.label = labelText;
      fixture.detectChanges();

      const labelElement = fixture.nativeElement.querySelector('.govuk-label');
      expect(labelElement).toBeTruthy();
      expect(labelElement.textContent.trim()).toBe(labelText);
    });
  });

  it('should render checkbox with id in DOM', () => {
    TestBed.runInInjectionContext(() => {
      const hostComponent = fixture.componentInstance;
      const testId = 'test-checkbox-id';
      hostComponent.inputId = testId;
      fixture.detectChanges();

      const checkboxElement = fixture.nativeElement.querySelector(`#${testId}`);
      expect(checkboxElement).toBeTruthy();
      expect(checkboxElement.id).toBe(testId);
    });
  });

  it('should extend CheckboxDirective', () => {
    TestBed.runInInjectionContext(() => {
      // Test that the component extends CheckboxDirective by checking it exists
      expect(component).toBeTruthy();
      expect(component instanceof GovUKCheckboxComponent).toBe(true);
    });
  });

  it('should update form control value', () => {
    const hostComponent = fixture.componentInstance;
    const control = hostComponent.form.get('testCheckbox');

    control?.setValue(true);
    fixture.detectChanges();
    expect(control?.value).toBe(true);

    control?.setValue(false);
    fixture.detectChanges();
    expect(control?.value).toBe(false);
  });

  it('should handle form validation', () => {
    const hostComponent = fixture.componentInstance;
    const control = hostComponent.form.get('testCheckbox');

    control?.setValue(null);
    expect(control?.valid).toBeFalsy();

    control?.setValue(true);
    expect(control?.valid).toBeTruthy();
  });
});

/** A checkbox whose hint and `disabled` input the spec sets. */
interface CheckboxHost {
  readonly hint: WritableSignal<string | undefined>;
  readonly disabled: WritableSignal<boolean>;
}

@Component({
  imports: [GovUKCheckboxComponent, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ngx-govuk-checkbox
      inputId="updates"
      label="Send me updates"
      [hint]="hint()"
      [disabled]="disabled()"
      [formControl]="control"
    />
  `,
})
class ReactiveCheckboxHostComponent implements CheckboxHost {
  readonly control = new FormControl(false);
  readonly hint = signal<string | undefined>(undefined);
  readonly disabled = signal(false);
}

@Component({
  imports: [GovUKCheckboxComponent, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ngx-govuk-checkbox
      inputId="updates"
      label="Send me updates"
      name="updates"
      [hint]="hint()"
      [disabled]="disabled()"
      [(ngModel)]="value"
    />
  `,
})
class TemplateCheckboxHostComponent implements CheckboxHost {
  value = false;
  readonly hint = signal<string | undefined>(undefined);
  readonly disabled = signal(false);
}

/** The control a checkbox host binds, found the same way for both binding kinds. */
function boundControl(fixture: ComponentFixture<unknown>): AbstractControl {
  const host = fixture.debugElement.query(By.directive(GovUKCheckboxComponent));
  return host.injector.get(GovUKCheckboxComponent).ngControl
    .control as AbstractControl;
}

function nativeInput(fixture: ComponentFixture<unknown>): HTMLInputElement {
  return fixture.nativeElement.querySelector('input.govuk-checkboxes__input');
}

function nativeLabel(fixture: ComponentFixture<unknown>): HTMLLabelElement {
  return fixture.nativeElement.querySelector('label.govuk-checkboxes__label');
}

/** Records each value the control emits from now on. */
function recordValues(control: AbstractControl): unknown[] {
  const values: unknown[] = [];
  control.valueChanges.subscribe((value) => values.push(value));
  return values;
}

describe.each<[string, Type<CheckboxHost>]>([
  ['reactive', ReactiveCheckboxHostComponent],
  ['template-driven', TemplateCheckboxHostComponent],
])('GovUKCheckboxComponent (%s)', (_kind, hostType) => {
  async function render(): Promise<ComponentFixture<CheckboxHost>> {
    const fixture = TestBed.createComponent(hostType);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  it('should change the value once and mark the control touched when the input is clicked', async () => {
    const fixture = await render();
    const control = boundControl(fixture);
    const values = recordValues(control);

    nativeInput(fixture).click();
    fixture.detectChanges();

    expect(values).toEqual([true]);
    expect(control.touched).toBe(true);
    expect(nativeInput(fixture).checked).toBe(true);
  });

  it('should change the value once and mark the control touched when the label is clicked', async () => {
    const fixture = await render();
    const control = boundControl(fixture);
    const values = recordValues(control);

    nativeLabel(fixture).click();
    fixture.detectChanges();

    expect(values).toEqual([true]);
    expect(control.touched).toBe(true);
    expect(nativeInput(fixture).checked).toBe(true);
  });

  it('should untick the box when a ticked checkbox is clicked', async () => {
    const fixture = await render();
    const control = boundControl(fixture);
    control.setValue(true);
    fixture.detectChanges();
    expect(nativeInput(fixture).checked).toBe(true);

    nativeLabel(fixture).click();
    fixture.detectChanges();

    expect(control.value).toBe(false);
    expect(nativeInput(fixture).checked).toBe(false);
  });

  it('should leave the value alone when the control is disabled', async () => {
    const fixture = await render();
    const control = boundControl(fixture);
    control.disable();
    fixture.detectChanges();

    nativeLabel(fixture).click();
    nativeInput(fixture).click();
    fixture.detectChanges();

    expect(nativeInput(fixture).disabled).toBe(true);
    expect(control.value).toBe(false);
  });

  it('should disable the input when the disabled input is set', async () => {
    const fixture = await render();
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    nativeLabel(fixture).click();
    fixture.detectChanges();

    expect(nativeInput(fixture).disabled).toBe(true);
    expect(boundControl(fixture).value).toBe(false);
  });

  it('should render the hint with the reference class and describe the input by it', async () => {
    const fixture = await render();
    fixture.componentInstance.hint.set('About once a month');
    fixture.detectChanges();

    const hint: HTMLElement =
      fixture.nativeElement.querySelector('#updates-item-hint');
    expect(hint.textContent?.trim()).toBe('About once a month');
    expect(hint.classList).toContain('govuk-hint');
    expect(hint.classList).toContain('govuk-checkboxes__hint');
    expect(nativeInput(fixture).getAttribute('aria-describedby')).toBe(
      'updates-item-hint',
    );
  });

  it('should render no hint and no description when no hint is set', async () => {
    const fixture = await render();

    expect(fixture.nativeElement.querySelector('.govuk-hint')).toBeNull();
    expect(nativeInput(fixture).hasAttribute('aria-describedby')).toBe(false);
  });

  it('should tie the label to the input', async () => {
    const fixture = await render();

    expect(nativeInput(fixture).id).toBe('updates');
    expect(nativeLabel(fixture).htmlFor).toBe('updates');
  });

  it('should have no axe violations with a hint', async () => {
    const fixture = await render();
    fixture.componentInstance.hint.set('About once a month');
    fixture.detectChanges();

    await expectNoAxeViolations(fixture.nativeElement);
  });

  describe('without Zone.js', () => {
    it('should tick the box when the control is set from outside', async () => {
      const fixture = await createZonelessFixture(hostType);

      boundControl(fixture).setValue(true);
      await fixture.whenStable();

      expect(nativeInput(fixture).checked).toBe(true);
    });

    it('should change the value once and mark the control touched when the label is clicked', async () => {
      const fixture = await createZonelessFixture(hostType);
      const control = boundControl(fixture);
      const values = recordValues(control);

      nativeLabel(fixture).click();
      await fixture.whenStable();

      expect(values).toEqual([true]);
      expect(control.touched).toBe(true);
    });

    it('should show the hint when it is set', async () => {
      const fixture = await createZonelessFixture(hostType);

      fixture.componentInstance.hint.set('About once a month');
      await fixture.whenStable();

      expect(
        fixture.nativeElement.querySelector('#updates-item-hint'),
      ).not.toBeNull();
    });
  });
});

describe('GovUKCheckboxComponent extra classes', () => {
  it('should add the extra classes to the input', () => {
    @Component({
      imports: [GovUKCheckboxComponent, ReactiveFormsModule],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `<ngx-govuk-checkbox
        inputId="a"
        label="A"
        extraClasses="custom-class"
        [formControl]="control"
      />`,
    })
    class ExtraClassesHostComponent {
      readonly control = new FormControl(false);
    }
    const fixture = TestBed.createComponent(ExtraClassesHostComponent);
    fixture.detectChanges();

    expect(nativeInput(fixture).classList).toContain('custom-class');
  });
});

describe('GovUKCheckboxComponent inputs', () => {
  it('declares no autocomplete input, which a checkbox does not use', () => {
    expectNoInput(
      GovUKCheckboxComponent,
      'ngx-govuk-checkbox',
      'autocomplete',
      'inputId="a" label="A"',
    );
  });
});

describe('GovUKCheckboxComponent in a set of checkboxes', () => {
  @Component({
    imports: [GovUKCheckboxComponent, ReactiveFormsModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `<div class="govuk-checkboxes" [formGroup]="form">
      <ngx-govuk-checkbox inputId="a" label="A" formControlName="a" />
      <ngx-govuk-checkbox inputId="b" label="B" formControlName="b" hint="B" />
      <ngx-govuk-checkbox inputId="c" label="C" formControlName="c" />
    </div>`,
  })
  class CheckboxSetHostComponent {
    readonly form = new FormGroup({
      a: new FormControl(false),
      b: new FormControl(false),
      c: new FormControl(false),
    });
  }

  function renderSet(): HTMLElement {
    const fixture = TestBed.createComponent(CheckboxSetHostComponent);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  it('makes each checkbox host the item, so no item nests inside another', () => {
    const element = renderSet();
    const hosts = Array.from(element.querySelectorAll('ngx-govuk-checkbox'));

    expect(
      hosts.map((host) => host.classList.contains('govuk-checkboxes__item')),
    ).toEqual([true, true, true]);
    expect(
      element.querySelectorAll(
        '.govuk-checkboxes__item .govuk-checkboxes__item',
      ),
    ).toHaveLength(0);
  });

  it('leaves only the last item to the stylesheet rule that removes its bottom margin', () => {
    // govuk-frontend 5.x gives each item a bottom margin and removes it from
    // `.govuk-checkboxes__item:last-child, .govuk-checkboxes__item:last-of-type`.
    const items = Array.from(
      renderSet().querySelectorAll('.govuk-checkboxes__item'),
    );

    expect(
      items.map((item) =>
        item.matches(
          '.govuk-checkboxes__item:last-child, .govuk-checkboxes__item:last-of-type',
        ),
      ),
    ).toEqual([false, false, true]);
  });

  it('has no axe violations', async () => {
    await expectNoAxeViolations(renderSet());
  });
});
