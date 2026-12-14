import { FormControl, FormGroup } from '@angular/forms';
import {
  anyTicked,
  emailAnswer,
  postcodeAnswer,
  requiredAnswer,
  wholeNumberAnswer,
} from './answer-validators';

describe('requiredAnswer', () => {
  it.each([
    ['null', null],
    ['undefined', undefined],
    ['an empty string', ''],
    ['only spaces', '   '],
  ])('reports %s as missing', (_case, value) => {
    expect(requiredAnswer(new FormControl(value))).toEqual({ required: true });
  });

  it.each([
    ['one character', 'a'],
    ['text with spaces around it', '  Ada  '],
    ['a date', { day: '1', month: '2', year: '2000' }],
  ])('accepts %s', (_case, value) => {
    expect(requiredAnswer(new FormControl(value))).toBeNull();
  });
});

describe('emailAnswer', () => {
  it.each([
    ['an address', 'ada@example.com'],
    ['an address with spaces around it', '  ada@example.com '],
    ['an empty answer, which requiredAnswer reports', ''],
    ['a value that is not text', null],
  ])('accepts %s', (_case, value) => {
    expect(emailAnswer(new FormControl(value))).toBeNull();
  });

  it.each([
    ['no @', 'ada.example.com'],
    ['a space inside', 'ada @example.com'],
  ])('rejects an address with %s', (_case, value) => {
    expect(emailAnswer(new FormControl(value))).toEqual({ email: true });
  });
});

describe('wholeNumberAnswer', () => {
  const between1And500 = wholeNumberAnswer(1, 500);

  it.each([
    ['the lowest number allowed', '1'],
    ['the highest number allowed', '500'],
    ['a number with spaces around it', ' 12 '],
    ['an empty answer, which requiredAnswer reports', ''],
    ['a value that is not text', null],
  ])('accepts %s', (_case, value) => {
    expect(between1And500(new FormControl(value))).toBeNull();
  });

  it.each([
    ['a decimal', '2.5'],
    ['words', 'twelve'],
    ['a number with a space inside', '1 2'],
  ])('rejects %s as not a whole number', (_case, value) => {
    expect(between1And500(new FormControl(value))).toEqual({
      wholeNumber: true,
    });
  });

  it.each([
    ['below the lowest', '0', 0],
    ['a negative number', '-3', -3],
    ['above the highest', '501', 501],
  ])('rejects a number %s as out of range', (_case, value, actual) => {
    expect(between1And500(new FormControl(value))).toEqual({
      outOfRange: { min: 1, max: 500, actual },
    });
  });
});

describe('postcodeAnswer', () => {
  it.each([
    ['a postcode with a space', 'SW1A 2AA'],
    ['a postcode in lower case', 'sw1a 2aa'],
    ['a postcode with no space', 'M11AE'],
    ['a postcode with spaces around it', '  B33 8TH '],
    ['an empty answer, which requiredAnswer reports', ''],
  ])('accepts %s', (_case, value) => {
    expect(postcodeAnswer(new FormControl(value))).toBeNull();
  });

  it.each([
    ['an outward code only', 'SW1A'],
    ['digits only', '12345'],
    ['a postcode with an extra letter', 'SW1A 2AAA'],
  ])('rejects %s', (_case, value) => {
    expect(postcodeAnswer(new FormControl(value))).toEqual({
      postcode: true,
    });
  });
});

describe('anyTicked', () => {
  function boxes(...ticked: boolean[]): FormGroup {
    return new FormGroup(
      Object.fromEntries(
        ticked.map((value, index) => [`box${index}`, new FormControl(value)]),
      ),
    );
  }

  it('reports a group with no box ticked as missing', () => {
    expect(anyTicked(boxes(false, false))).toEqual({ required: true });
  });

  it.each([
    ['the first box', [true, false]],
    ['the last box', [false, true]],
    ['every box', [true, true]],
  ])('accepts a group with %s ticked', (_case, ticked) => {
    expect(anyTicked(boxes(...ticked))).toBeNull();
  });
});
