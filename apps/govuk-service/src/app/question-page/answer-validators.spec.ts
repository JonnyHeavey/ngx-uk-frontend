import { FormControl } from '@angular/forms';
import { emailAnswer, requiredAnswer } from './answer-validators';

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
