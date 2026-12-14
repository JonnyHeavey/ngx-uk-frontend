import { computed, inject, Injectable, Signal } from '@angular/core';

/**
 * Hands out ids that are unique within one application, so two instances of a
 * component on a page never share an `id`. One counter serves every component;
 * read ids through {@link injectUniqueId}, not from this service.
 */
@Injectable({ providedIn: 'root' })
export class UniqueIdGenerator {
  private count = 0;

  /** Returns `{prefix}-{n}`, where `n` has not been handed out before in this application. */
  next(prefix: string): string {
    this.count += 1;
    return `${prefix}-${this.count}`;
  }
}

/**
 * Gives a component the id it renders: the id the consumer supplies when there
 * is one, otherwise an id generated once for this instance.
 *
 * Call it in an injection context, for example a field initialiser:
 * `readonly fieldId = injectUniqueId('ngx-uk-field', () => this.labelFor());`
 *
 * @param prefix Start of the generated id, such as `ngx-uk-field`.
 * @param supplied Reads the consumer's id. An empty string counts as none.
 */
export function injectUniqueId(
  prefix: string,
  supplied: () => string | null | undefined = () => undefined,
): Signal<string> {
  const generated = inject(UniqueIdGenerator).next(prefix);
  return computed(() => supplied() || generated);
}
