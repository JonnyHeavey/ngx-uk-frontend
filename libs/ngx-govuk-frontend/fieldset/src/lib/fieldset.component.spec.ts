import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { GovUKFormGroupComponent } from 'ngx-govuk-frontend/form-group';
import { GovUKTextInputComponent } from 'ngx-govuk-frontend/text-input';
import { expectNoAxeViolations } from '../../../src/testing/axe';
import { createZonelessFixture } from '../../../src/testing/zoneless';
import { GovUKFieldsetComponent } from './fieldset.component';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <ngx-govuk-fieldset
      [legend]="legend"
      [hint]="hint"
      [isPageTitle]="isPageTitle"
      [errorMessage]="errorMessage"
    >
      <input type="text" id="test-input" />
    </ngx-govuk-fieldset>
  `,
  imports: [GovUKFieldsetComponent],
})
class TestHostComponent {
  legend = '';
  hint = '';
  isPageTitle = false;
  errorMessage = '';
}

describe('GovUKFieldsetComponent', () => {
  let component: GovUKFieldsetComponent;
  let fixture: ComponentFixture<TestHostComponent>;
  let hostComponent: TestHostComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({}).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    hostComponent = fixture.componentInstance;
    component = fixture.debugElement.query(
      (sel) => sel.componentInstance instanceof GovUKFieldsetComponent,
    ).componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render legend in DOM when legend is set', () => {
    hostComponent.legend = 'Test legend';
    fixture.detectChanges();

    const legendElement = fixture.nativeElement.querySelector(
      '.govuk-fieldset__legend',
    );
    expect(legendElement.textContent.trim()).toBe('Test legend');
  });

  it('should render hint in DOM when hint is set', () => {
    hostComponent.legend = 'legend';
    hostComponent.hint = 'Test hint text';
    fixture.detectChanges();

    const hintElement = fixture.nativeElement.querySelector('.govuk-hint');
    expect(hintElement.textContent.trim()).toBe('Test hint text');
  });

  it('should not render hint in DOM when hint is not set', () => {
    hostComponent.legend = 'legend';
    hostComponent.hint = '';
    fixture.detectChanges();

    const hintElement = fixture.nativeElement.querySelector('.govuk-hint');
    expect(hintElement).toBeFalsy();
  });

  it('should render legend as h1 when isPageTitle is true', () => {
    hostComponent.isPageTitle = true;
    hostComponent.legend = 'Page Title';
    fixture.detectChanges();

    const h1Element = fixture.nativeElement.querySelector(
      'h1.govuk-fieldset__heading',
    );
    expect(h1Element).toBeTruthy();
    expect(h1Element.textContent.trim()).toBe('Page Title');
  });

  it('should not render legend as h1 when isPageTitle is false', () => {
    hostComponent.isPageTitle = false;
    hostComponent.legend = 'Regular legend';
    fixture.detectChanges();

    const h1Element = fixture.nativeElement.querySelector(
      'h1.govuk-fieldset__heading',
    );
    expect(h1Element).toBeFalsy();

    const legendElement = fixture.nativeElement.querySelector(
      '.govuk-fieldset__legend',
    );
    expect(legendElement).toBeTruthy();
    expect(legendElement.textContent.trim()).toBe('Regular legend');
  });

  it('should render error message and error class when errorMessage is set', () => {
    hostComponent.legend = 'legend';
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
    hostComponent.legend = 'legend';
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

@Component({
  imports: [GovUKFieldsetComponent, GovUKTextInputComponent, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ngx-govuk-fieldset
      legend="Where is your apiary?"
      [hint]="hint()"
      [errorMessage]="errorMessage()"
      [role]="role()"
    >
      <label class="govuk-label" for="apiary-town">Town</label>
      <ngx-govuk-text-input
        inputId="apiary-town"
        name="town"
        [(ngModel)]="town"
      />
    </ngx-govuk-fieldset>
  `,
})
class DescribedHostComponent {
  town = '';
  readonly hint = signal<string | undefined>('Where the hives stand');
  readonly errorMessage = signal<string | undefined>(undefined);
  readonly role = signal<string | undefined>(undefined);
}

function fieldsetElement(
  fixture: ComponentFixture<unknown>,
): HTMLFieldSetElement {
  return fixture.nativeElement.querySelector('fieldset.govuk-fieldset');
}

/** The elements the fieldset's `aria-describedby` names, in order. */
function describingTexts(fixture: ComponentFixture<unknown>): string[] {
  const ids = fieldsetElement(fixture).getAttribute('aria-describedby') ?? '';
  return ids
    .split(' ')
    .filter(Boolean)
    .map(
      (id) =>
        (fixture.nativeElement as HTMLElement)
          .querySelector(`#${id}`)
          ?.textContent?.trim() ?? `missing #${id}`,
    );
}

describe('GovUKFieldsetComponent description', () => {
  async function render(): Promise<ComponentFixture<DescribedHostComponent>> {
    const fixture = TestBed.createComponent(DescribedHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  it('names its hint and its error in aria-describedby', async () => {
    const fixture = await render();
    fixture.componentInstance.errorMessage.set('Enter the town');
    fixture.detectChanges();

    expect(describingTexts(fixture)).toEqual([
      'Where the hives stand',
      'Error: Enter the town',
    ]);
  });

  it('names only its hint while no error shows', async () => {
    const fixture = await render();

    expect(describingTexts(fixture)).toEqual(['Where the hives stand']);
  });

  it('has no aria-describedby with neither hint nor error', async () => {
    const fixture = await render();
    fixture.componentInstance.hint.set(undefined);
    fixture.detectChanges();

    expect(fieldsetElement(fixture).hasAttribute('aria-describedby')).toBe(
      false,
    );
  });

  it('gives two fieldsets on a page different hint ids', () => {
    @Component({
      imports: [GovUKFieldsetComponent],
      changeDetection: ChangeDetectionStrategy.OnPush,
      template: `
        <ngx-govuk-fieldset legend="One" hint="Hint" errorMessage="Error" />
        <ngx-govuk-fieldset legend="Two" hint="Hint" errorMessage="Error" />
      `,
    })
    class TwoFieldsetsHostComponent {}
    const fixture = TestBed.createComponent(TwoFieldsetsHostComponent);
    fixture.detectChanges();

    const ids = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('[id]'),
      (el) => el.id,
    );
    expect(ids.length).toBe(4);
    expect(new Set(ids).size).toBe(4);
  });

  it('gives the controls inside it its hint and error as their field context', async () => {
    const fixture = await render();
    fixture.componentInstance.errorMessage.set('Enter the town');
    fixture.detectChanges();

    const input: HTMLInputElement =
      fixture.nativeElement.querySelector('#apiary-town');
    expect(input.getAttribute('aria-describedby')).toBe(
      fieldsetElement(fixture).getAttribute('aria-describedby'),
    );
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });

  it('puts the role it is given on the fieldset element only', async () => {
    const fixture = await render();
    fixture.componentInstance.role.set('group');
    fixture.detectChanges();

    expect(fieldsetElement(fixture).getAttribute('role')).toBe('group');
    expect(
      fixture.nativeElement
        .querySelector('ngx-govuk-fieldset')
        .hasAttribute('role'),
    ).toBe(false);
  });

  it('has no role attribute by default', async () => {
    const fixture = await render();

    expect(fieldsetElement(fixture).hasAttribute('role')).toBe(false);
  });

  it('has no axe violations when it shows a hint and an error', async () => {
    const fixture = await render();
    fixture.componentInstance.errorMessage.set('Enter the town');
    fixture.detectChanges();

    await expectNoAxeViolations(fixture.nativeElement);
  });

  describe('without Zone.js', () => {
    it('adds the error to the description when one is set', async () => {
      const fixture = await createZonelessFixture(DescribedHostComponent);
      fixture.componentInstance.errorMessage.set('Enter the town');
      await fixture.whenStable();

      expect(describingTexts(fixture)).toEqual([
        'Where the hives stand',
        'Error: Enter the town',
      ]);
      expect(
        fixture.nativeElement.querySelector('.govuk-form-group').classList,
      ).toContain('govuk-form-group--error');
    });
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
    <ngx-govuk-fieldset legend="Address" [errorMessage]="errorMessage">
      <ngx-govuk-form-group label="Building and street" labelFor="street">
        <input class="govuk-input" id="street" />
      </ngx-govuk-form-group>
      <ngx-govuk-form-group label="Town or city" labelFor="town">
        <input class="govuk-input" id="town" />
      </ngx-govuk-form-group>
      <ngx-govuk-form-group label="Postcode" labelFor="postcode">
        <input class="govuk-input" id="postcode" />
      </ngx-govuk-form-group>
    </ngx-govuk-fieldset>
  `,
  imports: [GovUKFieldsetComponent, GovUKFormGroupComponent],
})
class AddressHostComponent {
  errorMessage = '';
}

describe('GovUKFieldsetComponent spacing', () => {
  function render(errorMessage = '') {
    const fixture = TestBed.createComponent(AddressHostComponent);
    fixture.componentInstance.errorMessage = errorMessage;
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const fieldsetHost = root.querySelector(
      'ngx-govuk-fieldset',
    ) as HTMLElement;
    const nestedGroups = Array.from(
      root.querySelectorAll<HTMLElement>('fieldset .govuk-form-group'),
    );
    return { root, fieldsetHost, nestedGroups };
  }

  it('lets only the last form group inside it lose its bottom margin', () => {
    const { nestedGroups } = render();

    expect(nestedGroups).toHaveLength(3);
    expect(nestedGroups.map((g) => g.matches(LAST_NESTED_FORM_GROUP))).toEqual([
      false,
      false,
      true,
    ]);
  });

  it('is its own form group, shown as a block so that its bottom margin applies', () => {
    const { fieldsetHost } = render();

    expect(fieldsetHost.classList).toContain('govuk-form-group');
    expect(fieldsetHost.classList).toContain('govuk-!-display-block');
    expect(fieldsetHost.firstElementChild?.tagName).toBe('FIELDSET');
  });

  it('puts the error state on the form group it is', () => {
    expect(render().fieldsetHost.classList).not.toContain(
      'govuk-form-group--error',
    );
    expect(render('Enter the address').fieldsetHost.classList).toContain(
      'govuk-form-group--error',
    );
  });

  it('has no axe violations with form groups inside it', async () => {
    await expectNoAxeViolations(render('Enter the address').root);
  });
});
