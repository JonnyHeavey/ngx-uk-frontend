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
import { GovUKTextInputComponent } from './text-input.component';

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
      <ngx-govuk-text-input
        formControlName="testInput"
        [inputId]="inputId"
        [autocomplete]="autocomplete"
        [extraClasses]="extraClasses"
        [prefix]="prefix"
        [suffix]="suffix"
      ></ngx-govuk-text-input>
    </form>
  `,
  imports: [GovUKTextInputComponent, ReactiveFormsModule],
})
class TestHostComponent {
  inputId = '';
  autocomplete = 'off';
  extraClasses = '';
  prefix = '';
  suffix = '';
  form: FormGroup;
  component = viewChild.required(GovUKTextInputComponent);

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      testInput: ['', Validators.required],
    });
  }
}

describe('GovUKTextInputComponent', () => {
  let component: GovUKTextInputComponent;
  let fixture: ComponentFixture<TestHostComponent>;
  let hostComponent: TestHostComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({}).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    hostComponent = fixture.componentInstance;
    component = fixture.componentInstance.component();

    hostComponent.inputId = 'test-input';

    fixture.detectChanges();
  });

  it('should create', () => {
    TestBed.runInInjectionContext(() => {
      expect(component).toBeTruthy();
    });
  });

  it('should update form control value', () => {
    const testValue = 'test input';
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

    control?.setValue('testing');
    expect(control?.valid).toBeTruthy();
  });

  it('should render id attribute in DOM when inputId is set', () => {
    const hostComponent = fixture.componentInstance;
    hostComponent.inputId = 'test-input-id';
    fixture.detectChanges();

    const inputElement = fixture.nativeElement.querySelector('.govuk-input');
    expect(inputElement.getAttribute('id')).toBe('test-input-id');
  });

  it('should render autocomplete attribute in DOM when autocomplete is set', () => {
    const hostComponent = fixture.componentInstance;
    hostComponent.autocomplete = 'given-name';
    fixture.detectChanges();

    const inputElement = fixture.nativeElement.querySelector('.govuk-input');
    expect(inputElement.getAttribute('autocomplete')).toBe('given-name');
  });

  it('should render extraClasses in DOM when set', () => {
    const hostComponent = fixture.componentInstance;
    hostComponent.extraClasses = 'custom-class another-class';
    fixture.detectChanges();

    const inputElement = fixture.nativeElement.querySelector('.govuk-input');
    expect(inputElement.classList.contains('custom-class')).toBeTruthy();
    expect(inputElement.classList.contains('another-class')).toBeTruthy();
  });

  it('should have prefix input', () => {
    TestBed.runInInjectionContext(() => {
      hostComponent.prefix = '£';
      fixture.detectChanges();
      expect(component.prefix()).toBe('£');
    });
  });

  it('should render prefix element in DOM when prefix is set', () => {
    const hostComponent = fixture.componentInstance;
    hostComponent.prefix = '£';
    fixture.detectChanges();

    const prefixElement = fixture.nativeElement.querySelector(
      '.govuk-input__prefix',
    );
    expect(prefixElement).toBeTruthy();
    expect(prefixElement.textContent).toBe('£');
  });

  it('should have suffix input', () => {
    TestBed.runInInjectionContext(() => {
      const hostComponent = fixture.componentInstance;
      hostComponent.suffix = 'per day';
      fixture.detectChanges();
      expect(component.suffix()).toBe('per day');
    });
  });

  it('should render suffix element in DOM when suffix is set', () => {
    const hostComponent = fixture.componentInstance;
    hostComponent.suffix = 'per day';
    fixture.detectChanges();

    const suffixElement = fixture.nativeElement.querySelector(
      '.govuk-input__suffix',
    );
    expect(suffixElement).toBeTruthy();
    expect(suffixElement.textContent).toBe('per day');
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

@Component({
  imports: [
    GovUKFormGroupComponent,
    GovUKTextInputComponent,
    ReactiveFormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ngx-govuk-form-group
      label="Full name"
      labelFor="full-name"
      [hint]="hint()"
      [errorMessage]="errorMessage()"
    >
      <ngx-govuk-text-input inputId="full-name" [formControl]="control" />
    </ngx-govuk-form-group>
  `,
})
class ReactiveFieldHostComponent implements FieldHost {
  readonly control = new FormControl('', Validators.required);
  readonly hint = signal('As on your passport');
  readonly errorMessage = signal<string | undefined>(undefined);
}

@Component({
  imports: [GovUKFormGroupComponent, GovUKTextInputComponent, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ngx-govuk-form-group
      label="Full name"
      labelFor="full-name"
      [hint]="hint()"
      [errorMessage]="errorMessage()"
    >
      <ngx-govuk-text-input
        inputId="full-name"
        name="fullName"
        [(ngModel)]="value"
        required
      />
    </ngx-govuk-form-group>
  `,
})
class TemplateFieldHostComponent implements FieldHost {
  value = '';
  readonly hint = signal('As on your passport');
  readonly errorMessage = signal<string | undefined>(undefined);
}

/** The control a field host binds, found the same way for both binding kinds. */
function boundControl(fixture: ComponentFixture<FieldHost>): AbstractControl {
  const host = fixture.debugElement.query(
    By.directive(GovUKTextInputComponent),
  );
  return host.injector.get(GovUKTextInputComponent).ngControl
    .control as AbstractControl;
}

function nativeInput(fixture: ComponentFixture<unknown>): HTMLInputElement {
  return fixture.nativeElement.querySelector('input.govuk-input');
}

describe.each<[string, Type<FieldHost>]>([
  ['reactive', ReactiveFieldHostComponent],
  ['template-driven', TemplateFieldHostComponent],
])('GovUKTextInputComponent in a form group (%s)', (_kind, hostType) => {
  async function render(): Promise<ComponentFixture<FieldHost>> {
    const fixture = TestBed.createComponent(hostType);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  it('marks an errored field invalid and describes it by its hint and error', async () => {
    const fixture = await render();
    boundControl(fixture).markAsTouched();
    fixture.componentInstance.errorMessage.set('Enter your full name');
    fixture.detectChanges();

    const input = nativeInput(fixture);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(
      'full-name-hint full-name-error',
    );
    expect(
      fixture.nativeElement.querySelector('#full-name-error').textContent,
    ).toContain('Enter your full name');
  });

  it('gives a valid field neither error attribute', async () => {
    const fixture = await render();
    const control = boundControl(fixture);
    control.setValue('Sam Smith');
    control.markAsTouched();
    fixture.detectChanges();

    const input = nativeInput(fixture);
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(input.getAttribute('aria-describedby')).toBe('full-name-hint');
    expect(input.classList).not.toContain('govuk-input--error');
  });

  it('shows the error class when the group shows an error message', async () => {
    const fixture = await render();
    fixture.componentInstance.errorMessage.set('Enter your full name');
    fixture.detectChanges();

    expect(nativeInput(fixture).classList).toContain('govuk-input--error');
  });

  it('has no axe violations when it shows an error', async () => {
    const fixture = await render();
    boundControl(fixture).markAsTouched();
    fixture.componentInstance.errorMessage.set('Enter your full name');
    fixture.detectChanges();

    await expectNoAxeViolations(fixture.nativeElement);
  });

  describe('without Zone.js', () => {
    it('shows the error class when the control is marked touched and is invalid', async () => {
      const fixture = await createZonelessFixture(hostType);
      const input = nativeInput(fixture);
      expect(input.classList).not.toContain('govuk-input--error');

      boundControl(fixture).markAsTouched();
      await fixture.whenStable();

      expect(input.classList).toContain('govuk-input--error');
      expect(input.getAttribute('aria-invalid')).toBe('true');
    });

    it('clears the error class when the control becomes valid', async () => {
      const fixture = await createZonelessFixture(hostType);
      const control = boundControl(fixture);
      control.markAsTouched();
      await fixture.whenStable();

      control.setValue('Sam Smith');
      await fixture.whenStable();

      const input = nativeInput(fixture);
      expect(input.classList).not.toContain('govuk-input--error');
      expect(input.hasAttribute('aria-invalid')).toBe(false);
    });

    it('adds the error to the description when the group shows one', async () => {
      const fixture = await createZonelessFixture(hostType);
      fixture.componentInstance.errorMessage.set('Enter your full name');
      await fixture.whenStable();

      expect(nativeInput(fixture).getAttribute('aria-describedby')).toBe(
        'full-name-hint full-name-error',
      );
    });
  });
});

@Component({
  imports: [
    GovUKFormGroupComponent,
    GovUKTextInputComponent,
    ReactiveFormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (control of controls; track $index) {
      <ngx-govuk-form-group hint="Hint" errorMessage="Error" class="field">
        <ngx-govuk-text-input [formControl]="control" />
      </ngx-govuk-form-group>
    }
  `,
})
class TwoFieldsHostComponent {
  readonly controls = [new FormControl(''), new FormControl('')];
}

describe('GovUKTextInputComponent ids on a page with two fields', () => {
  it('repeats no id, and each field refers to its own hint and error', () => {
    const fixture = TestBed.createComponent(TwoFieldsHostComponent);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;

    const ids = Array.from(root.querySelectorAll('[id]'), (el) => el.id);
    expect(ids.length).toBe(4);
    expect(new Set(ids).size).toBe(ids.length);

    root.querySelectorAll('.field').forEach((group) => {
      const describedBy = group
        .querySelector('input')
        ?.getAttribute('aria-describedby')
        ?.split(' ');
      expect(describedBy).toHaveLength(2);
      describedBy?.forEach((id) =>
        expect(group.querySelector(`#${id}`)).not.toBeNull(),
      );
    });
  });
});

describe('GovUKTextInputComponent outside a form group', () => {
  it('has no description and is not marked invalid', async () => {
    @Component({
      imports: [GovUKTextInputComponent, FormsModule],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `<ngx-govuk-text-input name="a" [(ngModel)]="value" />`,
    })
    class BareHostComponent {
      value = 'a';
    }
    const fixture = TestBed.createComponent(BareHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const input = nativeInput(fixture);
    expect(input.hasAttribute('aria-describedby')).toBe(false);
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  });
});

describe('GovUKTextInputComponent widths', () => {
  @Component({
    imports: [GovUKTextInputComponent, ReactiveFormsModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `<label for="email">Email</label
      ><ngx-govuk-text-input
        [formControl]="control"
        [width]="width()"
        [fixedWidth]="fixedWidth()"
      />`,
  })
  class WidthHostComponent {
    readonly control = new FormControl('');
    readonly width =
      signal<ReturnType<GovUKTextInputComponent['width']>>(undefined);
    readonly fixedWidth =
      signal<ReturnType<GovUKTextInputComponent['fixedWidth']>>(undefined);
  }

  function render() {
    const fixture = TestBed.createComponent(WidthHostComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('adds no width class by default', () => {
    const classes = Array.from(nativeInput(render()).classList);
    expect(classes.filter((name) => name.includes('width'))).toEqual([]);
  });

  it.each([2, 3, 4, 5, 10, 20] as const)(
    'gives fixedWidth %i its govuk-input--width class',
    (fixedWidth) => {
      const fixture = render();
      fixture.componentInstance.fixedWidth.set(fixedWidth);
      fixture.detectChanges();
      expect(nativeInput(fixture).classList).toContain(
        `govuk-input--width-${fixedWidth}`,
      );
    },
  );

  it.each([
    'full',
    'three-quarters',
    'two-thirds',
    'one-half',
    'one-third',
    'one-quarter',
  ] as const)('gives width %s its govuk-!-width class', (width) => {
    const fixture = render();
    fixture.componentInstance.width.set(width);
    fixture.detectChanges();
    expect(nativeInput(fixture).classList).toContain(`govuk-!-width-${width}`);
  });
});

describe('GovUKTextInputComponent spellcheck', () => {
  @Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    template: `<label for="email">Email</label
      ><ngx-govuk-text-input
        [formControl]="control"
        inputId="email"
        [spellcheck]="spellcheck()"
      />`,
    imports: [GovUKTextInputComponent, ReactiveFormsModule],
  })
  class SpellcheckHostComponent {
    control = new FormControl('');
    spellcheck = signal<boolean | undefined>(undefined);
  }

  function render(spellcheck: boolean | undefined) {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(SpellcheckHostComponent);
    fixture.componentInstance.spellcheck.set(spellcheck);
    fixture.detectChanges();
    const input: HTMLInputElement =
      fixture.nativeElement.querySelector('input');
    return { fixture, input };
  }

  it('sets spellcheck="true" when true', () => {
    expect(render(true).input.getAttribute('spellcheck')).toBe('true');
  });

  it('sets spellcheck="false" when false', () => {
    expect(render(false).input.getAttribute('spellcheck')).toBe('false');
  });

  it('leaves the attribute off when not set', () => {
    expect(render(undefined).input.hasAttribute('spellcheck')).toBe(false);
  });

  it('has no axe violations with spellcheck off', async () => {
    await expectNoAxeViolations(render(false).fixture.nativeElement);
  });
});
