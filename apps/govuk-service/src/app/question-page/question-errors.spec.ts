import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { requiredAnswer } from './answer-validators';
import { injectQuestionErrors } from './question-errors';

const PAGE_TITLE = 'Question – Service';

function createForm() {
  return new FormGroup({
    first: new FormControl('', {
      nonNullable: true,
      validators: requiredAnswer,
    }),
    second: new FormControl('', {
      nonNullable: true,
      validators: requiredAnswer,
    }),
  });
}

function createErrors(form = createForm()) {
  return TestBed.runInInjectionContext(() =>
    injectQuestionErrors(form, {
      first: { targetId: 'first', message: () => 'Enter the first answer' },
      second: {
        targetId: (errors) => (errors['required'] ? 'second-a' : 'second-b'),
        message: () => 'Enter the second answer',
      },
    }),
  );
}

describe('QuestionErrors', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { title: PAGE_TITLE } },
        },
      ],
    });
    TestBed.inject(Title).setTitle(PAGE_TITLE);
  });

  it('shows no errors before the first submit, even for invalid answers', () => {
    const errors = createErrors();

    expect(errors.report()).toBeNull();
    expect(errors.message('first')).toBeUndefined();
  });

  describe('check with invalid answers', () => {
    it('returns false', () => {
      expect(createErrors().check()).toBe(false);
    });

    it('lists one entry per invalid field, in the order the fields are given', () => {
      const form = createForm();
      const errors = createErrors(form);

      errors.check();

      expect(errors.report()?.entries).toEqual([
        { text: 'Enter the first answer', targetId: 'first' },
        { text: 'Enter the second answer', targetId: 'second-a' },
      ]);
    });

    it('leaves out a valid field', () => {
      const form = createForm();
      form.controls.first.setValue('Answer');
      const errors = createErrors(form);

      errors.check();

      expect(errors.report()?.entries.map((e) => e.targetId)).toEqual([
        'second-a',
      ]);
      expect(errors.message('first')).toBeUndefined();
      expect(errors.message('second')).toBe('Enter the second answer');
    });

    it('starts the page title with "Error: "', () => {
      createErrors().check();

      expect(TestBed.inject(Title).getTitle()).toBe(`Error: ${PAGE_TITLE}`);
    });

    it('makes a new report on each submit', () => {
      const errors = createErrors();
      errors.check();
      const first = errors.report();

      errors.check();

      expect(errors.report()?.attempt).toBeGreaterThan(first?.attempt ?? 0);
    });
  });

  describe('check with valid answers', () => {
    function validForm() {
      const form = createForm();
      form.setValue({ first: 'One', second: 'Two' });
      return form;
    }

    it('returns true and shows no errors', () => {
      const errors = createErrors(validForm());

      expect(errors.check()).toBe(true);
      expect(errors.report()).toBeNull();
    });

    it('clears the errors of an earlier submit and the page title prefix', () => {
      const form = createForm();
      const errors = createErrors(form);
      errors.check();
      form.setValue({ first: 'One', second: 'Two' });

      errors.check();

      expect(errors.report()).toBeNull();
      expect(errors.message('first')).toBeUndefined();
      expect(TestBed.inject(Title).getTitle()).toBe(PAGE_TITLE);
    });
  });

  it('does not change the errors shown while the user types', () => {
    const form = createForm();
    const errors = createErrors(form);
    errors.check();

    form.controls.first.setValue('Answer');

    expect(errors.message('first')).toBe('Enter the first answer');
  });
});
