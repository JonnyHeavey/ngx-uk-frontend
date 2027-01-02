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
import { GovUKSelectComponent } from './select.component';

import {
  ChangeDetectionStrategy,
  Component,
  reflectComponentType,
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
      <ngx-govuk-select
        formControlName="testSelect"
        [options]="options"
      ></ngx-govuk-select>
    </form>
  `,
  imports: [GovUKSelectComponent, ReactiveFormsModule],
})
class TestHostComponent {
  options = [
    { value: 'option1', label: 'Option 1' },
    { value: 'option2', label: 'Option 2' },
  ];
  form: FormGroup;
  component = viewChild.required(GovUKSelectComponent);

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      testSelect: [null, Validators.required],
    });
  }
}

describe('GovUKSelectComponent', () => {
  let component: GovUKSelectComponent;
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

  it('should render options with correct labels and values', () => {
    TestBed.runInInjectionContext(() => {
      const options = fixture.nativeElement.querySelectorAll(
        '.govuk-select > option',
      );
      expect(options.length).toBe(2);
      expect(options[0].textContent.trim()).toBe('Option 1');
      expect(options[0].value).toBe('option1');
      expect(options[1].textContent.trim()).toBe('Option 2');
      expect(options[1].value).toBe('option2');
    });
  });
});

/** A labelled field whose hint and error message the spec sets. */
interface FieldHost {
  readonly hint: WritableSignal<string>;
  readonly errorMessage: WritableSignal<string | undefined>;
}

/** The control a field host binds, found the same way for both binding kinds. */
function boundControl(fixture: ComponentFixture<FieldHost>): AbstractControl {
  const host = fixture.debugElement.query(By.directive(GovUKSelectComponent));
  return host.injector.get(GovUKSelectComponent).ngControl
    .control as AbstractControl;
}

@Component({
  imports: [GovUKFormGroupComponent, GovUKSelectComponent, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ngx-govuk-form-group
      label="Field"
      labelFor="field"
      [hint]="hint()"
      [errorMessage]="errorMessage()"
    >
      <ngx-govuk-select
        inputId="field"
        [formControl]="control"
        [options]="options"
      />
    </ngx-govuk-form-group>
  `,
})
class ReactiveFieldHostComponent implements FieldHost {
  readonly control = new FormControl('', Validators.required);
  readonly hint = signal('A hint');
  readonly errorMessage = signal<string | undefined>(undefined);
  readonly options = [
    { label: 'Choose', value: '' },
    { label: 'One', value: '1' },
    { label: 'Two', value: '2' },
  ];
}

@Component({
  imports: [GovUKFormGroupComponent, GovUKSelectComponent, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ngx-govuk-form-group
      label="Field"
      labelFor="field"
      [hint]="hint()"
      [errorMessage]="errorMessage()"
    >
      <ngx-govuk-select
        inputId="field"
        name="field"
        [(ngModel)]="value"
        required
        [options]="options"
      />
    </ngx-govuk-form-group>
  `,
})
class TemplateFieldHostComponent implements FieldHost {
  value = '';
  readonly hint = signal('A hint');
  readonly errorMessage = signal<string | undefined>(undefined);
  readonly options = [
    { label: 'Choose', value: '' },
    { label: 'One', value: '1' },
    { label: 'Two', value: '2' },
  ];
}

describe.each<[string, Type<FieldHost>]>([
  ['reactive', ReactiveFieldHostComponent],
  ['template-driven', TemplateFieldHostComponent],
])('GovUKSelectComponent in a form group (%s)', (_kind, hostType) => {
  async function render(): Promise<ComponentFixture<FieldHost>> {
    const fixture = TestBed.createComponent(hostType);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  function field(fixture: ComponentFixture<unknown>): HTMLSelectElement {
    return fixture.nativeElement.querySelector('select.govuk-select');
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
    control.setValue('1');
    control.markAsTouched();
    fixture.detectChanges();

    expect(field(fixture).hasAttribute('aria-invalid')).toBe(false);
    expect(field(fixture).getAttribute('aria-describedby')).toBe('field-hint');
    expect(field(fixture).classList).not.toContain('govuk-select--error');
  });

  it('shows the error class when the group shows an error message', async () => {
    const fixture = await render();
    fixture.componentInstance.errorMessage.set('Enter a value');
    fixture.detectChanges();

    expect(field(fixture).classList).toContain('govuk-select--error');
  });

  it('has no axe violations when it shows an error', async () => {
    const fixture = await render();
    boundControl(fixture).markAsTouched();
    fixture.componentInstance.errorMessage.set('Enter a value');
    fixture.detectChanges();

    await expectNoAxeViolations(fixture.nativeElement);
  });

  it('selects the option that matches the control value', async () => {
    const fixture = await render();
    boundControl(fixture).setValue('2');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(field(fixture).value).toBe('2');
  });

  it('updates the control when the user picks an option', async () => {
    const fixture = await render();
    const select = field(fixture);
    select.value = '1';
    select.dispatchEvent(new Event('change'));

    expect(boundControl(fixture).value).toBe('1');
  });

  it('disables the select when the control is disabled', async () => {
    const fixture = await render();
    boundControl(fixture).disable();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(field(fixture).disabled).toBe(true);
  });

  it('renders every option with its label and value', async () => {
    const fixture = await render();

    const options = Array.from(
      fixture.nativeElement.querySelectorAll('select.govuk-select option'),
      (option) => {
        const element = option as HTMLOptionElement;
        return [element.textContent?.trim(), element.value];
      },
    );
    expect(options).toEqual([
      ['Choose', ''],
      ['One', '1'],
      ['Two', '2'],
    ]);
  });

  describe('without Zone.js', () => {
    it('shows the error class when the control is marked touched and is invalid', async () => {
      const fixture = await createZonelessFixture(hostType);
      const element = field(fixture);
      expect(element.classList).not.toContain('govuk-select--error');

      boundControl(fixture).markAsTouched();
      await fixture.whenStable();

      expect(element.classList).toContain('govuk-select--error');
      expect(element.getAttribute('aria-invalid')).toBe('true');
    });

    it('clears the error class when the control becomes valid', async () => {
      const fixture = await createZonelessFixture(hostType);
      const control = boundControl(fixture);
      control.markAsTouched();
      await fixture.whenStable();

      control.setValue('1');
      await fixture.whenStable();

      expect(field(fixture).classList).not.toContain('govuk-select--error');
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

    it('disables the select when the control is disabled', async () => {
      const fixture = await createZonelessFixture(hostType);

      boundControl(fixture).disable();
      await fixture.whenStable();

      expect(field(fixture).disabled).toBe(true);
    });
  });
});

describe('GovUKSelectComponent outside a form group', () => {
  it('has no description and is not marked invalid', async () => {
    @Component({
      imports: [GovUKSelectComponent, ReactiveFormsModule],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `<ngx-govuk-select
        [formControl]="control"
        [options]="options"
      />`,
    })
    class BareHostComponent {
      control = new FormControl('a');
      options = [{ label: 'One', value: '1' }];
    }
    const fixture = TestBed.createComponent(BareHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const element = fixture.nativeElement.querySelector('select.govuk-select');
    expect(element.hasAttribute('aria-describedby')).toBe(false);
    expect(element.hasAttribute('aria-invalid')).toBe(false);
  });
});

describe('GovUKSelectComponent inputs', () => {
  @Component({
    imports: [GovUKSelectComponent, ReactiveFormsModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `<ngx-govuk-select
      [formControl]="control"
      [options]="options"
      autocomplete="country-name"
      extraClasses="govuk-!-width-one-half custom-class"
    />`,
  })
  class AttributesHostComponent {
    readonly control = new FormControl('1');
    readonly options = [{ label: 'One', value: '1' }];
  }

  function renderSelect(): HTMLSelectElement {
    const fixture = TestBed.createComponent(AttributesHostComponent);
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('select.govuk-select');
  }

  it('sets autocomplete on the select', () => {
    expect(renderSelect().getAttribute('autocomplete')).toBe('country-name');
  });

  it('adds extraClasses to the select', () => {
    const select = renderSelect();
    expect(select.classList).toContain('govuk-!-width-one-half');
    expect(select.classList).toContain('custom-class');
  });

  it('declares no disabled input; the bound control disables the select', () => {
    // Its host directives add autocomplete, extraClasses and inputId.
    const inputs = reflectComponentType(GovUKSelectComponent)?.inputs.map(
      (input) => input.propName,
    );
    expect(inputs).toEqual(['options']);
  });
});
