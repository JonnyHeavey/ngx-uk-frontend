import {
  ChangeDetectionStrategy,
  Component,
  inject,
  InjectionToken,
  signal,
  Type,
  WritableSignal,
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  AbstractControl,
  FormControl,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { By } from '@angular/platform-browser';
import { GovUKFieldsetComponent } from 'ngx-govuk-frontend/fieldset';
import { Observable, Subscription } from 'rxjs';
import { expectNoAxeViolations } from '../../../src/testing/axe';
import { expectNoInput } from '../../../src/testing/inputs';
import { createZonelessFixture } from '../../../src/testing/zoneless';
import { DateInputParts } from './date-input-validation';
import { GovUKDateInputComponent } from './date-input.component';

/** The value the host's control starts with. */
const INITIAL_DATE = new InjectionToken<DateInputParts | null>('INITIAL_DATE', {
  factory: () => null,
});

/** A date input in a fieldset whose error message the spec sets. */
interface DateFieldHost {
  readonly errorMessage: WritableSignal<string | undefined>;
  readonly min: WritableSignal<string>;
  readonly max: WritableSignal<string>;
}

@Component({
  imports: [
    GovUKFieldsetComponent,
    GovUKDateInputComponent,
    ReactiveFormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ngx-govuk-fieldset
      legend="What is your date of birth?"
      hint="For example, 27 3 2007"
      role="group"
      [errorMessage]="errorMessage()"
    >
      <ngx-govuk-date-input
        inputId="dob"
        [formControl]="control"
        [min]="min()"
        [max]="max()"
      />
    </ngx-govuk-fieldset>
  `,
})
class ReactiveDateFieldHostComponent implements DateFieldHost {
  readonly control = new FormControl<DateInputParts | null>(
    inject(INITIAL_DATE),
  );
  readonly errorMessage = signal<string | undefined>(undefined);
  readonly min = signal('1900-01-01');
  readonly max = signal('2099-12-31');
}

@Component({
  imports: [GovUKFieldsetComponent, GovUKDateInputComponent, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ngx-govuk-fieldset
      legend="What is your date of birth?"
      hint="For example, 27 3 2007"
      role="group"
      [errorMessage]="errorMessage()"
    >
      <ngx-govuk-date-input
        inputId="dob"
        name="dob"
        [(ngModel)]="dob"
        [min]="min()"
        [max]="max()"
      />
    </ngx-govuk-fieldset>
  `,
})
class TemplateDateFieldHostComponent implements DateFieldHost {
  dob: DateInputParts | null = inject(INITIAL_DATE);
  readonly errorMessage = signal<string | undefined>(undefined);
  readonly min = signal('1900-01-01');
  readonly max = signal('2099-12-31');
}

/** The control a host binds, found the same way for both binding kinds. */
function boundControl(fixture: ComponentFixture<unknown>): AbstractControl {
  const host = fixture.debugElement.query(
    By.directive(GovUKDateInputComponent),
  );
  return host.injector.get(GovUKDateInputComponent).ngControl
    .control as AbstractControl;
}

type Part = 'day' | 'month' | 'year';

function field(
  fixture: ComponentFixture<unknown>,
  part: Part,
): HTMLInputElement {
  return fixture.nativeElement.querySelector(`#dob-${part}`);
}

function fields(fixture: ComponentFixture<unknown>): HTMLInputElement[] {
  return (['day', 'month', 'year'] as const).map((part) =>
    field(fixture, part),
  );
}

/** Types into one field as a user does: sets its value and fires `input`. */
function type(
  fixture: ComponentFixture<unknown>,
  part: Part,
  text: string,
): void {
  const input = field(fixture, part);
  input.value = text;
  input.dispatchEvent(new Event('input'));
}

function typeDate(
  fixture: ComponentFixture<unknown>,
  day: string,
  month: string,
  year: string,
): void {
  type(fixture, 'day', day);
  type(fixture, 'month', month);
  type(fixture, 'year', year);
}

/** Moves focus out of `part` to `next`, or out of the page when `next` is null. */
function leave(
  fixture: ComponentFixture<unknown>,
  part: Part,
  next: Element | null,
): void {
  field(fixture, part).dispatchEvent(
    new FocusEvent('focusout', { bubbles: true, relatedTarget: next }),
  );
}

describe.each<[string, Type<DateFieldHost>]>([
  ['reactive', ReactiveDateFieldHostComponent],
  ['template-driven', TemplateDateFieldHostComponent],
])('GovUKDateInputComponent in a fieldset (%s)', (_kind, hostType) => {
  async function render(
    initial: DateInputParts | null = null,
  ): Promise<ComponentFixture<DateFieldHost>> {
    TestBed.configureTestingModule({
      providers: [{ provide: INITIAL_DATE, useValue: initial }],
    });
    const fixture = TestBed.createComponent(hostType);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  it('fills the three fields from the initial value', async () => {
    const fixture = await render({ day: '27', month: '3', year: '2007' });

    expect(fields(fixture).map((input) => input.value)).toEqual([
      '27',
      '3',
      '2007',
    ]);
  });

  it('fills the three fields when code sets the value, and empties them for null', async () => {
    const fixture = await render();
    const control = boundControl(fixture);

    control.setValue({ day: '1', month: '12', year: '1999' });
    fixture.detectChanges();
    expect(fields(fixture).map((input) => input.value)).toEqual([
      '1',
      '12',
      '1999',
    ]);

    control.setValue(null);
    fixture.detectChanges();
    expect(fields(fixture).map((input) => input.value)).toEqual(['', '', '']);
  });

  it('sets the control to the day, month and year typed, as typed', async () => {
    const fixture = await render();

    typeDate(fixture, '7', '03', '2007');

    expect(boundControl(fixture).value).toEqual({
      day: '7',
      month: '03',
      year: '2007',
    });
    expect(boundControl(fixture).valid).toBe(true);
  });

  it('sets the control to null when the user clears all three fields', async () => {
    const fixture = await render({ day: '27', month: '3', year: '2007' });

    typeDate(fixture, '', '', '');

    expect(boundControl(fixture).value).toBeNull();
    expect(boundControl(fixture).valid).toBe(true);
  });

  it('is invalid with an error that names the year when only the year is missing', async () => {
    const fixture = await render();

    type(fixture, 'day', '27');
    type(fixture, 'month', '3');

    expect(boundControl(fixture).value).toEqual({
      day: '27',
      month: '3',
      year: '',
    });
    expect(boundControl(fixture).errors).toEqual({ missingYear: true });
  });

  it('names every missing part', async () => {
    const fixture = await render();

    type(fixture, 'month', '3');

    expect(boundControl(fixture).errors).toEqual({
      missingDay: true,
      missingYear: true,
    });
  });

  it('names the part that is not a number in range', async () => {
    const fixture = await render();

    typeDate(fixture, '27', '13', '07');

    expect(boundControl(fixture).errors).toEqual({
      invalidMonth: true,
      invalidYear: true,
    });
  });

  it('is invalid when the date does not exist', async () => {
    const fixture = await render();

    typeDate(fixture, '31', '4', '2020');

    expect(boundControl(fixture).errors).toEqual({ invalidDate: true });
  });

  it('accepts 29 February in a leap year only', async () => {
    const fixture = await render();

    typeDate(fixture, '29', '2', '2024');
    expect(boundControl(fixture).errors).toBeNull();

    type(fixture, 'year', '2023');
    expect(boundControl(fixture).errors).toEqual({ invalidDate: true });
  });

  it('accepts min and max themselves and rejects the days beyond them', async () => {
    const fixture = await render();
    fixture.componentInstance.min.set('2000-01-01');
    fixture.componentInstance.max.set('2000-12-31');
    fixture.detectChanges();
    const control = boundControl(fixture);

    typeDate(fixture, '1', '1', '2000');
    expect(control.errors).toBeNull();
    typeDate(fixture, '31', '12', '1999');
    expect(control.errors).toEqual({ dateTooEarly: { min: '2000-01-01' } });

    typeDate(fixture, '31', '12', '2000');
    expect(control.errors).toBeNull();
    typeDate(fixture, '1', '1', '2001');
    expect(control.errors).toEqual({ dateTooLate: { max: '2000-12-31' } });
  });

  it('checks the value again when min changes', async () => {
    const fixture = await render();
    typeDate(fixture, '1', '6', '2000');
    expect(boundControl(fixture).errors).toBeNull();

    fixture.componentInstance.min.set('2001-01-01');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(boundControl(fixture).errors).toEqual({
      dateTooEarly: { min: '2001-01-01' },
    });
  });

  it('disables the three fields while the control is disabled', async () => {
    const fixture = await render();
    const control = boundControl(fixture);

    control.disable();
    fixture.detectChanges();
    expect(fields(fixture).map((input) => input.disabled)).toEqual([
      true,
      true,
      true,
    ]);

    control.enable();
    fixture.detectChanges();
    expect(fields(fixture).map((input) => input.disabled)).toEqual([
      false,
      false,
      false,
    ]);
  });

  it('does not mark the control touched while the user types or moves between fields', async () => {
    const fixture = await render();

    type(fixture, 'day', '27');
    leave(fixture, 'day', field(fixture, 'month'));
    type(fixture, 'month', '3');

    expect(boundControl(fixture).touched).toBe(false);
  });

  it('marks the control touched when the user leaves the date input', async () => {
    const fixture = await render();

    type(fixture, 'year', '2007');
    leave(fixture, 'year', null);

    expect(boundControl(fixture).touched).toBe(true);
  });

  it('marks only the field with the problem when the error names a part', async () => {
    const fixture = await render();
    type(fixture, 'day', '27');
    type(fixture, 'month', '3');
    boundControl(fixture).markAsTouched();
    fixture.componentInstance.errorMessage.set(
      'Date of birth must include a year',
    );
    fixture.detectChanges();

    const [day, month, year] = fields(fixture);
    expect(day.classList).not.toContain('govuk-input--error');
    expect(month.classList).not.toContain('govuk-input--error');
    expect(year.classList).toContain('govuk-input--error');
    expect(year.getAttribute('aria-invalid')).toBe('true');
    expect(day.hasAttribute('aria-invalid')).toBe(false);
  });

  it('marks all three fields when the whole date is wrong', async () => {
    const fixture = await render();
    typeDate(fixture, '31', '4', '2020');
    boundControl(fixture).markAsTouched();
    fixture.componentInstance.errorMessage.set(
      'Date of birth must be a real date',
    );
    fixture.detectChanges();

    for (const input of fields(fixture)) {
      expect(input.classList).toContain('govuk-input--error');
      expect(input.getAttribute('aria-invalid')).toBe('true');
    }
  });

  it('marks no field while the date is valid', async () => {
    const fixture = await render();
    typeDate(fixture, '27', '3', '2007');
    boundControl(fixture).markAsTouched();
    fixture.detectChanges();

    for (const input of fields(fixture)) {
      expect(input.classList).not.toContain('govuk-input--error');
      expect(input.hasAttribute('aria-invalid')).toBe(false);
    }
  });

  it('is a group whose accessible name is the legend', async () => {
    const fixture = await render();

    for (const input of fields(fixture)) {
      const group = input.closest('[role="group"]');
      expect(group?.tagName).toBe('FIELDSET');
      expect(group?.querySelector(':scope > legend')?.textContent?.trim()).toBe(
        'What is your date of birth?',
      );
    }
  });

  it('labels each field by its own label', async () => {
    const fixture = await render();

    expect(
      fields(fixture).map((input) =>
        fixture.nativeElement
          .querySelector(`label[for="${input.id}"]`)
          ?.textContent.trim(),
      ),
    ).toEqual(['Day', 'Month', 'Year']);
  });

  it('leaves no subscription that it created open when destroyed', async () => {
    // Subscriptions opened with the component's own source file on the call
    // stack; Angular's own subscriptions are not the component's to close.
    const opened: Subscription[] = [];
    const subscribe = Observable.prototype.subscribe;
    jest.spyOn(Observable.prototype, 'subscribe').mockImplementation(function (
      this: Observable<unknown>,
      ...args: Parameters<Observable<unknown>['subscribe']>
    ) {
      const subscription = subscribe.apply(this, args);
      if (/date-input\.component\.ts/.test(new Error().stack ?? '')) {
        opened.push(subscription);
      }
      return subscription;
    });
    const fixture = await render({ day: '27', month: '3', year: '2007' });
    typeDate(fixture, '1', '1', '2000');
    boundControl(fixture).markAsTouched();
    fixture.detectChanges();
    jest.restoreAllMocks();

    fixture.destroy();

    expect(opened.filter((subscription) => !subscription.closed)).toEqual([]);
  });

  it('has no axe violations when it shows an error', async () => {
    const fixture = await render();
    type(fixture, 'day', '27');
    boundControl(fixture).markAsTouched();
    fixture.componentInstance.errorMessage.set(
      'Date of birth must include a month and year',
    );
    fixture.detectChanges();

    await expectNoAxeViolations(fixture.nativeElement);
  });

  describe('without Zone.js', () => {
    async function renderZoneless(): Promise<ComponentFixture<DateFieldHost>> {
      TestBed.configureTestingModule({
        providers: [{ provide: INITIAL_DATE, useValue: null }],
      });
      return createZonelessFixture(hostType);
    }

    it('sets the control from the fields and the fields from the control', async () => {
      const fixture = await renderZoneless();

      typeDate(fixture, '27', '3', '2007');
      await fixture.whenStable();
      expect(boundControl(fixture).value).toEqual({
        day: '27',
        month: '3',
        year: '2007',
      });

      boundControl(fixture).setValue({ day: '1', month: '1', year: '2000' });
      await fixture.whenStable();
      expect(fields(fixture).map((input) => input.value)).toEqual([
        '1',
        '1',
        '2000',
      ]);
    });

    it('shows the error class when the control is marked touched and is invalid', async () => {
      const fixture = await renderZoneless();
      type(fixture, 'day', '27');
      await fixture.whenStable();
      expect(field(fixture, 'month').classList).not.toContain(
        'govuk-input--error',
      );

      boundControl(fixture).markAsTouched();
      await fixture.whenStable();

      expect(field(fixture, 'month').classList).toContain('govuk-input--error');
      expect(field(fixture, 'day').classList).not.toContain(
        'govuk-input--error',
      );
    });

    it('disables the three fields when the control is disabled', async () => {
      const fixture = await renderZoneless();

      boundControl(fixture).disable();
      await fixture.whenStable();

      expect(fields(fixture).every((input) => input.disabled)).toBe(true);
    });
  });
});

describe('GovUKDateInputComponent outside a fieldset', () => {
  @Component({
    imports: [GovUKDateInputComponent, ReactiveFormsModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
      <ngx-govuk-date-input [formControl]="first" extraClasses="extra" />
      <ngx-govuk-date-input [formControl]="second" />
    `,
  })
  class BareHostComponent {
    readonly first = new FormControl<DateInputParts | null>(
      null,
      Validators.required,
    );
    readonly second = new FormControl<DateInputParts | null>(null);
  }

  async function render(): Promise<ComponentFixture<BareHostComponent>> {
    const fixture = TestBed.createComponent(BareHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  it('generates ids, so two date inputs share no id and every label has its field', async () => {
    const fixture = await render();
    const ids = Array.from(
      fixture.nativeElement.querySelectorAll('[id]') as NodeListOf<Element>,
      (element) => element.id,
    );

    expect(ids).toHaveLength(8);
    expect(new Set(ids).size).toBe(ids.length);
    for (const label of fixture.nativeElement.querySelectorAll('label')) {
      expect(
        fixture.nativeElement.querySelector(`#${label.htmlFor}`),
      ).toBeTruthy();
    }
  });

  it('adds the extra classes to each field', async () => {
    const fixture = await render();
    const first = fixture.nativeElement.querySelector('ngx-govuk-date-input');

    expect(
      Array.from(
        first.querySelectorAll('input') as NodeListOf<HTMLInputElement>,
      ).every((input) => input.classList.contains('extra')),
    ).toBe(true);
  });

  it('leaves validation of an empty date to the consumer', async () => {
    const fixture = await render();

    expect(fixture.componentInstance.first.errors).toEqual({ required: true });
    expect(fixture.componentInstance.second.errors).toBeNull();
  });

  it('clears the fields when code writes a value that is not date parts', async () => {
    const fixture = await render();
    const control = fixture.componentInstance.second as FormControl<unknown>;
    control.setValue({ day: '1', month: '2', year: '2003' });
    fixture.detectChanges();

    control.setValue('2003-02-01');
    fixture.detectChanges();

    const inputs = fixture.nativeElement.querySelectorAll(
      'ngx-govuk-date-input:last-of-type input',
    ) as NodeListOf<HTMLInputElement>;
    expect(Array.from(inputs, (input) => input.value)).toEqual(['', '', '']);
    expect(control.errors).toEqual({ invalidDate: true });
  });
});

describe('GovUKDateInputComponent inputs', () => {
  it('declares no autocomplete input, which one value cannot give the three fields', () => {
    expectNoInput(
      GovUKDateInputComponent,
      'ngx-govuk-date-input',
      'autocomplete',
    );
  });
});
