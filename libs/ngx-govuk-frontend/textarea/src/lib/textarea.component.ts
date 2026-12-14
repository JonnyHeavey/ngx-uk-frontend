import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import {
  CommonFormInputDirective,
  injectFieldAria,
  injectUniqueId,
} from '@ngx-uk-frontend/core/form-utils';
import { TextareaDirective } from '@ngx-uk-frontend/core/textarea';
import {
  inputCommonInputs,
  ValueAccessorDirective,
} from 'ngx-govuk-frontend/form-utils';

/**
 * This component implements the GOV.UK Design System textarea component.
 * It allows users to enter multiple lines of text.
 *
 * @see https://design-system.service.gov.uk/components/textarea/
 */
@Component({
  selector: 'ngx-govuk-textarea',
  imports: [ReactiveFormsModule],
  templateUrl: './textarea.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    ValueAccessorDirective,
    { directive: CommonFormInputDirective, inputs: inputCommonInputs },
  ],
})
export class GovUKTextareaComponent extends TextareaDirective {
  /** Shows how many characters remain under `maxlength`. Defaults to false. */
  readonly showCharacterCount = input(false, { transform: booleanAttribute });

  private readonly baseId = injectUniqueId('ngx-govuk-textarea', () =>
    this.commonFormInput.inputId(),
  );

  /** The id of the character count message, or `null` when none shows. */
  readonly characterCountId = computed(() =>
    this.showCharacterCount() && this.maxlength()
      ? `${this.baseId()}-info`
      : null,
  );

  /** `aria-describedby` and `aria-invalid`; the description ends with the character count message. */
  readonly fieldAria = injectFieldAria(this.controlState, {
    describedBy: () => this.characterCountId(),
  });

  private readonly currentLength = computed(() => {
    const value = this.controlState.value();
    return typeof value === 'string' ? value.length : 0;
  });
  private readonly remainingCharacters = computed(() => {
    const maxlength = this.maxlength();
    return maxlength === null || maxlength === undefined
      ? null
      : maxlength - this.currentLength();
  });

  /** Whether the count shows and the text is longer than `maxlength`; the count never stops the user typing. */
  protected readonly overLimit = computed(
    () => this.showCharacterCount() && (this.remainingCharacters() ?? 0) < 0,
  );

  /** The character count message, or `null` when there is no `maxlength`. */
  readonly characterCountMessage = computed(() => {
    const remaining = this.remainingCharacters();

    if (
      this.maxlength() === null ||
      this.maxlength() === undefined ||
      remaining === null
    ) {
      return null;
    }

    if (remaining < 0) {
      const overLimit = Math.abs(remaining);
      return `You have ${overLimit} ${overLimit === 1 ? 'character' : 'characters'} too many`;
    }

    return `You have ${remaining} ${remaining === 1 ? 'character' : 'characters'} remaining`;
  });
}
