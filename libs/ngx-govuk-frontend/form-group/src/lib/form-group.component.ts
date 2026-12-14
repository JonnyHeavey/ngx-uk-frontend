import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormGroupDirective } from '@ngx-uk-frontend/core/form-group';
import { FIELD_CONTEXT } from '@ngx-uk-frontend/core/form-utils';

/**
 * This component implements the GOV.UK Design System form group wrapper.
 * It provides the GOV.UK form group styling and layout for form controls.
 *
 * It renders the hint and the error message with the ids `{id}-hint` and
 * `{id}-error`, where `{id}` is `labelFor` or a generated id, and provides
 * them as the field context, so a control projected into it sets its own
 * `aria-describedby` and `aria-invalid`.
 *
 * The host element is the `govuk-form-group` itself, not a wrapper around
 * one. Form groups placed side by side, such as the fields of a fieldset, are
 * then siblings, as in the reference markup, so the stylesheet's rule that
 * takes the margin off the last nested form group matches only the last one.
 * `govuk-!-display-block` makes the custom element a block, so its bottom
 * margin applies.
 */
@Component({
  selector: 'ngx-govuk-form-group',
  templateUrl: './form-group.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: FIELD_CONTEXT, useExisting: GovUKFormGroupComponent }],
  host: {
    class: 'govuk-form-group govuk-!-display-block',
    '[class.govuk-form-group--error]': 'hasError()',
  },
})
export class GovUKFormGroupComponent extends FormGroupDirective {}
