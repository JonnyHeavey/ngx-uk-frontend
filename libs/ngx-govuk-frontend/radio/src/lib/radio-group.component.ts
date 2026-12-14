import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import {
  CommonFormInputDirective,
  inputCommonInputsWithoutAutocomplete,
} from '@ngx-uk-frontend/core/form-utils';
import { RadioDirective } from '@ngx-uk-frontend/core/radio';
import { ValueAccessorDirective } from 'ngx-govuk-frontend/form-utils';
import { GovUKRadioOptionDirective } from './radio-option.directive';

/**
 * Component for rendering a GOV.UK Design System radio button group.
 *
 * Radio buttons let users select a single option from a list.
 * This component implements the GOV.UK Design System radio button component,
 * handling form integration and accessibility requirements.
 *
 * Each label is tied to its input by `for`, so clicking a label selects its
 * option through the native radio. The inputs take the ids `{id}`, `{id}-2`
 * and so on, where `{id}` is `inputId` or a generated id, and share it as
 * their `name`. Put the group in a fieldset: the fieldset's legend names the
 * question and its `aria-describedby` points at the question's hint and error.
 *
 * @see https://design-system.service.gov.uk/components/radios/
 */
@Component({
  selector: 'ngx-govuk-radio-group',
  imports: [ReactiveFormsModule],
  templateUrl: './radio-group.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    ValueAccessorDirective,
    {
      directive: CommonFormInputDirective,
      inputs: inputCommonInputsWithoutAutocomplete,
    },
  ],
})
export class GovUKRadioGroupComponent extends RadioDirective {
  /**
   * Query for all radio option directives using signal-based query.
   * This allows the component to iterate through the child radio options.
   */
  readonly options = contentChildren(GovUKRadioOptionDirective);

  /** Each option with the ids of its input and its hint, for the template. */
  protected readonly items = computed(() =>
    this.options().map((option, index) => {
      const id = this.optionId(index);
      return { option, id, hintId: `${id}-item-hint` };
    }),
  );
}
