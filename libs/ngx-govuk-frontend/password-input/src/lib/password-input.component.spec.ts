import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  AbstractControl,
  FormControl,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { By } from '@angular/platform-browser';
import { GovUKFormGroupComponent } from 'ngx-govuk-frontend/form-group';
import { expectNoAxeViolations } from '../../../src/testing/axe';
import { createZonelessFixture } from '../../../src/testing/zoneless';
import { GovUKPasswordInputComponent } from './password-input.component';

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
      <ngx-govuk-password-input
        formControlName="testInput"
        [inputId]="inputId"
        [autocomplete]="autocomplete"
        [extraClasses]="extraClasses"
      ></ngx-govuk-password-input>
    </form>
  `,
  imports: [GovUKPasswordInputComponent, ReactiveFormsModule],
})
class TestHostComponent {
  inputId = '';
  autocomplete = 'off';
  extraClasses = '';
  form: FormGroup;
  component = viewChild.required(GovUKPasswordInputComponent);

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      testInput: ['', Validators.required],
    });
  }
}

describe('GovUKPasswordInputComponent', () => {
  let component: GovUKPasswordInputComponent;
  let fixture: ComponentFixture<TestHostComponent>;
  let hostComponent: TestHostComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({}).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    hostComponent = fixture.componentInstance;
    component = fixture.componentInstance.component();

    fixture.detectChanges();
  });

  it('should create', () => {
    TestBed.runInInjectionContext(() => {
      expect(component).toBeTruthy();
    });
  });

  it('should update form control value', () => {
    const testValue = 'test password';
    const hostComponent = fixture.componentInstance;

    hostComponent.form.get('testInput')?.setValue(testValue);
    fixture.detectChanges();

    expect(hostComponent.form.get('testInput')?.value).toBe(testValue);
  });

  it('should handle form validation', () => {
    const hostComponent = fixture.componentInstance;
    const control = hostComponent.form.get('testInput');

    control?.setValue('');
    expect(control?.valid).toBeFalsy();

    control?.setValue('password123');
    expect(control?.valid).toBeTruthy();
  });

  it('should render id attribute in DOM when inputId is set', () => {
    const hostComponent = fixture.componentInstance;
    hostComponent.inputId = 'test-password-id';
    fixture.detectChanges();

    const inputElement = fixture.nativeElement.querySelector('.govuk-input');
    expect(inputElement.getAttribute('id')).toBe('test-password-id');
  });

  it('should render autocomplete attribute in DOM when autocomplete is set', () => {
    hostComponent.autocomplete = 'new-password';
    fixture.detectChanges();

    const inputElement = fixture.nativeElement.querySelector('.govuk-input');
    expect(inputElement.getAttribute('autocomplete')).toBe('new-password');
  });

  it('should render extraClasses in DOM when set', () => {
    hostComponent.extraClasses = 'custom-class another-class';
    fixture.detectChanges();

    const inputElement = fixture.nativeElement.querySelector('.govuk-input');
    expect(inputElement.classList.contains('custom-class')).toBeTruthy();
    expect(inputElement.classList.contains('another-class')).toBeTruthy();
  });

  it('should toggle password visibility when show/hide button is clicked', () => {
    const button = fixture.nativeElement.querySelector(
      '.govuk-password-input__toggle',
    );
    const input = fixture.nativeElement.querySelector('.govuk-input');

    expect(input.getAttribute('type')).toBe('password');
    expect(button.textContent.trim()).toBe('Show');

    button.click();
    fixture.detectChanges();

    expect(input.getAttribute('type')).toBe('text');
    expect(button.textContent.trim()).toBe('Hide');

    button.click();
    fixture.detectChanges();

    expect(input.getAttribute('type')).toBe('password');
    expect(button.textContent.trim()).toBe('Show');
  });

  it('should add error class when form control has validation error', () => {
    const control = hostComponent.form.get('testInput');
    control?.setValue('');
    control?.markAsTouched();
    fixture.detectChanges();

    const inputElement = fixture.nativeElement.querySelector('.govuk-input');
    expect(inputElement.classList.contains('govuk-input--error')).toBeTruthy();
  });

  it('should not have error class when form control has no validation errors', () => {
    const control = hostComponent.form.get('testInput');
    control?.setValue('valid value');
    control?.markAsTouched();
    fixture.detectChanges();

    const inputElement = fixture.nativeElement.querySelector('.govuk-input');
    expect(inputElement.classList.contains('govuk-input--error')).toBeFalsy();
  });

  it('should not have error class when form control has not been touched', () => {
    const control = hostComponent.form.get('testInput');
    control?.setValue('');
    fixture.detectChanges();

    const inputElement = fixture.nativeElement.querySelector('.govuk-input');
    expect(inputElement.classList.contains('govuk-input--error')).toBeFalsy();
  });
});

/** A labelled field whose hint and error message the spec sets. */
interface FieldHost {
  readonly hint: WritableSignal<string>;
  readonly errorMessage: WritableSignal<string | undefined>;
}

/** The control a field host binds, found the same way for both binding kinds. */
function boundControl(fixture: ComponentFixture<FieldHost>): AbstractControl {
  const host = fixture.debugElement.query(
    By.directive(GovUKPasswordInputComponent),
  );
  return host.injector.get(GovUKPasswordInputComponent).ngControl
    .control as AbstractControl;
}

@Component({
  imports: [
    GovUKFormGroupComponent,
    GovUKPasswordInputComponent,
    ReactiveFormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ngx-govuk-form-group
      label="Field"
      labelFor="field"
      [hint]="hint()"
      [errorMessage]="errorMessage()"
    >
      <ngx-govuk-password-input inputId="field" [formControl]="control" />
    </ngx-govuk-form-group>
  `,
})
class ReactiveFieldHostComponent implements FieldHost {
  readonly control = new FormControl('', Validators.required);
  readonly hint = signal('A hint');
  readonly errorMessage = signal<string | undefined>(undefined);
}

@Component({
  imports: [GovUKFormGroupComponent, GovUKPasswordInputComponent, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ngx-govuk-form-group
      label="Field"
      labelFor="field"
      [hint]="hint()"
      [errorMessage]="errorMessage()"
    >
      <ngx-govuk-password-input
        inputId="field"
        name="field"
        [(ngModel)]="value"
        required
      />
    </ngx-govuk-form-group>
  `,
})
class TemplateFieldHostComponent implements FieldHost {
  value = '';
  readonly hint = signal('A hint');
  readonly errorMessage = signal<string | undefined>(undefined);
}

describe.each<[string, Type<FieldHost>]>([
  ['reactive', ReactiveFieldHostComponent],
  ['template-driven', TemplateFieldHostComponent],
])('GovUKPasswordInputComponent in a form group (%s)', (_kind, hostType) => {
  async function render(): Promise<ComponentFixture<FieldHost>> {
    const fixture = TestBed.createComponent(hostType);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  function field(fixture: ComponentFixture<unknown>): HTMLInputElement {
    return fixture.nativeElement.querySelector('input.govuk-input');
  }

  it('marks an errored field invalid and describes it by its hint and error', async () => {
    const fixture = await render();
    boundControl(fixture).markAsTouched();
    fixture.componentInstance.errorMessage.set('Enter a value');
    fixture.detectChanges();

    expect(field(fixture).getAttribute('aria-invalid')).toBe('true');
    expect(field(fixture).getAttribute('aria-describedby')).toBe(
      'field-hint field-error',
    );
  });

  it('gives a valid field neither error attribute', async () => {
    const fixture = await render();
    const control = boundControl(fixture);
    control.setValue('secret-value');
    control.markAsTouched();
    fixture.detectChanges();

    expect(field(fixture).hasAttribute('aria-invalid')).toBe(false);
    expect(field(fixture).getAttribute('aria-describedby')).toBe('field-hint');
    expect(field(fixture).classList).not.toContain('govuk-input--error');
  });

  it('shows the error class when the group shows an error message', async () => {
    const fixture = await render();
    fixture.componentInstance.errorMessage.set('Enter a value');
    fixture.detectChanges();

    expect(field(fixture).classList).toContain('govuk-input--error');
  });

  it('has no axe violations when it shows an error', async () => {
    const fixture = await render();
    boundControl(fixture).markAsTouched();
    fixture.componentInstance.errorMessage.set('Enter a value');
    fixture.detectChanges();

    await expectNoAxeViolations(fixture.nativeElement);
  });

  it('shows the password as text after the toggle is pressed', async () => {
    const fixture = await render();
    const toggle: HTMLButtonElement = fixture.nativeElement.querySelector(
      'button.govuk-password-input__toggle',
    );
    expect(field(fixture).type).toBe('password');

    toggle.click();
    fixture.detectChanges();

    expect(field(fixture).type).toBe('text');
    expect(toggle.textContent?.trim()).toBe('Hide');
  });

  describe('without Zone.js', () => {
    it('shows the error class when the control is marked touched and is invalid', async () => {
      const fixture = await createZonelessFixture(hostType);
      const element = field(fixture);
      expect(element.classList).not.toContain('govuk-input--error');

      boundControl(fixture).markAsTouched();
      await fixture.whenStable();

      expect(element.classList).toContain('govuk-input--error');
      expect(element.getAttribute('aria-invalid')).toBe('true');
    });

    it('clears the error class when the control becomes valid', async () => {
      const fixture = await createZonelessFixture(hostType);
      const control = boundControl(fixture);
      control.markAsTouched();
      await fixture.whenStable();

      control.setValue('secret-value');
      await fixture.whenStable();

      expect(field(fixture).classList).not.toContain('govuk-input--error');
      expect(field(fixture).hasAttribute('aria-invalid')).toBe(false);
    });

    it('adds the error to the description when the group shows one', async () => {
      const fixture = await createZonelessFixture(hostType);
      fixture.componentInstance.errorMessage.set('Enter a value');
      await fixture.whenStable();

      expect(field(fixture).getAttribute('aria-describedby')).toBe(
        'field-hint field-error',
      );
    });

    it('shows the password as text after the toggle is pressed', async () => {
      const fixture = await createZonelessFixture(hostType);

      fixture.nativeElement
        .querySelector('button.govuk-password-input__toggle')
        .click();
      await fixture.whenStable();

      expect(field(fixture).type).toBe('text');
    });
  });
});

describe('GovUKPasswordInputComponent outside a form group', () => {
  it('has no description and is not marked invalid', async () => {
    @Component({
      imports: [GovUKPasswordInputComponent, ReactiveFormsModule],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `<ngx-govuk-password-input [formControl]="control" />`,
    })
    class BareHostComponent {
      control = new FormControl('a');
    }
    const fixture = TestBed.createComponent(BareHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const element = fixture.nativeElement.querySelector('input.govuk-input');
    expect(element.hasAttribute('aria-describedby')).toBe(false);
    expect(element.hasAttribute('aria-invalid')).toBe(false);
  });
});
