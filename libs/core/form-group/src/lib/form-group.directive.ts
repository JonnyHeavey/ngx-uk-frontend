import { booleanAttribute, computed, Directive, input } from '@angular/core';
import { FieldContext, injectUniqueId } from '@ngx-uk-frontend/core/form-utils';

/**
 * Base directive that provides common form group functionality
 * for both GovUK and GovScot design systems.
 *
 * It works out the field context (hint id, error id, whether an error shows)
 * for the label, hint and error message it renders. A design-system component
 * that renders those ids provides itself as `FIELD_CONTEXT`, so the controls
 * projected into it are described by them.
 */
@Directive()
export class FormGroupDirective implements FieldContext {
  /** Text of the label. */
  readonly label = input<string>();
  /** Id of the control the label is for; also the base of the hint and error ids. */
  readonly labelFor = input<string>();

  /** Error message to show; the group is in its error state while one is set. */
  readonly errorMessage = input<string>();
  /** Hint text shown under the label. */
  readonly hint = input<string>();
  /** Renders the label as the page heading. */
  readonly isPageTitle = input(false, { transform: booleanAttribute });

  /** Base of the hint and error ids: `labelFor` when set, otherwise a generated id. */
  readonly fieldId = injectUniqueId('ngx-uk-field', () => this.labelFor());

  /** Id of the hint, `{fieldId}-hint`; null while there is no hint. */
  readonly hintId = computed(() =>
    this.hint() ? `${this.fieldId()}-hint` : null,
  );
  /** Id of the error message, `{fieldId}-error`; null while there is no error message. */
  readonly errorId = computed(() =>
    this.errorMessage() ? `${this.fieldId()}-error` : null,
  );
  /** Whether the group shows an error message. */
  readonly hasError = computed(() => !!this.errorMessage());
}
