import { InjectionToken } from '@angular/core';

/** Letters and digits that cannot be mistaken for one another when read aloud or copied. */
const REFERENCE_CHARACTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const REFERENCE_PREFIX = 'BKL';
const GROUP_LENGTH = 4;

/** Makes the reference number a submitted application is known by. */
export type ReferenceGenerator = () => string;

/**
 * Gives each submitted application a new reference number in the form
 * `BKL-XXXX-XXXX`. Specs provide their own to know the number in advance.
 */
export const APPLICATION_REFERENCE = new InjectionToken<ReferenceGenerator>(
  'APPLICATION_REFERENCE',
  { providedIn: 'root', factory: () => randomReference },
);

function randomReference(): string {
  const values = crypto.getRandomValues(new Uint8Array(GROUP_LENGTH * 2));
  const characters = Array.from(
    values,
    (value) => REFERENCE_CHARACTERS[value % REFERENCE_CHARACTERS.length],
  ).join('');
  return [
    REFERENCE_PREFIX,
    characters.slice(0, GROUP_LENGTH),
    characters.slice(GROUP_LENGTH),
  ].join('-');
}
