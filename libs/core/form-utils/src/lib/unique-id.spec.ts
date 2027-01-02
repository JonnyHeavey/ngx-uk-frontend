import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { injectUniqueId } from '../index';

describe('injectUniqueId', () => {
  function inContext<T>(fn: () => T): T {
    return TestBed.runInInjectionContext(fn);
  }

  it('generates an id that starts with the prefix', () => {
    expect(inContext(() => injectUniqueId('ngx-uk-field'))()).toMatch(
      /^ngx-uk-field-\d+$/,
    );
  });

  it('never hands out the same id twice in one application', () => {
    const ids = inContext(() => [
      injectUniqueId('a')(),
      injectUniqueId('a')(),
      injectUniqueId('b')(),
    ]);
    expect(new Set(ids).size).toBe(3);
  });

  it('returns the id the consumer supplies', () => {
    expect(inContext(() => injectUniqueId('a', () => 'full-name'))()).toBe(
      'full-name',
    );
  });

  it('falls back to the generated id when the supplied id is empty or missing', () => {
    const supplied = signal<string | undefined>('full-name');
    const id = inContext(() => injectUniqueId('a', supplied));

    supplied.set('');
    const generated = id();
    expect(generated).toMatch(/^a-\d+$/);

    supplied.set(undefined);
    expect(id()).toBe(generated);
  });
});
