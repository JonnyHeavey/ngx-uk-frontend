import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  ElementRef,
  viewChildren,
} from '@angular/core';
import { TabDirective, TabsDirective } from '@ngx-uk-frontend/core/tabs';
import { GovUKTabComponent } from '../tab/tab.component';

/** Keys that move to the previous or next tab, with the step each one takes. */
const ARROW_KEY_STEPS: ReadonlyMap<string, -1 | 1> = new Map<string, -1 | 1>([
  ['ArrowLeft', -1],
  ['Left', -1],
  ['ArrowRight', 1],
  ['Right', 1],
]);

/**
 * This component implements the GOV.UK Design System tabs component.
 * It lets users navigate between related sections of content on the same page.
 *
 * Each tab link controls the panel whose `id` is the tab's `id`, and each panel
 * is labelled by its tab link (`tab_{id}`), as in the `govuk-frontend` markup.
 * The left and right arrow keys move selection and focus to the previous or
 * next tab, stopping at the first and last.
 *
 * @see https://design-system.service.gov.uk/components/tabs/
 */
@Component({
  selector: 'ngx-govuk-tabs',
  imports: [NgTemplateOutlet],
  templateUrl: './tabs.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GovUKTabsComponent extends TabsDirective {
  /** Collection of GOV.UK tab components that are children of this tabs component. */
  private readonly tabComponents = contentChildren(GovUKTabComponent);

  /** The rendered tab links, in tab order, so the keyboard can move focus. */
  private readonly tabLinks =
    viewChildren<ElementRef<HTMLAnchorElement>>('tabLink');

  /**
   * Implementation of the abstract getTabs method.
   * Returns the collection of tab components as TabDirective instances.
   */
  protected getTabs(): readonly TabDirective[] {
    return this.tabComponents();
  }

  /** Each tab with the `id` of its link, which labels its panel: `tab_{panel id}`. */
  protected readonly tabItems = computed(() =>
    this.tabs().map((tab) => ({ tab, linkId: `tab_${tab.id()}` })),
  );

  /**
   * Moves selection and focus to the previous or next tab on the left or right
   * arrow key. At the first or last tab the key does nothing.
   */
  protected onTabKeydown(index: number, event: KeyboardEvent): void {
    const step = ARROW_KEY_STEPS.get(event.key);
    if (step === undefined) {
      return;
    }
    event.preventDefault();

    const target = index + step;
    const link = this.tabLinks()[target];
    if (!link) {
      return;
    }
    this.selectTab(target, event);
    link.nativeElement.focus();
  }
}
