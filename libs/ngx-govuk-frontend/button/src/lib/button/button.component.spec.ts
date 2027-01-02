import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, RouterLink, provideRouter } from '@angular/router';
import { expectNoAxeViolations } from '../../../../src/testing/axe';
import { GovUKButtonComponent } from './button.component';

describe('ButtonComponent', () => {
  let component: GovUKButtonComponent;
  let fixture: ComponentFixture<GovUKButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GovUKButtonComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(GovUKButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render button with default class', () => {
    const buttonElement = fixture.nativeElement.querySelector('button');
    expect(buttonElement).toBeTruthy();
    expect(buttonElement.classList.contains('govuk-button')).toBeTruthy();
  });

  it('should add secondary class when color is secondary', () => {
    fixture.componentRef.setInput('color', 'secondary');
    fixture.detectChanges();
    const buttonElement = fixture.nativeElement.querySelector('button');
    expect(
      buttonElement.classList.contains('govuk-button--secondary'),
    ).toBeTruthy();
  });

  it('should add warning class when color is warning', () => {
    fixture.componentRef.setInput('color', 'warning');
    fixture.detectChanges();
    const buttonElement = fixture.nativeElement.querySelector('button');
    expect(
      buttonElement.classList.contains('govuk-button--warning'),
    ).toBeTruthy();
  });

  it('should add inverse class when color is inverse', () => {
    fixture.componentRef.setInput('color', 'inverse');
    fixture.detectChanges();
    const buttonElement = fixture.nativeElement.querySelector('button');
    expect(
      buttonElement.classList.contains('govuk-button--inverse'),
    ).toBeTruthy();
  });

  it('should set disabled attribute when disabled is true', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    const buttonElement = fixture.nativeElement.querySelector('button');
    expect(buttonElement.disabled).toBeTruthy();
  });

  it('should show start icon when start is true', () => {
    fixture.componentRef.setInput('start', true);
    fixture.detectChanges();
    const iconElement = fixture.nativeElement.querySelector(
      '.govuk-button__start-icon',
    );
    expect(iconElement).toBeTruthy();
  });

  it('styles a start button with govuk-button--start, as the reference does', () => {
    fixture.componentRef.setInput('start', true);
    fixture.detectChanges();
    const buttonElement: HTMLButtonElement =
      fixture.nativeElement.querySelector('button');
    expect(buttonElement.classList).toContain('govuk-button');
    expect(buttonElement.classList).toContain('govuk-button--start');
  });

  it('keeps the start modifier alongside a colour modifier', () => {
    fixture.componentRef.setInput('start', true);
    fixture.componentRef.setInput('color', 'secondary');
    fixture.detectChanges();
    const buttonElement: HTMLButtonElement =
      fixture.nativeElement.querySelector('button');
    expect(buttonElement.classList).toContain('govuk-button--start');
    expect(buttonElement.classList).toContain('govuk-button--secondary');
  });

  it('does not style a plain button as a start button', () => {
    const buttonElement: HTMLButtonElement =
      fixture.nativeElement.querySelector('button');
    expect(buttonElement.classList).not.toContain('govuk-button--start');
  });

  it('should not show start icon when start is false', () => {
    fixture.componentRef.setInput('start', false);
    fixture.detectChanges();
    const iconElement = fixture.nativeElement.querySelector(
      '.govuk-button__start-icon',
    );
    expect(iconElement).toBeFalsy();
  });

  describe('type', () => {
    it('submits by default, as the reference macro does', () => {
      const buttonElement: HTMLButtonElement =
        fixture.nativeElement.querySelector('button');
      expect(buttonElement.getAttribute('type')).toBe('submit');
    });

    it.each(['button', 'reset'] as const)('renders type="%s"', (type) => {
      fixture.componentRef.setInput('type', type);
      fixture.detectChanges();
      const buttonElement: HTMLButtonElement =
        fixture.nativeElement.querySelector('button');
      expect(buttonElement.getAttribute('type')).toBe(type);
    });

    it('carries the govuk-button module marker', () => {
      const buttonElement: HTMLButtonElement =
        fixture.nativeElement.querySelector('button');
      expect(buttonElement.getAttribute('data-module')).toBe('govuk-button');
    });
  });

  describe('as a link', () => {
    const link = (): HTMLAnchorElement =>
      fixture.nativeElement.querySelector('a');

    it('renders a button, not a link, without an href or link input', () => {
      expect(link()).toBeNull();
    });

    it('renders the reference link markup for an href', () => {
      fixture.componentRef.setInput('href', '/apply');
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('button')).toBeNull();
      expect(link().getAttribute('href')).toBe('/apply');
      expect(link().getAttribute('role')).toBe('button');
      expect(link().getAttribute('draggable')).toBe('false');
      expect(link().getAttribute('data-module')).toBe('govuk-button');
      expect(link().classList).toContain('govuk-button');
      expect(link().hasAttribute('type')).toBe(false);
    });

    it('applies colour modifiers to the link', () => {
      fixture.componentRef.setInput('href', '/apply');
      fixture.componentRef.setInput('color', 'secondary');
      fixture.detectChanges();

      expect(link().classList).toContain('govuk-button--secondary');
    });

    it('renders the start modifier and arrow icon on a start link', () => {
      fixture.componentRef.setInput('href', '/apply');
      fixture.componentRef.setInput('start', true);
      fixture.detectChanges();

      expect(link().classList).toContain('govuk-button--start');
      const icon = link().querySelector('svg.govuk-button__start-icon');
      expect(icon?.getAttribute('aria-hidden')).toBe('true');
      expect(icon?.getAttribute('focusable')).toBe('false');
    });

    it('omits the arrow icon on a link that is not a start button', () => {
      fixture.componentRef.setInput('href', '/apply');
      fixture.detectChanges();

      expect(link().querySelector('svg')).toBeNull();
    });

    it('renders the router href for a link', () => {
      fixture.componentRef.setInput('link', '/apply');
      fixture.detectChanges();

      expect(link().getAttribute('href')).toBe('/apply');
      expect(link().getAttribute('role')).toBe('button');
    });

    it('treats a null link as unset and renders the href link', () => {
      fixture.componentRef.setInput('link', null);
      fixture.componentRef.setInput('href', '/apply');
      fixture.detectChanges();

      expect(link().getAttribute('href')).toBe('/apply');
    });

    it('treats a null link as unset and renders a button without href', () => {
      fixture.componentRef.setInput('link', null);
      fixture.detectChanges();

      expect(link()).toBeNull();
      expect(fixture.nativeElement.querySelector('button')).not.toBeNull();
    });

    it('treats an empty link as unset, as summary list and task list links do', () => {
      fixture.componentRef.setInput('link', '');
      fixture.componentRef.setInput('href', '/apply');
      fixture.detectChanges();

      expect(link().getAttribute('href')).toBe('/apply');
    });

    it('lets link win over href when both are set', () => {
      fixture.componentRef.setInput('link', '/in-app');
      fixture.componentRef.setInput('href', '/apply');
      fixture.detectChanges();

      expect(link().getAttribute('href')).toBe('/in-app');
    });

    it('navigates in the app when a router link is clicked', async () => {
      const router = TestBed.inject(Router);
      const navigate = jest
        .spyOn(router, 'navigateByUrl')
        .mockResolvedValue(true);
      fixture.componentRef.setInput('link', '/apply');
      fixture.detectChanges();

      link().click();

      expect(navigate).toHaveBeenCalledTimes(1);
      expect(navigate.mock.calls[0][0].toString()).toBe('/apply');
    });

    it('activates on Space, as the reference button module does', () => {
      fixture.componentRef.setInput('href', '#start');
      fixture.detectChanges();
      const clicked = jest.fn((event: Event) => event.preventDefault());
      link().addEventListener('click', clicked);

      const event = new KeyboardEvent('keydown', {
        key: ' ',
        bubbles: true,
        cancelable: true,
      });
      link().dispatchEvent(event);

      expect(clicked).toHaveBeenCalledTimes(1);
      expect(event.defaultPrevented).toBe(true);
    });

    it('does not click on other keys', () => {
      fixture.componentRef.setInput('href', '#start');
      fixture.detectChanges();
      const clicked = jest.fn((event: Event) => event.preventDefault());
      link().addEventListener('click', clicked);

      link().dispatchEvent(
        new KeyboardEvent('keydown', { key: 'a', bubbles: true }),
      );

      expect(clicked).not.toHaveBeenCalled();
    });
  });
});

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <ngx-govuk-button>Save and continue</ngx-govuk-button>
    <ngx-govuk-button color="secondary">Back</ngx-govuk-button>
    <ngx-govuk-button color="warning">Delete</ngx-govuk-button>
    <ngx-govuk-button [start]="true">Start now</ngx-govuk-button>
    <ngx-govuk-button [disabled]="true">Unavailable</ngx-govuk-button>
    <ngx-govuk-button href="/apply" [start]="true">Start now</ngx-govuk-button>
    <ngx-govuk-button link="/apply" color="secondary">
      Back to tasks
    </ngx-govuk-button>
  `,
  imports: [GovUKButtonComponent],
})
class AccessibleHostComponent {}

describe('GovUKButtonComponent accessibility', () => {
  it('has no axe violations', async () => {
    await TestBed.configureTestingModule({
      imports: [AccessibleHostComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(AccessibleHostComponent);
    fixture.detectChanges();

    await expectNoAxeViolations(fixture.nativeElement);
  });
});

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<ngx-govuk-button link="/apply">Start now</ngx-govuk-button>`,
  imports: [GovUKButtonComponent, RouterLink],
})
class RouterLinkHostComponent {}

describe('GovUKButtonComponent in a template that imports RouterLink', () => {
  it('does not make the host focusable and navigates once on a click', () => {
    TestBed.configureTestingModule({
      imports: [RouterLinkHostComponent],
      providers: [provideRouter([])],
    });
    const navigate = jest
      .spyOn(TestBed.inject(Router), 'navigateByUrl')
      .mockResolvedValue(true);
    const fixture = TestBed.createComponent(RouterLinkHostComponent);
    fixture.detectChanges();
    const host: HTMLElement =
      fixture.nativeElement.querySelector('ngx-govuk-button');

    host.querySelector<HTMLElement>('a')?.click();

    expect({
      tabindex: host.getAttribute('tabindex'),
      navigations: navigate.mock.calls.length,
    }).toEqual({ tabindex: null, navigations: 1 });
  });
});
