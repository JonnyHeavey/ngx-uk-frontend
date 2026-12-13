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
 */
@Component({
  selector: 'ngx-govuk-form-group',
  templateUrl: './form-group.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: FIELD_CONTEXT, useExisting: GovUKFormGroupComponent }],
})
export class GovUKFormGroupComponent extends FormGroupDirective {}
