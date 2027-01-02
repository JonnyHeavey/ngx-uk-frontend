import { FormControl } from '@angular/forms';
import {
  DateInputValidatorRelay,
  erroredDateInputParts,
  readDateInputParts,
  toDateInputValue,
  validateDateInput,
} from './date-input-validation';

const range = { min: '0001-01-01', max: '9999-12-31' };

function errorsFor(day: string, month: string, year: string) {
  return validateDateInput({ day, month, year }, range);
}

describe('validateDateInput', () => {
  it.each([
    ['0', { invalidDay: true }],
    ['1', null],
    ['01', null],
    ['31', null],
    ['32', { invalidDay: true }],
    ['1a', { invalidDay: true }],
  ])('should give day %p the errors %p', (day, expected) => {
    expect(errorsFor(day, '1', '2000')).toEqual(expected);
  });

  it.each([
    ['0', { invalidMonth: true }],
    ['1', null],
    ['12', null],
    ['13', { invalidMonth: true }],
  ])('should give month %p the errors %p', (month, expected) => {
    expect(errorsFor('1', month, '2000')).toEqual(expected);
  });

  it.each([
    ['999', { invalidYear: true }],
    ['2000', null],
    ['20000', { invalidYear: true }],
  ])('should give year %p the errors %p', (year, expected) => {
    expect(errorsFor('1', '1', year)).toEqual(expected);
  });

  it('should ignore spaces around a field', () => {
    expect(errorsFor(' 1 ', ' 1', '2000 ')).toBeNull();
  });

  it('should read a field of spaces as empty', () => {
    expect(
      validateDateInput({ day: ' ', month: '', year: '' }, range),
    ).toBeNull();
    expect(errorsFor(' ', '1', ' ')).toEqual({
      missingDay: true,
      missingYear: true,
    });
  });

  it('should apply the leap year rule to years before 100', () => {
    expect(errorsFor('29', '2', '0004')).toBeNull();
    expect(errorsFor('29', '2', '0001')).toEqual({ invalidDate: true });
  });

  it('should treat null, undefined and an empty string as no date', () => {
    expect(validateDateInput(null, range)).toBeNull();
    expect(validateDateInput(undefined, range)).toBeNull();
    expect(validateDateInput('', range)).toBeNull();
  });

  it('should report a value that is not date parts as an invalid date', () => {
    expect(validateDateInput('2000-01-01', range)).toEqual({
      invalidDate: true,
    });
  });
});

describe('readDateInputParts', () => {
  it('should read a missing or non-string part as empty', () => {
    expect(readDateInputParts({ day: 1, year: '2000' })).toEqual({
      day: '',
      month: '',
      year: '2000',
    });
  });

  it('should give undefined for a value that is not an object', () => {
    expect(readDateInputParts(20000101)).toBeUndefined();
  });
});

describe('toDateInputValue', () => {
  it('should give null when every part is empty or spaces', () => {
    expect(toDateInputValue({ day: '', month: ' ', year: '' })).toBeNull();
  });

  it('should give a copy of the parts otherwise', () => {
    const parts = { day: '1', month: '', year: '' };
    const value = toDateInputValue(parts);

    expect(value).toEqual(parts);
    expect(value).not.toBe(parts);
  });
});

describe('erroredDateInputParts', () => {
  it('should give every part when no error names one', () => {
    expect([...erroredDateInputParts(null)]).toEqual(['day', 'month', 'year']);
    expect([...erroredDateInputParts({ required: true })]).toEqual([
      'day',
      'month',
      'year',
    ]);
  });

  it('should give the parts the errors name', () => {
    expect([
      ...erroredDateInputParts({ missingDay: true, invalidYear: true }),
    ]).toEqual(['day', 'year']);
  });
});

describe('DateInputValidatorRelay', () => {
  it('should report no error and keep no callback before a date input attaches', () => {
    const relay = new DateInputValidatorRelay();

    expect(relay.validate(new FormControl('x'))).toBeNull();
    expect(() =>
      relay.registerOnValidatorChange(() => undefined),
    ).not.toThrow();
  });
});
