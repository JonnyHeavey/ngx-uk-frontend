import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  inject,
  input,
} from '@angular/core';

/** The class `govuk-frontend` puts on the skip link's target while it has focus. */
const FOCUSED_TARGET_CLASS = 'govuk-skip-link-focused-element';

/**
 * This component implements the GOV.UK Design System skip link component.
 * It provides a link at the top of the page that helps keyboard users skip to the main content.
 *
 * Activating the link moves focus to its target on the current page, as the
 * `govuk-frontend` skip link script does. The component does this itself and
 * does not let the browser follow the address: an Angular application has a
 * `<base href>`, against which `#main-content` resolves to the base address,
 * so following it would leave any page but the first.
 *
 * @see https://design-system.service.gov.uk/components/skip-link/
 */
@Component({
  selector: 'ngx-govuk-skip-link',
  templateUrl: './skip-link.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GovUKSkipLinkComponent {
  private readonly document = inject(DOCUMENT);

  /** The target ID to skip to. Defaults to "#content" if not provided. */
  readonly href = input<string>('#content');

  /**
   * Moves focus to the element the `href` fragment names, and keeps the
   * browser on the page. Leaves the click to the browser when a modifier key
   * is held, or when the page has no element with that id.
   */
  protected skipToTarget(event: MouseEvent): void {
    if (!this.isPlainActivation(event)) {
      return;
    }
    const target = this.findTarget();
    if (!target) {
      return;
    }
    event.preventDefault();
    this.focusTarget(target);
  }

  private findTarget(): HTMLElement | null {
    const href = this.href();
    if (!href.startsWith('#') || href.length < 2) {
      return null;
    }
    let id: string;
    try {
      id = decodeURIComponent(href.slice(1));
    } catch {
      return null;
    }
    return this.document.getElementById(id);
  }

  /**
   * Focuses the target, giving it `tabindex="-1"` while it has focus if it has
   * no tabindex of its own, as `govuk-frontend` does.
   */
  private focusTarget(target: HTMLElement): void {
    const addsTabIndex = !target.hasAttribute('tabindex');
    if (addsTabIndex) {
      target.setAttribute('tabindex', '-1');
    }
    target.classList.add(FOCUSED_TARGET_CLASS);
    target.addEventListener(
      'blur',
      () => {
        target.classList.remove(FOCUSED_TARGET_CLASS);
        if (addsTabIndex) {
          target.removeAttribute('tabindex');
        }
      },
      { once: true },
    );
    target.focus();
  }

  private isPlainActivation(event: MouseEvent): boolean {
    return (
      event.button === 0 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.shiftKey &&
      !event.altKey
    );
  }
}
