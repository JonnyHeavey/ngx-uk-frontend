import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  AbstractControl,
  FormControl,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { By } from '@angular/platform-browser';
import { GovUKFieldsetComponent } from 'ngx-govuk-frontend/fieldset';
import { expectNoAxeViolations } from '../../../src/testing/axe';
import { expectNoInput } from '../../../src/testing/inputs';
import { createZonelessFixture } from '../../../src/testing/zoneless';
import { GovUKRadioGroupComponent } from './radio-group.component';

import {
  ChangeDetectionStrategy,
  Component,
  signal,
  Type,
  viewChild,
  WritableSignal,
} from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { GovUKRadioOptionDirective } from './radio-option.directive';

interface GovUKRadioOption {
  value: string;
  label: string;
  hint?: string;
  isDivided?: boolean;
}

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <form [formGroup]="form">
      <ngx-govuk-radio-group
        formControlName="testRadio"
        [inline]="inline"
        [small]="small"
      >
        @for (option of options; track option.value) {
          <ngx-govuk-radio-option
            [value]="option.value"
            [label]="option.label"
            [hint]="option.hint"
            [isDivided]="option.isDivided"
          />
        }
      </ngx-govuk-radio-group>
    </form>
  `,
  imports: [
    GovUKRadioGroupComponent,
    GovUKRadioOptionDirective,
    ReactiveFormsModule,
  ],
})
class TestHostComponent {
  options: GovUKRadioOption[] = [
    { value: 'option1', label: 'Option 1' },
    { value: 'option2', label: 'Option 2' },
  ];
  inline = false;
  small = false;
  form: FormGroup;
  component = viewChild.required(GovUKRadioGroupComponent);

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      testRadio: [null, Validators.required],
    });
  }
}

describe('GovUKRadioGroupComponent', () => {
  let component: GovUKRadioGroupComponent;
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

  it('should render radio options with correct labels', () => {
    TestBed.runInInjectionContext(() => {
      const labels = fixture.nativeElement.querySelectorAll(
        '.govuk-radios__label',
      );
      expect(labels.length).toBe(2);
      expect(labels[0].textContent.trim()).toBe('Option 1');
      expect(labels[1].textContent.trim()).toBe('Option 2');
    });
  });

  it('should update form control value', () => {
    const hostComponent = fixture.componentInstance;
    const control = hostComponent.form.get('testRadio');

    control?.setValue('option1');
    fixture.detectChanges();
    expect(control?.value).toBe('option1');

    control?.setValue('option2');
    fixture.detectChanges();
    expect(control?.value).toBe('option2');
  });

  it('should handle form validation', () => {
    const hostComponent = fixture.componentInstance;
    const control = hostComponent.form.get('testRadio');

    control?.setValue(null);
    expect(control?.valid).toBeFalsy();

    control?.setValue('option1');
    expect(control?.valid).toBeTruthy();
  });

  it('should apply inline class when inline input is set', () => {
    TestBed.runInInjectionContext(() => {
      fixture.componentInstance.inline = true;
      fixture.detectChanges();
      const radioGroup = fixture.nativeElement.querySelector('.govuk-radios');
      expect(
        radioGroup.classList.contains('govuk-radios--inline'),
      ).toBeTruthy();
    });
  });

  it('should not apply inline class when inline input is false', () => {
    TestBed.runInInjectionContext(() => {
      fixture.componentInstance.inline = false;
      fixture.detectChanges();
      const radioGroup = fixture.nativeElement.querySelector('.govuk-radios');
      expect(radioGroup.classList.contains('govuk-radios--inline')).toBeFalsy();
    });
  });

  it('should apply small class when small input is set', () => {
    TestBed.runInInjectionContext(() => {
      fixture.componentInstance.small = true;
      fixture.detectChanges();
      const radioGroup = fixture.nativeElement.querySelector('.govuk-radios');
      expect(radioGroup.classList.contains('govuk-radios--small')).toBeTruthy();
    });
  });

  it('should not apply small class when small input is false', () => {
    TestBed.runInInjectionContext(() => {
      fixture.componentInstance.small = false;
      fixture.detectChanges();
      const radioGroup = fixture.nativeElement.querySelector('.govuk-radios');
      expect(radioGroup.classList.contains('govuk-radios--small')).toBeFalsy();
    });
  });

  it('should render hint text when present on an option', () => {
    TestBed.runInInjectionContext(() => {
      const hostComponent = fixture.componentInstance;
      hostComponent.options = [
        { value: 'option1', label: 'Option 1', hint: 'This is a hint' },
        { value: 'option2', label: 'Option 2' },
      ];
      fixture.detectChanges();

      const hint = fixture.nativeElement.querySelector('.govuk-radios__hint');
      expect(hint).toBeTruthy();
      expect(hint.textContent.trim()).toBe('This is a hint');
    });
  });
  it('should render divider when isDivider is true on an option', () => {
    TestBed.runInInjectionContext(() => {
      const hostComponent = fixture.componentInstance;
      hostComponent.options = [
        { value: 'option1', label: 'Option 1' },
        { value: 'option2', label: 'Option 2', isDivided: true },
      ];
      fixture.detectChanges();

      const divider = fixture.nativeElement.querySelector(
        '.govuk-radios__divider',
      );
      expect(divider).toBeTruthy();
    });
  });

  it('should not render divider when no option has isDivider set', () => {
    TestBed.runInInjectionContext(() => {
      const hostComponent = fixture.componentInstance;
      hostComponent.options = [
        { value: 'option1', label: 'Option 1' },
        { value: 'option2', label: 'Option 2' },
      ];
      fixture.detectChanges();

      const divider = fixture.nativeElement.querySelector(
        '.govuk-radios__divider',
      );
      expect(divider).toBeFalsy();
    });
  });

  it('should not render divider when isDivided is set on first option', () => {
    TestBed.runInInjectionContext(() => {
      const hostComponent = fixture.componentInstance;
      hostComponent.options = [
        { value: 'option1', label: 'Option 1', isDivided: true },
        { value: 'option2', label: 'Option 2' },
      ];
      fixture.detectChanges();

      const divider = fixture.nativeElement.querySelector(
        '.govuk-radios__divider',
      );
      expect(divider).toBeFalsy();
    });
  });
});

/** A yes-or-no question in a fieldset whose error message the spec sets. */
interface QuestionHost {
  readonly errorMessage: WritableSignal<string | undefined>;
}

@Component({
  imports: [
    GovUKFieldsetComponent,
    GovUKRadioGroupComponent,
    GovUKRadioOptionDirective,
    ReactiveFormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ngx-govuk-fieldset
      legend="Do you keep bees?"
      hint="Include hives kept by family members"
      [errorMessage]="errorMessage()"
    >
      <ngx-govuk-radio-group inputId="keeps-bees" [formControl]="control">
        <ngx-govuk-radio-option
          value="yes"
          label="Yes"
          hint="Including swarms"
        />
        <ngx-govuk-radio-option value="no" label="No" />
      </ngx-govuk-radio-group>
    </ngx-govuk-fieldset>
  `,
})
class ReactiveQuestionHostComponent implements QuestionHost {
  readonly errorMessage = signal<string | undefined>(undefined);
  readonly control = new FormControl<string | null>(null, Validators.required);
}

@Component({
  imports: [
    GovUKFieldsetComponent,
    GovUKRadioGroupComponent,
    GovUKRadioOptionDirective,
    FormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ngx-govuk-fieldset
      legend="Do you keep bees?"
      hint="Include hives kept by family members"
      [errorMessage]="errorMessage()"
    >
      <ngx-govuk-radio-group
        inputId="keeps-bees"
        name="keepsBees"
        [(ngModel)]="value"
        required
      >
        <ngx-govuk-radio-option
          value="yes"
          label="Yes"
          hint="Including swarms"
        />
        <ngx-govuk-radio-option value="no" label="No" />
      </ngx-govuk-radio-group>
    </ngx-govuk-fieldset>
  `,
})
class TemplateQuestionHostComponent implements QuestionHost {
  readonly errorMessage = signal<string | undefined>(undefined);
  value: string | null = null;
}

/** The control a question host binds, found the same way for both binding kinds. */
function boundControl(fixture: ComponentFixture<unknown>): AbstractControl {
  return fixture.debugElement
    .query(By.directive(GovUKRadioGroupComponent))
    .injector.get(GovUKRadioGroupComponent).ngControl
    .control as AbstractControl;
}

function radioInputs(fixture: ComponentFixture<unknown>): HTMLInputElement[] {
  return Array.from(
    (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLInputElement>(
      'input.govuk-radios__input',
    ),
  );
}

function radioLabels(fixture: ComponentFixture<unknown>): HTMLLabelElement[] {
  return Array.from(
    (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLLabelElement>(
      'label.govuk-radios__label',
    ),
  );
}

describe.each<[string, Type<QuestionHost>]>([
  ['reactive', ReactiveQuestionHostComponent],
  ['template-driven', TemplateQuestionHostComponent],
])('GovUKRadioGroupComponent in a fieldset (%s)', (_kind, hostType) => {
  async function render(): Promise<ComponentFixture<QuestionHost>> {
    const fixture = TestBed.createComponent(hostType);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  it('selects the option once when its label is clicked', async () => {
    const fixture = await render();
    const control = boundControl(fixture);
    const changes: unknown[] = [];
    control.valueChanges.subscribe((value) => changes.push(value));

    radioLabels(fixture)[1].click();
    fixture.detectChanges();

    expect(changes).toEqual(['no']);
    expect(control.value).toBe('no');
    expect(radioInputs(fixture)[1].checked).toBe(true);
    expect(radioInputs(fixture)[0].checked).toBe(false);
  });

  it('selects the option once when its input is clicked', async () => {
    const fixture = await render();
    const control = boundControl(fixture);
    const changes: unknown[] = [];
    control.valueChanges.subscribe((value) => changes.push(value));

    radioInputs(fixture)[0].click();
    fixture.detectChanges();

    expect(changes).toEqual(['yes']);
    expect(radioInputs(fixture)[0].checked).toBe(true);
  });

  it('marks the control touched when the user leaves a radio', async () => {
    const fixture = await render();
    radioInputs(fixture)[0].dispatchEvent(new Event('blur'));

    expect(boundControl(fixture).touched).toBe(true);
  });

  it('checks the radio whose value the control holds', async () => {
    const fixture = await render();
    boundControl(fixture).setValue('no');
    fixture.detectChanges();

    expect(radioInputs(fixture).map((input) => input.checked)).toEqual([
      false,
      true,
    ]);
  });

  it('disables every radio when the control is disabled', async () => {
    const fixture = await render();
    boundControl(fixture).disable();
    fixture.detectChanges();

    expect(radioInputs(fixture).every((input) => input.disabled)).toBe(true);
  });

  it('gives each input an id from inputId and each label a matching for', async () => {
    const fixture = await render();

    expect(radioInputs(fixture).map((input) => input.id)).toEqual([
      'keeps-bees',
      'keeps-bees-2',
    ]);
    expect(radioLabels(fixture).map((label) => label.htmlFor)).toEqual([
      'keeps-bees',
      'keeps-bees-2',
    ]);
  });

  it('names every radio in the group alike', async () => {
    const fixture = await render();
    const names = radioInputs(fixture).map((input) => input.name);

    expect(names[0]).toBeTruthy();
    expect(new Set(names).size).toBe(1);
  });

  it('describes an option by its own hint', async () => {
    const fixture = await render();
    const [yes, no] = radioInputs(fixture);

    expect(yes.getAttribute('aria-describedby')).toBe('keeps-bees-item-hint');
    expect(
      fixture.nativeElement.querySelector('#keeps-bees-item-hint').textContent,
    ).toContain('Including swarms');
    expect(no.hasAttribute('aria-describedby')).toBe(false);
  });

  it('has no axe violations when the fieldset shows an error', async () => {
    const fixture = await render();
    fixture.componentInstance.errorMessage.set('Select yes if you keep bees');
    fixture.detectChanges();

    await expectNoAxeViolations(fixture.nativeElement);
  });

  describe('without Zone.js', () => {
    it('selects the option when its label is clicked', async () => {
      const fixture = await createZonelessFixture(hostType);
      radioLabels(fixture)[0].click();
      await fixture.whenStable();

      expect(boundControl(fixture).value).toBe('yes');
      expect(radioInputs(fixture)[0].checked).toBe(true);
    });

    it('checks the radio when the control changes from outside', async () => {
      const fixture = await createZonelessFixture(hostType);
      boundControl(fixture).setValue('no');
      await fixture.whenStable();

      expect(radioInputs(fixture)[1].checked).toBe(true);
    });
  });
});

@Component({
  imports: [
    GovUKRadioGroupComponent,
    GovUKRadioOptionDirective,
    ReactiveFormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (control of controls; track $index) {
      <ngx-govuk-radio-group [formControl]="control">
        <ngx-govuk-radio-option value="yes" label="Yes" hint="Hint" />
        <ngx-govuk-radio-option value="no" label="No" />
      </ngx-govuk-radio-group>
    }
  `,
})
class TwoGroupsHostComponent {
  readonly controls = [
    new FormControl<string | null>(null),
    new FormControl<string | null>(null),
  ];
}

describe('GovUKRadioGroupComponent on a page with two groups', () => {
  function render() {
    const fixture = TestBed.createComponent(TwoGroupsHostComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('repeats no id, and each label is for an input', () => {
    const fixture = render();
    const root: HTMLElement = fixture.nativeElement;

    const ids = Array.from(root.querySelectorAll('[id]'), (el) => el.id);
    expect(ids.length).toBe(6);
    expect(new Set(ids).size).toBe(ids.length);
    radioLabels(fixture).forEach((label) =>
      expect(root.querySelector(`input#${label.htmlFor}`)).not.toBeNull(),
    );
  });

  it('gives the groups different names', () => {
    const fixture = render();
    const [first, , second] = radioInputs(fixture);

    expect(first.name).toBeTruthy();
    expect(first.name).not.toBe(second.name);
  });

  it('leaves the other group alone when an option is chosen', () => {
    const fixture = render();
    radioInputs(fixture)[0].click();
    fixture.detectChanges();

    const { controls } = fixture.componentInstance;
    expect(controls[0].value).toBe('yes');
    expect(controls[1].value).toBeNull();
    expect(radioInputs(fixture).map((input) => input.checked)).toEqual([
      true,
      false,
      false,
      false,
    ]);
  });
});

describe('GovUKRadioGroupComponent inputs', () => {
  it('declares no autocomplete input, which radios do not use', () => {
    expectNoInput(
      GovUKRadioGroupComponent,
      'ngx-govuk-radio-group',
      'autocomplete',
    );
  });

  it('adds extraClasses to the radios container', () => {
    @Component({
      imports: [
        GovUKRadioGroupComponent,
        GovUKRadioOptionDirective,
        ReactiveFormsModule,
      ],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `<ngx-govuk-radio-group
        extraClasses="govuk-radios--conditional custom-class"
        [formControl]="control"
      >
        <ngx-govuk-radio-option value="a" label="A" />
      </ngx-govuk-radio-group>`,
    })
    class ExtraClassesHostComponent {
      readonly control = new FormControl<string | null>(null);
    }
    const fixture = TestBed.createComponent(ExtraClassesHostComponent);
    fixture.detectChanges();

    const radios: HTMLElement =
      fixture.nativeElement.querySelector('.govuk-radios');
    expect(radios.classList).toContain('govuk-radios--conditional');
    expect(radios.classList).toContain('custom-class');
  });
});
