import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { expectNoAxeViolations } from '../../../../src/testing/axe';
import { GovUKButtonComponent } from './button.component';

describe('ButtonComponent', () => {
  let component: GovUKButtonComponent;
  let fixture: ComponentFixture<GovUKButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GovUKButtonComponent],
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
});

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <ngx-govuk-button>Save and continue</ngx-govuk-button>
    <ngx-govuk-button color="secondary">Back</ngx-govuk-button>
    <ngx-govuk-button color="warning">Delete</ngx-govuk-button>
    <ngx-govuk-button [start]="true">Start now</ngx-govuk-button>
    <ngx-govuk-button [disabled]="true">Unavailable</ngx-govuk-button>
  `,
  imports: [GovUKButtonComponent],
})
class AccessibleHostComponent {}

describe('GovUKButtonComponent accessibility', () => {
  it('has no axe violations', async () => {
    await TestBed.configureTestingModule({
      imports: [AccessibleHostComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(AccessibleHostComponent);
    fixture.detectChanges();

    await expectNoAxeViolations(fixture.nativeElement);
  });
});
