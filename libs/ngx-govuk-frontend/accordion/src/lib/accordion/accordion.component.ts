import { CdkAccordion } from '@angular/cdk/accordion';
import { NgTemplateOutlet } from '@angular/common';
import {
  AfterContentInit,
  ChangeDetectionStrategy,
  Component,
  contentChildren,
} from '@angular/core';
import {
  AccordionDirective,
  AccordionItemDirective,
} from '@ngx-uk-frontend/core/accordion';
import { GovUKAccordionItemComponent } from '../accordion-item/accordion-item.component';

/**
 * This component implements the GOV.UK Design System accordion component.
 * It allows users to show and hide sections of related content on a page.
 *
 * @see https://design-system.service.gov.uk/components/accordion/
 */
@Component({
  imports: [NgTemplateOutlet],
  selector: 'ngx-govuk-accordion',
  templateUrl: './accordion.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [CdkAccordion],
  // The id input names the inner `.govuk-accordion`; drop the static attribute
  // from the host so the id is not on the page twice.
  host: { '[attr.id]': 'null' },
})
export class GovUKAccordionComponent
  extends AccordionDirective
  implements AfterContentInit
{
  /** Collection of accordion item components that are children of this accordion. */
  readonly items = contentChildren(GovUKAccordionItemComponent);

  /**
   * Implementation of the abstract getItems method.
   * Returns the accordion items for use by the base directive.
   */
  protected override getItems(): readonly AccordionItemDirective[] {
    return this.items();
  }

  /**
   * Opens the items marked `expanded` when the accordion first renders, as
   * the reference opens a section whose item sets `expanded`. They join the
   * bound `expandedItems`, or `initialExpanded` when nothing is bound.
   */
  ngAfterContentInit(): void {
    const marked = this.items()
      .filter((item) => item.expanded())
      .map((item) => item.itemId());
    if (marked.length === 0) {
      return;
    }
    const current = this.expandedItems();
    const opened = current.length > 0 ? current : this.initialExpanded();
    this.expandedItems.set([...new Set([...opened, ...marked])]);
  }
}
