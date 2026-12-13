import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FIELD_CONTEXT } from '@ngx-uk-frontend/core/form-utils';
import { expectNoAxeViolations } from '../../../src/testing/axe';
import { GovUKFormGroupComponent } from './form-group.component';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <ngx-govuk-form-group
      [label]="label"
      [labelFor]="labelFor"
      [hint]="hint"
      [isPageTitle]="isPageTitle"
      [errorMessage]="errorMessage"
    >
      <input type="text" id="test-input" />
    </ngx-govuk-form-group>
  `,
  imports: [GovUKFormGroupComponent],
})
class TestHostComponent {
  label = '';
  labelFor = '';
  hint = '';
  isPageTitle = false;
  errorMessage = '';
}

describe('GovUKFormGroupComponent', () => {
  let component: GovUKFormGroupComponent;
  let fixture: ComponentFixture<TestHostComponent>;
  let hostComponent: TestHostComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({}).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    hostComponent = fixture.componentInstance;
    component = fixture.debugElement.query(
      (sel) => sel.componentInstance instanceof GovUKFormGroupComponent,
    ).componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render label in DOM when label is set', () => {
    hostComponent.label = 'Test Label';
    fixture.detectChanges();

    const labelElement = fixture.nativeElement.querySelector('.govuk-label');
    expect(labelElement.textContent.trim()).toBe('Test Label');
  });

  it('should not render label in DOM when label is not set', () => {
    hostComponent.label = '';
    fixture.detectChanges();

    const labelElement = fixture.nativeElement.querySelector('.govuk-label');
    expect(labelElement).toBeFalsy();
  });

  it('should render labelFor attribute in DOM when labelFor is set', () => {
    hostComponent.label = 'Label';
    hostComponent.labelFor = 'test-input';
    fixture.detectChanges();

    const labelElement = fixture.nativeElement.querySelector('.govuk-label');
    expect(labelElement.getAttribute('for')).toBe('test-input');
  });

  it('should render hint in DOM when hint is set', () => {
    hostComponent.label = 'Label';
    hostComponent.hint = 'Test hint text';
    fixture.detectChanges();

    const hintElement = fixture.nativeElement.querySelector('.govuk-hint');
    expect(hintElement.textContent.trim()).toBe('Test hint text');
  });

  it('should not render hint in DOM when hint is not set', () => {
    hostComponent.label = 'Label';
    hostComponent.hint = '';
    fixture.detectChanges();

    const hintElement = fixture.nativeElement.querySelector('.govuk-hint');
    expect(hintElement).toBeFalsy();
  });

  it('should render label as h1 when isPageTitle is true', () => {
    hostComponent.isPageTitle = true;
    hostComponent.label = 'Page Title';
    fixture.detectChanges();

    const h1Element = fixture.nativeElement.querySelector(
      'h1.govuk-label-wrapper',
    );
    expect(h1Element).toBeTruthy();
    expect(h1Element.textContent.trim()).toBe('Page Title');
  });

  it('should not render label as h1 when isPageTitle is false', () => {
    hostComponent.isPageTitle = false;
    hostComponent.label = 'Regular Label';
    fixture.detectChanges();

    const h1Element = fixture.nativeElement.querySelector(
      'h1.govuk-label-wrapper',
    );
    expect(h1Element).toBeFalsy();

    const labelElement = fixture.nativeElement.querySelector('.govuk-label');
    expect(labelElement).toBeTruthy();
    expect(labelElement.textContent.trim()).toBe('Regular Label');
  });

  it('should render error message and error class when errorMessage is set', () => {
    hostComponent.label = 'Label';
    hostComponent.errorMessage = 'Test error message';
    fixture.detectChanges();

    const errorElement = fixture.nativeElement.querySelector(
      '.govuk-error-message',
    );
    const formGroupElement =
      fixture.nativeElement.querySelector('.govuk-form-group');

    expect(errorElement.textContent.trim()).toContain('Test error message');
    expect(formGroupElement.classList.contains('govuk-form-group--error')).toBe(
      true,
    );
  });

  it('should not render error message when errorMessage is not set', () => {
    hostComponent.label = 'Label';
    hostComponent.errorMessage = '';
    fixture.detectChanges();

    const errorElement = fixture.nativeElement.querySelector(
      '.govuk-error-message',
    );
    const formGroupElement =
      fixture.nativeElement.querySelector('.govuk-form-group');

    expect(errorElement).toBeFalsy();
    expect(formGroupElement.classList.contains('govuk-form-group--error')).toBe(
      false,
    );
  });
});

describe('GovUKFormGroupComponent without a label', () => {
  it('renders the hint and the error message', () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.componentInstance.hint = 'As on your passport';
    fixture.componentInstance.errorMessage = 'Enter your full name';
    fixture.detectChanges();

    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('.govuk-label')).toBeNull();
    expect(root.querySelector('.govuk-hint')?.textContent?.trim()).toBe(
      'As on your passport',
    );
    expect(root.querySelector('.govuk-error-message')?.textContent).toContain(
      'Enter your full name',
    );
  });
});

describe('GovUKFormGroupComponent ids', () => {
  function render(labelFor: string) {
    const fixture = TestBed.createComponent(TestHostComponent);
    Object.assign(fixture.componentInstance, {
      label: 'Full name',
      labelFor,
      hint: 'As on your passport',
      errorMessage: 'Enter your full name',
    });
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    return {
      fixture,
      hint: root.querySelector('.govuk-hint') as HTMLElement,
      error: root.querySelector('.govuk-error-message') as HTMLElement,
    };
  }

  it('names the hint and the error after the field the label is for', () => {
    const { hint, error } = render('full-name');
    expect(hint.id).toBe('full-name-hint');
    expect(error.id).toBe('full-name-error');
  });

  it('generates the ids when the label names no field', () => {
    const { hint, error } = render('');
    const base = hint.id.replace(/-hint$/, '');
    expect(hint.id).toMatch(/.+-hint$/);
    expect(error.id).toBe(`${base}-error`);
  });

  it('gives the projected control a field context with those ids', () => {
    const { fixture } = render('full-name');
    const input = fixture.debugElement.query(
      (d) => d.nativeElement.id === 'test-input',
    );
    const context = input.injector.get(FIELD_CONTEXT);
    expect(context.hintId()).toBe('full-name-hint');
    expect(context.errorId()).toBe('full-name-error');
    expect(context.hasError()).toBe(true);
  });

  it('reports no error and no ids for a hint and an error it does not show', () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
    const context = fixture.debugElement
      .query((d) => d.nativeElement.id === 'test-input')
      .injector.get(FIELD_CONTEXT);
    expect(context.hintId()).toBeNull();
    expect(context.errorId()).toBeNull();
    expect(context.hasError()).toBe(false);
  });
});

describe('GovUKFormGroupComponent accessibility', () => {
  it('has no axe violations with a label, a hint and an error message', async () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    Object.assign(fixture.componentInstance, {
      label: 'Full name',
      labelFor: 'test-input',
      hint: 'As on your passport',
      errorMessage: 'Enter your full name',
    });
    fixture.detectChanges();
    await expectNoAxeViolations(fixture.nativeElement);
  });
});

/**
 * govuk-frontend's rule that takes the bottom margin off the last form group
 * nested in another; a form group it matches sits flush with the next field.
 */
const LAST_NESTED_FORM_GROUP =
  '.govuk-form-group .govuk-form-group:last-of-type';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <ngx-govuk-form-group label="Outer" labelFor="outer">
      <input class="govuk-input" id="outer" />
      <ngx-govuk-form-group label="First" labelFor="first">
        <input class="govuk-input" id="first" />
      </ngx-govuk-form-group>
      <ngx-govuk-form-group label="Second" labelFor="second">
        <input class="govuk-input" id="second" />
      </ngx-govuk-form-group>
    </ngx-govuk-form-group>
  `,
  imports: [GovUKFormGroupComponent],
})
class NestedHostComponent {}

describe('GovUKFormGroupComponent spacing', () => {
  function render() {
    const fixture = TestBed.createComponent(NestedHostComponent);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    return { root };
  }

  it('is itself the form group, shown as a block so that its bottom margin applies', () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement.querySelector(
      'ngx-govuk-form-group',
    );

    expect(host.classList).toContain('govuk-form-group');
    expect(host.classList).toContain('govuk-!-display-block');
    expect(host.querySelector('.govuk-form-group')).toBeNull();
  });

  it('lets only the last form group nested in another lose its bottom margin', () => {
    const { root } = render();
    const nested = Array.from(
      root.querySelectorAll<HTMLElement>('.govuk-form-group .govuk-form-group'),
    );

    expect(nested).toHaveLength(2);
    expect(nested.map((g) => g.matches(LAST_NESTED_FORM_GROUP))).toEqual([
      false,
      true,
    ]);
  });

  it('keeps the error state on the form group when an error shows', () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.componentInstance.errorMessage = 'Enter your full name';
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement.querySelector(
      'ngx-govuk-form-group',
    );

    expect(host.classList).toContain('govuk-form-group');
    expect(host.classList).toContain('govuk-form-group--error');
  });
});
