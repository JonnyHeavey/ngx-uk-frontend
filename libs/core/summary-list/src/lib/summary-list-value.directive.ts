import { Directive, inject, TemplateRef } from '@angular/core';

/**
 * Base directive for summary list value template.
 * Contains common functionality shared between different design system implementations.
 */
@Directive()
export class SummaryListValueDirective {
  /** The projected value content, which the summary list renders in the value cell. */
  readonly templateRef = inject(TemplateRef<unknown>);
}
