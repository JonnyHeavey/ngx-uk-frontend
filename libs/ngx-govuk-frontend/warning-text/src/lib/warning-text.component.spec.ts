import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { expectNoAxeViolations } from '../../../src/testing/axe';
import { GovUKWarningTextComponent } from './warning-text.component';

describe('GovUKWarningTextComponent', () => {
  let component: GovUKWarningTextComponent;
  let fixture: ComponentFixture<GovUKWarningTextComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GovUKWarningTextComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GovUKWarningTextComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should render warning text with default class', () => {
    fixture.detectChanges();
    const warningElement = fixture.nativeElement.querySelector(
      '.govuk-warning-text',
    );
    expect(warningElement).toBeTruthy();
  });

  it('should render warning text content', () => {
    const content = 'Test Warning Content';
    const element = fixture.nativeElement.querySelector(
      '.govuk-warning-text__text',
    );
    element.textContent = content;
    fixture.detectChanges();

    expect(element.textContent).toBe(content);
  });
});

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <ngx-govuk-warning-text
      >You can be fined up to 5,000 pounds.</ngx-govuk-warning-text
    >
  `,
  imports: [GovUKWarningTextComponent],
})
class AccessibleHostComponent {}

describe('GovUKWarningTextComponent accessibility', () => {
  it('has no axe violations', async () => {
    await TestBed.configureTestingModule({
      imports: [AccessibleHostComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(AccessibleHostComponent);
    fixture.detectChanges();

    await expectNoAxeViolations(fixture.nativeElement);
  });
});
