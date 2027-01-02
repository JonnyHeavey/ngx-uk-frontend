import { booleanAttribute, Directive, input } from '@angular/core';

/**
 * Base directive for button components across different design systems.
 */
@Directive()
export class ButtonDirective {
  /** Whether the button is disabled. Defaults to false. */
  readonly disabled = input(false, { transform: booleanAttribute });
}
