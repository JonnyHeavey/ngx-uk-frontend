import { TestBed } from '@angular/core/testing';
import { APPLICATION_REFERENCE } from './application-reference';

describe('APPLICATION_REFERENCE', () => {
  it('makes a reference in the form BKL-XXXX-XXXX from unambiguous characters', () => {
    const newReference = TestBed.inject(APPLICATION_REFERENCE);

    expect(newReference()).toMatch(/^BKL-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
  });

  it('makes a different reference each time', () => {
    const newReference = TestBed.inject(APPLICATION_REFERENCE);

    const references = new Set(Array.from({ length: 50 }, newReference));

    expect(references.size).toBe(50);
  });
});
