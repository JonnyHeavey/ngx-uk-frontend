import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor } from '@angular/forms';
import {
  CommonFormInputDirective,
  injectControlState,
  injectFieldAria,
  injectNgControl,
  inputCommonInputsWithoutAutocomplete,
} from '@ngx-uk-frontend/core/form-utils';

/**
 * This component implements the GOV.UK Design System file upload component.
 * It allows users to select and upload files.
 *
 * The bound control holds the chosen `File`, or `null` when no file is chosen.
 * The component is the control's value accessor, because the native accessors
 * cannot carry a `File`.
 *
 * @see https://design-system.service.gov.uk/components/file-upload/
 */
@Component({
  selector: 'ngx-govuk-file-upload',
  templateUrl: './file-upload.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: CommonFormInputDirective,
      inputs: inputCommonInputsWithoutAutocomplete,
    },
  ],
})
export class GovUKFileUploadComponent implements ControlValueAccessor {
  /** The Angular form control associated with this file upload input. */
  readonly ngControl = injectNgControl();

  /** Reference to the common form input directive that provides shared functionality. */
  readonly commonFormInput = inject(CommonFormInputDirective);

  /** The bound control's touched, invalid, errors and disabled state as signals. */
  readonly controlState = injectControlState(this.ngControl);

  /** `aria-describedby` and `aria-invalid` for the native input. */
  readonly fieldAria = injectFieldAria(this.controlState);

  /** Whether the forms API has disabled the control. */
  protected readonly disabled = signal(false);

  private readonly input = viewChild<ElementRef<HTMLInputElement>>('fileInput');

  private onChange: (value: File | null) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor() {
    // Registering by assignment, not through NG_VALUE_ACCESSOR: the component
    // injects the NgControl, so the NgControl cannot inject the component.
    this.ngControl.valueAccessor = this;
  }

  /**
   * Clears the native input when the control's value is empty, for example
   * after `reset()`. A browser lets no script choose a file, so a `File`
   * written from code leaves the input as it is.
   */
  writeValue(value: unknown): void {
    const input = this.input()?.nativeElement;
    if (input && (value === null || value === undefined || value === '')) {
      input.value = '';
    }
  }

  /** Registers the callback the forms API gets the chosen file through. */
  registerOnChange(fn: (value: File | null) => void): void {
    this.onChange = fn;
  }

  /** Registers the callback that marks the control touched. */
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  /** Disables or enables the native input with the bound control. */
  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  /** Reports the first chosen file, or `null` for an empty selection. */
  protected onFilesChange(input: HTMLInputElement): void {
    this.onChange(input.files?.[0] ?? null);
  }

  protected onBlur(): void {
    this.onTouched();
  }
}
