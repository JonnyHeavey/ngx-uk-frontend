import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { expectNoAxeViolations } from '../../../src/testing/axe';
import { GovUKInsetTextComponent } from './inset-text.component';

describe('InsetTextComponent', () => {
  let component: GovUKInsetTextComponent;
  let fixture: ComponentFixture<GovUKInsetTextComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GovUKInsetTextComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GovUKInsetTextComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render inset text with default class', () => {
    const insetTextElement =
      fixture.nativeElement.querySelector('.govuk-inset-text');
    expect(insetTextElement).toBeTruthy();
    expect(
      insetTextElement.classList.contains('govuk-inset-text'),
    ).toBeTruthy();
  });

  it('should render content inside inset text', () => {
    const testContent = 'Test inset text content';
    const element = fixture.nativeElement.querySelector('.govuk-inset-text');
    element.textContent = testContent;
    fixture.detectChanges();

    expect(element.textContent).toBe(testContent);
  });
});

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <ngx-govuk-inset-text
      >It can take up to 8 weeks to process.</ngx-govuk-inset-text
    >
  `,
  imports: [GovUKInsetTextComponent],
})
class AccessibleHostComponent {}

describe('GovUKInsetTextComponent accessibility', () => {
  it('has no axe violations', async () => {
    await TestBed.configureTestingModule({
      imports: [AccessibleHostComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(AccessibleHostComponent);
    fixture.detectChanges();

    await expectNoAxeViolations(fixture.nativeElement);
  });
});
