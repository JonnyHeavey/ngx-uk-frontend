import { Type } from '@angular/core';
import { RouterTestingHarness } from '@angular/router/testing';

/** A link in the error summary, as the user sees it. */
export interface SummaryLink {
  readonly text: string;
  readonly href: string | null;
}

/**
 * Drives a question page in a spec the way a user does: through its inputs,
 * its submit button and what it renders.
 */
export class QuestionPageHarness {
  private constructor(
    private readonly harness: RouterTestingHarness,
    readonly page: HTMLElement,
  ) {}

  /** Opens the page at `url` through the router, so its guards run. */
  static async open(
    url: string,
    component: Type<unknown>,
  ): Promise<QuestionPageHarness> {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url, component);
    return new QuestionPageHarness(
      harness,
      harness.routeNativeElement as HTMLElement,
    );
  }

  /** The element with the id, which the spec expects to exist. */
  element<T extends HTMLElement>(id: string): T {
    const element = this.page.querySelector<T>(`#${id}`);
    if (!element) {
      throw new Error(`No element #${id}`);
    }
    return element;
  }

  /** Types `value` into the text input or textarea with the id. */
  fill(id: string, value: string): void {
    const input = this.element<HTMLInputElement | HTMLTextAreaElement>(id);
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  /** Picks the option with `value` in the select with the id. */
  select(id: string, value: string): void {
    const select = this.element<HTMLSelectElement>(id);
    select.value = value;
    select.dispatchEvent(new Event('change'));
  }

  /** Clicks the radio or checkbox with the id. */
  click(id: string): void {
    this.element(id).click();
  }

  /** Chooses `files` in the file input with the id. */
  chooseFiles(id: string, files: File[]): void {
    const input = this.element<HTMLInputElement>(id);
    // jsdom cannot set `files` itself.
    Object.defineProperty(input, 'files', { value: files, configurable: true });
    input.dispatchEvent(new Event('change'));
  }

  /** Presses the page's submit button and waits for the page to settle. */
  async submit(): Promise<void> {
    // `type="button"` skips buttons inside a field, such as the password input's "Show".
    this.page
      .querySelector<HTMLButtonElement>('form button:not([type="button"])')
      ?.click();
    await this.settle();
  }

  /** Waits until the page has drawn every change. */
  async settle(): Promise<void> {
    await this.harness.fixture.whenStable();
  }

  /** The links of the error summary, in order. */
  summaryLinks(): SummaryLink[] {
    return [
      ...this.page.querySelectorAll<HTMLAnchorElement>(
        '.govuk-error-summary__list a',
      ),
    ].map((link) => ({
      text: link.textContent?.trim() ?? '',
      href: link.getAttribute('href'),
    }));
  }

  /** The error messages the page shows beside its fields, in order. */
  fieldErrors(): string[] {
    return [...this.page.querySelectorAll('.govuk-error-message')].map(
      (message) => message.textContent?.replace('Error:', '').trim() ?? '',
    );
  }
}
