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
import { GovUKTextareaComponent } from './textarea.component';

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
      <ngx-govuk-textarea
        formControlName="testTextarea"
        [inputId]="inputId"
        [autocomplete]="autocomplete"
        [extraClasses]="extraClasses"
        [rows]="rows"
        [maxlength]="maxlength"
        [showCharacterCount]="showCharacterCount"
      ></ngx-govuk-textarea>
    </form>
  `,
  imports: [GovUKTextareaComponent, ReactiveFormsModule],
})
class TestHostComponent {
  inputId = '';
  autocomplete = 'off';
  extraClasses = '';
  rows = 2;
  maxlength: number | null = null;
  showCharacterCount = false;
  form: FormGroup;
  component = viewChild.required(GovUKTextareaComponent);

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      testTextarea: ['', Validators.required],
    });
  }
}

describe('GovUKTextareaComponent', () => {
  let component: GovUKTextareaComponent;
  let fixture: ComponentFixture<TestHostComponent>;
  let hostComponent: TestHostComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({}).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    hostComponent = fixture.componentInstance;
    component = fixture.componentInstance.component();

    hostComponent.inputId = 'test-textarea';

    fixture.detectChanges();
  });

  it('should create', () => {
    TestBed.runInInjectionContext(() => {
      expect(component).toBeTruthy();
    });
  });

  it('should update form control value', () => {
    const testValue = 'test textarea content';
    const control = hostComponent.form.get('testTextarea');

    control?.setValue(testValue);
    fixture.detectChanges();

    expect(control?.value).toBe(testValue);
  });

  it('should handle form validation', () => {
    const control = hostComponent.form.get('testTextarea');

    control?.setValue('');
    expect(control?.valid).toBeFalsy();

    control?.setValue('testing');
    expect(control?.valid).toBeTruthy();
  });

  it('should render id attribute in DOM when inputId is set', () => {
    hostComponent.inputId = 'test-textarea-id';
    fixture.detectChanges();

    const textareaElement =
      fixture.nativeElement.querySelector('.govuk-textarea');
    expect(textareaElement.getAttribute('id')).toBe('test-textarea-id');
  });

  it('should render autocomplete attribute in DOM when autocomplete is set', () => {
    hostComponent.autocomplete = 'on';
    fixture.detectChanges();

    const textareaElement =
      fixture.nativeElement.querySelector('.govuk-textarea');
    expect(textareaElement.getAttribute('autocomplete')).toBe('on');
  });

  it('should render extraClasses in DOM when set', () => {
    hostComponent.extraClasses = 'custom-class another-class';
    fixture.detectChanges();

    const textareaElement =
      fixture.nativeElement.querySelector('.govuk-textarea');
    expect(textareaElement.classList.contains('custom-class')).toBeTruthy();
    expect(textareaElement.classList.contains('another-class')).toBeTruthy();
  });

  it('should render rows attribute in DOM when rows is set', () => {
    hostComponent.rows = 5;
    fixture.detectChanges();

    const textareaElement =
      fixture.nativeElement.querySelector('.govuk-textarea');
    expect(textareaElement.getAttribute('rows')).toBe('5');
  });

  it('should render maxlength attribute in DOM when maxlength is set', () => {
    hostComponent.maxlength = 100;
    fixture.detectChanges();

    const textareaElement =
      fixture.nativeElement.querySelector('.govuk-textarea');
    expect(textareaElement.getAttribute('maxlength')).toBe('100');
  });

  it('should add error class when form control has validation error', () => {
    const control = hostComponent.form.get('testTextarea');
    control?.setValue('');
    control?.markAsTouched();
    fixture.detectChanges();

    const textareaElement =
      fixture.nativeElement.querySelector('.govuk-textarea');
    expect(
      textareaElement.classList.contains('govuk-textarea--error'),
    ).toBeTruthy();
  });

  it('should not have error class when form control has no validation errors', () => {
    const control = hostComponent.form.get('testTextarea');
    control?.setValue('valid value');
    control?.markAsTouched();
    fixture.detectChanges();

    const textareaElement =
      fixture.nativeElement.querySelector('.govuk-textarea');
    expect(
      textareaElement.classList.contains('govuk-textarea--error'),
    ).toBeFalsy();
  });

  it('should not have error class when form control has not been touched', () => {
    const control = hostComponent.form.get('testTextarea');
    control?.setValue('');
    fixture.detectChanges();

    const textareaElement =
      fixture.nativeElement.querySelector('.govuk-textarea');
    expect(
      textareaElement.classList.contains('govuk-textarea--error'),
    ).toBeFalsy();
  });

  describe('Character count functionality', () => {
    it('should not show character count by default', () => {
      const characterCountMessage = fixture.nativeElement.querySelector(
        '.govuk-character-count__message',
      );
      expect(characterCountMessage).toBeNull();
    });

    it('should show character count when showCharacterCount is true and maxlength is set', () => {
      TestBed.runInInjectionContext(() => {
        hostComponent.showCharacterCount = true;
        hostComponent.maxlength = 100;
        fixture.detectChanges();

        const characterCountMessage = fixture.nativeElement.querySelector(
          '.govuk-character-count__message',
        );
        expect(characterCountMessage).not.toBeNull();
        expect(component.characterCountMessage()).toBe(
          'You have 100 characters remaining',
        );
      });
    });

    it('should update character count when text is entered', () => {
      TestBed.runInInjectionContext(() => {
        hostComponent.showCharacterCount = true;
        hostComponent.maxlength = 100;
        const control = hostComponent.form.get('testTextarea');
        control?.setValue('This is a test');
        fixture.detectChanges();

        expect(component.characterCountMessage()).toBe(
          'You have 86 characters remaining',
        );
      });
    });

    it('should show "too many" message when text exceeds maxlength', () => {
      TestBed.runInInjectionContext(() => {
        hostComponent.showCharacterCount = true;
        hostComponent.maxlength = 10;
        const control = hostComponent.form.get('testTextarea');
        control?.setValue('This is a test that is too long');
        fixture.detectChanges();

        expect(component.characterCountMessage()).toBe(
          'You have 21 characters too many',
        );
      });
    });

    it('should add govuk-character-count class when showCharacterCount is true', () => {
      hostComponent.showCharacterCount = true;
      fixture.detectChanges();

      const containerElement = fixture.nativeElement.querySelector('div');
      expect(
        containerElement.classList.contains('govuk-character-count'),
      ).toBeTruthy();
    });

    it('should add govuk-js-character-count class to textarea when showCharacterCount is true', () => {
      hostComponent.showCharacterCount = true;
      fixture.detectChanges();

      const textareaElement =
        fixture.nativeElement.querySelector('.govuk-textarea');
      expect(
        textareaElement.classList.contains('govuk-js-character-count'),
      ).toBeTruthy();
    });

    it('should set aria-describedby attribute when showCharacterCount is true', () => {
      hostComponent.showCharacterCount = true;
      hostComponent.maxlength = 100;
      fixture.detectChanges();

      const textareaElement =
        fixture.nativeElement.querySelector('.govuk-textarea');
      expect(textareaElement.getAttribute('aria-describedby')).toBe(
        'test-textarea-info',
      );
    });

    it('should handle singular form correctly when one character remaining', () => {
      TestBed.runInInjectionContext(() => {
        hostComponent.showCharacterCount = true;
        hostComponent.maxlength = 10;
        const control = hostComponent.form.get('testTextarea');
        control?.setValue('Nine char');
        fixture.detectChanges();

        expect(component.characterCountMessage()).toBe(
          'You have 1 character remaining',
        );
      });
    });

    it('should handle singular form correctly when one character too many', () => {
      TestBed.runInInjectionContext(() => {
        hostComponent.showCharacterCount = true;
        hostComponent.maxlength = 10;
        const control = hostComponent.form.get('testTextarea');
        control?.setValue('Eleven char');
        fixture.detectChanges();

        expect(component.characterCountMessage()).toBe(
          'You have 1 character too many',
        );
      });
    });

    it('should have aria-live attribute set to polite on character count message', () => {
      hostComponent.showCharacterCount = true;
      hostComponent.maxlength = 100;
      fixture.detectChanges();

      const characterCountMessage = fixture.nativeElement.querySelector(
        '.govuk-character-count__message',
      );
      expect(characterCountMessage.getAttribute('aria-live')).toBe('polite');
    });

    it('should not render the native maxlength while the character count shows', () => {
      hostComponent.showCharacterCount = true;
      hostComponent.maxlength = 100;
      fixture.detectChanges();

      const textareaElement =
        fixture.nativeElement.querySelector('.govuk-textarea');
      expect(textareaElement.hasAttribute('maxlength')).toBe(false);
    });

    it('should style the message and the textarea as errors when over the limit', () => {
      hostComponent.showCharacterCount = true;
      hostComponent.maxlength = 10;
      hostComponent.form.get('testTextarea')?.setValue('Eleven char');
      fixture.detectChanges();

      const message = fixture.nativeElement.querySelector(
        '.govuk-character-count__message',
      );
      const textareaElement =
        fixture.nativeElement.querySelector('.govuk-textarea');
      expect(message.textContent).toContain('You have 1 character too many');
      expect(message.classList).toContain('govuk-error-message');
      expect(message.classList).not.toContain('govuk-hint');
      expect(textareaElement.classList).toContain('govuk-textarea--error');
    });

    it('should not style the textarea as an error over maxlength when no count shows', () => {
      hostComponent.showCharacterCount = false;
      hostComponent.maxlength = 10;
      hostComponent.form.get('testTextarea')?.setValue('Eleven char');
      fixture.detectChanges();

      const textareaElement =
        fixture.nativeElement.querySelector('.govuk-textarea');
      expect(textareaElement.classList).not.toContain('govuk-textarea--error');
    });

    it('should style the message as a hint while within the limit', () => {
      hostComponent.showCharacterCount = true;
      hostComponent.maxlength = 10;
      hostComponent.form.get('testTextarea')?.setValue('Nine char');
      fixture.detectChanges();

      const message = fixture.nativeElement.querySelector(
        '.govuk-character-count__message',
      );
      expect(message.classList).toContain('govuk-hint');
      expect(message.classList).not.toContain('govuk-error-message');
      expect(
        fixture.nativeElement
          .querySelector('.govuk-textarea')
          .classList.contains('govuk-textarea--error'),
      ).toBe(false);
    });

    it('should have correct ID on character count message', () => {
      hostComponent.showCharacterCount = true;
      hostComponent.maxlength = 100;
      fixture.detectChanges();

      const characterCountMessage = fixture.nativeElement.querySelector(
        '.govuk-character-count__message',
      );
      expect(characterCountMessage.getAttribute('id')).toBe(
        'test-textarea-info',
      );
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
  const host = fixture.debugElement.query(By.directive(GovUKTextareaComponent));
  return host.injector.get(GovUKTextareaComponent).ngControl
    .control as AbstractControl;
}

@Component({
  imports: [
    GovUKFormGroupComponent,
    GovUKTextareaComponent,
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
      <ngx-govuk-textarea
        inputId="field"
        [formControl]="control"
        [maxlength]="20"
        showCharacterCount
      />
    </ngx-govuk-form-group>
  `,
})
class ReactiveFieldHostComponent implements FieldHost {
  readonly control = new FormControl('', Validators.required);
  readonly hint = signal('A hint');
  readonly errorMessage = signal<string | undefined>(undefined);
}

@Component({
  imports: [GovUKFormGroupComponent, GovUKTextareaComponent, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ngx-govuk-form-group
      label="Field"
      labelFor="field"
      [hint]="hint()"
      [errorMessage]="errorMessage()"
    >
      <ngx-govuk-textarea
        inputId="field"
        name="field"
        [(ngModel)]="value"
        required
        [maxlength]="20"
        showCharacterCount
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
])('GovUKTextareaComponent in a form group (%s)', (_kind, hostType) => {
  async function render(): Promise<ComponentFixture<FieldHost>> {
    const fixture = TestBed.createComponent(hostType);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  function field(fixture: ComponentFixture<unknown>): HTMLTextAreaElement {
    return fixture.nativeElement.querySelector('textarea.govuk-textarea');
  }

  it('marks an errored field invalid and describes it by its hint and error', async () => {
    const fixture = await render();
    boundControl(fixture).markAsTouched();
    fixture.componentInstance.errorMessage.set('Enter a value');
    fixture.detectChanges();

    expect(field(fixture).getAttribute('aria-invalid')).toBe('true');
    expect(field(fixture).getAttribute('aria-describedby')).toBe(
      'field-hint field-error field-info',
    );
  });

  it('gives a valid field neither error attribute', async () => {
    const fixture = await render();
    const control = boundControl(fixture);
    control.setValue('Valid text');
    control.markAsTouched();
    fixture.detectChanges();

    expect(field(fixture).hasAttribute('aria-invalid')).toBe(false);
    expect(field(fixture).getAttribute('aria-describedby')).toBe(
      'field-hint field-info',
    );
    expect(field(fixture).classList).not.toContain('govuk-textarea--error');
  });

  it('shows the error class when the group shows an error message', async () => {
    const fixture = await render();
    fixture.componentInstance.errorMessage.set('Enter a value');
    fixture.detectChanges();

    expect(field(fixture).classList).toContain('govuk-textarea--error');
  });

  it('has no axe violations when it shows an error', async () => {
    const fixture = await render();
    boundControl(fixture).markAsTouched();
    fixture.componentInstance.errorMessage.set('Enter a value');
    fixture.detectChanges();

    await expectNoAxeViolations(fixture.nativeElement);
  });

  it('keeps the character count message beside the hint and the error', async () => {
    const fixture = await render();
    fixture.componentInstance.errorMessage.set('Enter a value');
    fixture.detectChanges();

    expect(field(fixture).getAttribute('aria-describedby')).toBe(
      'field-hint field-error field-info',
    );
    expect(fixture.nativeElement.querySelector('#field-info')).not.toBeNull();
  });

  it('counts the characters of a value set on the control', async () => {
    const fixture = await render();
    boundControl(fixture).setValue('hello');
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('#field-info').textContent,
    ).toContain('You have 15 characters remaining');
  });

  it('ends its subscription to the control when destroyed', async () => {
    const fixture = await render();
    const control = boundControl(fixture);
    expect(control.valueChanges.observed).toBe(true);

    fixture.destroy();

    expect(control.valueChanges.observed).toBe(false);
  });

  describe('without Zone.js', () => {
    it('shows the error class when the control is marked touched and is invalid', async () => {
      const fixture = await createZonelessFixture(hostType);
      const element = field(fixture);
      expect(element.classList).not.toContain('govuk-textarea--error');

      boundControl(fixture).markAsTouched();
      await fixture.whenStable();

      expect(element.classList).toContain('govuk-textarea--error');
      expect(element.getAttribute('aria-invalid')).toBe('true');
    });

    it('clears the error class when the control becomes valid', async () => {
      const fixture = await createZonelessFixture(hostType);
      const control = boundControl(fixture);
      control.markAsTouched();
      await fixture.whenStable();

      control.setValue('Valid text');
      await fixture.whenStable();

      expect(field(fixture).classList).not.toContain('govuk-textarea--error');
      expect(field(fixture).hasAttribute('aria-invalid')).toBe(false);
    });

    it('adds the error to the description when the group shows one', async () => {
      const fixture = await createZonelessFixture(hostType);
      fixture.componentInstance.errorMessage.set('Enter a value');
      await fixture.whenStable();

      expect(field(fixture).getAttribute('aria-describedby')).toBe(
        'field-hint field-error field-info',
      );
    });

    it('updates the character count when the control value changes', async () => {
      const fixture = await createZonelessFixture(hostType);

      boundControl(fixture).setValue('hello');
      await fixture.whenStable();

      expect(
        fixture.nativeElement.querySelector('#field-info').textContent,
      ).toContain('You have 15 characters remaining');
    });
  });
});

describe('GovUKTextareaComponent outside a form group', () => {
  it('has no description and is not marked invalid', async () => {
    @Component({
      imports: [GovUKTextareaComponent, ReactiveFormsModule],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `<ngx-govuk-textarea [formControl]="control" />`,
    })
    class BareHostComponent {
      control = new FormControl('a');
    }
    const fixture = TestBed.createComponent(BareHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const element = fixture.nativeElement.querySelector(
      'textarea.govuk-textarea',
    );
    expect(element.hasAttribute('aria-describedby')).toBe(false);
    expect(element.hasAttribute('aria-invalid')).toBe(false);
  });
});

describe('GovUKTextareaComponent character count without an inputId', () => {
  it('gives the message an id and describes the textarea by it', async () => {
    @Component({
      imports: [GovUKTextareaComponent, ReactiveFormsModule],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `<ngx-govuk-textarea
        [formControl]="control"
        [maxlength]="20"
        showCharacterCount
      />`,
    })
    class NoIdHostComponent {
      control = new FormControl('');
    }
    const fixture = TestBed.createComponent(NoIdHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const message = fixture.nativeElement.querySelector(
      '.govuk-character-count__message',
    );
    const field = fixture.nativeElement.querySelector(
      'textarea.govuk-textarea',
    );
    expect(message.id).toMatch(/-info$/);
    expect(field.getAttribute('aria-describedby')).toBe(message.id);
  });
});

describe('GovUKTextareaComponent character count of an initial value', () => {
  it('counts the value the control holds before the user types', async () => {
    @Component({
      imports: [GovUKTextareaComponent, ReactiveFormsModule],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `<ngx-govuk-textarea
        inputId="notes"
        [formControl]="control"
        [maxlength]="20"
        showCharacterCount
      />`,
    })
    class InitialValueHostComponent {
      control = new FormControl('hello');
    }
    const fixture = TestBed.createComponent(InitialValueHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(
      fixture.nativeElement.querySelector('#notes-info').textContent,
    ).toContain('You have 15 characters remaining');
  });
});
