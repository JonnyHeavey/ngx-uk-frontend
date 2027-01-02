import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { By } from '@angular/platform-browser';
import { GovUKFormGroupComponent } from 'ngx-govuk-frontend/form-group';
import { expectNoAxeViolations } from '../../../src/testing/axe';
import { expectNoInput } from '../../../src/testing/inputs';
import { createZonelessFixture } from '../../../src/testing/zoneless';
import { GovUKFileUploadComponent } from './file-upload.component';

import {
  ChangeDetectionStrategy,
  Component,
  signal,
  Type,
  viewChild,
  WritableSignal,
} from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <form [formGroup]="form">
      <ngx-govuk-file-upload
        formControlName="testInput"
        [inputId]="inputId"
        [extraClasses]="extraClasses"
      />
    </form>
  `,
  imports: [GovUKFileUploadComponent, ReactiveFormsModule],
})
class TestHostComponent {
  inputId = '';
  extraClasses = '';
  form: FormGroup;
  component = viewChild.required(GovUKFileUploadComponent);

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      testInput: [null, Validators.required],
    });
  }
}

describe('GovUKFileUploadComponent', () => {
  let component: GovUKFileUploadComponent;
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
    const testValue = new File(['cv'], 'cv.pdf');
    const hostComponent = fixture.componentInstance;

    hostComponent.form.get('testInput')?.setValue(testValue);
    fixture.detectChanges();

    expect(hostComponent.form.get('testInput')?.value).toBe(testValue);
  });

  it('should handle form validation', () => {
    const hostComponent = fixture.componentInstance;
    const control = hostComponent.form.get('testInput');

    control?.setValue(null);
    expect(control?.valid).toBeFalsy();

    control?.setValue(new File(['cv'], 'cv.pdf'));
    expect(control?.valid).toBeTruthy();
  });

  it('should render id attribute in DOM when inputId is set', () => {
    const hostComponent = fixture.componentInstance;
    hostComponent.inputId = 'test-input-id';
    fixture.detectChanges();

    const inputElement =
      fixture.nativeElement.querySelector('.govuk-file-upload');
    expect(inputElement.getAttribute('id')).toBe('test-input-id');
  });

  it('should render extraClasses in DOM when set', () => {
    const hostComponent = fixture.componentInstance;
    hostComponent.extraClasses = 'custom-class another-class';
    fixture.detectChanges();

    const inputElement =
      fixture.nativeElement.querySelector('.govuk-file-upload');
    expect(inputElement.classList.contains('custom-class')).toBeTruthy();
    expect(inputElement.classList.contains('another-class')).toBeTruthy();
  });
});

/** A file upload in a labelled form group whose error message the spec sets. */
interface FileFieldHost {
  readonly errorMessage: WritableSignal<string | undefined>;
}

@Component({
  imports: [
    GovUKFormGroupComponent,
    GovUKFileUploadComponent,
    ReactiveFormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ngx-govuk-form-group
      label="Upload a photo"
      labelFor="photo"
      hint="JPG or PNG, smaller than 2MB"
      [errorMessage]="errorMessage()"
    >
      <ngx-govuk-file-upload inputId="photo" [formControl]="control" />
    </ngx-govuk-form-group>
  `,
})
class ReactiveFileFieldHostComponent implements FileFieldHost {
  readonly control = new FormControl<File | null>(null, Validators.required);
  readonly errorMessage = signal<string | undefined>(undefined);
}

@Component({
  imports: [GovUKFormGroupComponent, GovUKFileUploadComponent, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ngx-govuk-form-group
      label="Upload a photo"
      labelFor="photo"
      hint="JPG or PNG, smaller than 2MB"
      [errorMessage]="errorMessage()"
    >
      <ngx-govuk-file-upload
        inputId="photo"
        name="photo"
        [(ngModel)]="photo"
        required
      />
    </ngx-govuk-form-group>
  `,
})
class TemplateFileFieldHostComponent implements FileFieldHost {
  photo: File | null = null;
  readonly errorMessage = signal<string | undefined>(undefined);
}

/** The control a host binds, found the same way for both binding kinds. */
function boundControl(fixture: ComponentFixture<unknown>): AbstractControl {
  const host = fixture.debugElement.query(
    By.directive(GovUKFileUploadComponent),
  );
  return host.injector.get(GovUKFileUploadComponent).ngControl
    .control as AbstractControl;
}

function nativeInput(fixture: ComponentFixture<unknown>): HTMLInputElement {
  return fixture.nativeElement.querySelector('input.govuk-file-upload');
}

/**
 * Does what the browser does when the user closes the file dialog: sets the
 * input's files and fires `change`. jsdom cannot set `files` itself.
 */
function chooseFiles(input: HTMLInputElement, files: File[]): void {
  Object.defineProperty(input, 'files', { value: files, configurable: true });
  input.dispatchEvent(new Event('change'));
}

/**
 * Gives the input the value a browser shows after a choice, so a spec can see
 * whether the component clears it. jsdom refuses a non-empty file input value.
 */
function fakeChosenValue(input: HTMLInputElement): void {
  let value = 'C:\\fakepath\\photo.png';
  Object.defineProperty(input, 'value', {
    configurable: true,
    get: () => value,
    set: (next: string) => (value = next),
  });
}

const photo = new File(['png'], 'photo.png', { type: 'image/png' });

describe.each<[string, Type<FileFieldHost>]>([
  ['reactive', ReactiveFileFieldHostComponent],
  ['template-driven', TemplateFileFieldHostComponent],
])('GovUKFileUploadComponent in a form group (%s)', (_kind, hostType) => {
  async function render(): Promise<ComponentFixture<FileFieldHost>> {
    const fixture = TestBed.createComponent(hostType);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  it('sets the control to the chosen file', async () => {
    const fixture = await render();

    chooseFiles(nativeInput(fixture), [photo]);

    expect(boundControl(fixture).value).toBe(photo);
    expect(boundControl(fixture).valid).toBe(true);
  });

  it('sets the control to null when the selection is empty', async () => {
    const fixture = await render();
    const input = nativeInput(fixture);
    chooseFiles(input, [photo]);

    chooseFiles(input, []);

    expect(boundControl(fixture).value).toBeNull();
  });

  it('clears the native input when the control is reset', async () => {
    const fixture = await render();
    const input = nativeInput(fixture);
    chooseFiles(input, [photo]);
    fakeChosenValue(input);

    boundControl(fixture).reset();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(input.value).toBe('');
  });

  it('disables the input while the control is disabled', async () => {
    const fixture = await render();
    const control = boundControl(fixture);

    control.disable();
    fixture.detectChanges();
    expect(nativeInput(fixture).disabled).toBe(true);

    control.enable();
    fixture.detectChanges();
    expect(nativeInput(fixture).disabled).toBe(false);
  });

  it('marks the control touched when the user leaves the input', async () => {
    const fixture = await render();
    const control = boundControl(fixture);
    expect(control.touched).toBe(false);

    nativeInput(fixture).dispatchEvent(new Event('blur'));

    expect(control.touched).toBe(true);
  });

  it('marks an errored field invalid and describes it by its hint and error', async () => {
    const fixture = await render();
    boundControl(fixture).markAsTouched();
    fixture.componentInstance.errorMessage.set('Select a photo');
    fixture.detectChanges();

    const input = nativeInput(fixture);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(
      'photo-hint photo-error',
    );
    expect(input.classList).toContain('govuk-file-upload--error');
  });

  it('gives a valid field neither error attribute', async () => {
    const fixture = await render();
    chooseFiles(nativeInput(fixture), [photo]);
    boundControl(fixture).markAsTouched();
    fixture.detectChanges();

    const input = nativeInput(fixture);
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(input.getAttribute('aria-describedby')).toBe('photo-hint');
    expect(input.classList).not.toContain('govuk-file-upload--error');
  });

  it('has no axe violations when it shows an error', async () => {
    const fixture = await render();
    boundControl(fixture).markAsTouched();
    fixture.componentInstance.errorMessage.set('Select a photo');
    fixture.detectChanges();

    await expectNoAxeViolations(fixture.nativeElement);
  });

  describe('without Zone.js', () => {
    it('sets the control to the chosen file, then null on an empty selection', async () => {
      const fixture = await createZonelessFixture(hostType);
      const input = nativeInput(fixture);

      chooseFiles(input, [photo]);
      await fixture.whenStable();
      expect(boundControl(fixture).value).toBe(photo);

      chooseFiles(input, []);
      await fixture.whenStable();
      expect(boundControl(fixture).value).toBeNull();
    });

    it('shows the error class when the control is marked touched and is invalid', async () => {
      const fixture = await createZonelessFixture(hostType);
      const input = nativeInput(fixture);
      expect(input.classList).not.toContain('govuk-file-upload--error');

      boundControl(fixture).markAsTouched();
      await fixture.whenStable();

      expect(input.classList).toContain('govuk-file-upload--error');
      expect(input.getAttribute('aria-invalid')).toBe('true');
    });

    it('disables the input when the control is disabled', async () => {
      const fixture = await createZonelessFixture(hostType);

      boundControl(fixture).disable();
      await fixture.whenStable();

      expect(nativeInput(fixture).disabled).toBe(true);
    });
  });
});

describe('GovUKFileUploadComponent outside a form group', () => {
  it('has no description and is not marked invalid', async () => {
    @Component({
      imports: [GovUKFileUploadComponent, ReactiveFormsModule],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `<ngx-govuk-file-upload [formControl]="control" />`,
    })
    class BareHostComponent {
      readonly control = new FormControl<File | null>(null);
    }
    const fixture = TestBed.createComponent(BareHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const input = nativeInput(fixture);
    expect(input.hasAttribute('aria-describedby')).toBe(false);
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  });
});

describe('GovUKFileUploadComponent inputs', () => {
  it('declares no autocomplete input, which a file input does not use', () => {
    expectNoInput(
      GovUKFileUploadComponent,
      'ngx-govuk-file-upload',
      'autocomplete',
    );
  });
});
