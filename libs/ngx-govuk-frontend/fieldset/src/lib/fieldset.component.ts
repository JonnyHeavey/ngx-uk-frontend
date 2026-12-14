import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import {
  FIELD_CONTEXT,
  FieldContext,
  injectUniqueId,
} from '@ngx-uk-frontend/core/form-utils';

/**
 * Component for rendering a GOV.UK Design System fieldset.
 *
 * Fieldsets group related form controls together, making forms easier to understand for users.
 * They provide a container for multiple form inputs with an optional legend, hint text, and error message.
 *
 * It renders the hint and the error message with the ids `{id}-hint` and
 * `{id}-error`, where `{id}` is generated, names them in the fieldset's
 * `aria-describedby`, and provides them as the field context for the controls
 * projected into it.
 *
 * The host element is the `govuk-form-group` that wraps the `<fieldset>`, as
 * the form group component's host is, so form groups and fieldsets nested in
 * one keep the stylesheet's spacing. `govuk-!-display-block` makes the custom
 * element a block, so its bottom margin applies.
 *
 * @see https://design-system.service.gov.uk/components/fieldset/
 */
@Component({
  selector: 'ngx-govuk-fieldset',
  templateUrl: './fieldset.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: FIELD_CONTEXT, useExisting: GovUKFieldsetComponent }],
  host: {
    class: 'govuk-form-group govuk-!-display-block',
    '[class.govuk-form-group--error]': 'hasError()',
    // `role` belongs on the inner <fieldset>; keep a static attribute off the host.
    '[attr.role]': 'null',
  },
})
export class GovUKFieldsetComponent implements FieldContext {
  /**
   * The legend text for the fieldset.
   * This is a required input that provides a heading for the grouped form controls.
   */
  readonly legend = input.required<string>();

  /**
   * Optional error message to display when there's a validation error.
   * When provided, the fieldset will be styled to indicate an error state.
   */
  readonly errorMessage = input<string>();

  /**
   * Optional hint text to provide additional guidance for filling in the form controls within the fieldset.
   */
  readonly hint = input<string>();

  /**
   * When true, renders the legend as an h1 element.
   * Useful for creating accessible forms where the fieldset legend doubles as the page heading.
   */
  readonly isPageTitle = input(false, { transform: booleanAttribute });

  /**
   * ARIA role for the `<fieldset>` element. Set `role="group"` when the
   * fieldset wraps a date input, as the GOV.UK date input does.
   */
  readonly role = input<string>();

  /** Base of the hint and error ids. */
  readonly fieldId = injectUniqueId('ngx-uk-fieldset');

  /** Id of the hint, `{fieldId}-hint`; null while there is no hint. */
  readonly hintId = computed(() =>
    this.hint() ? `${this.fieldId()}-hint` : null,
  );
  /** Id of the error message, `{fieldId}-error`; null while there is no error message. */
  readonly errorId = computed(() =>
    this.errorMessage() ? `${this.fieldId()}-error` : null,
  );
  /** Whether the fieldset shows an error message. */
  readonly hasError = computed(() => !!this.errorMessage());

  /** Value for the fieldset's `aria-describedby`: the hint, then the error. */
  readonly describedBy = computed(
    () =>
      [this.hintId(), this.errorId()].filter((id) => !!id).join(' ') || null,
  );
}
