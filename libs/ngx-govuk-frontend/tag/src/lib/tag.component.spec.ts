import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { expectNoAxeViolations } from '../../../src/testing/axe';
import { GovUKTagComponent } from './tag.component';

describe('GovUKTagComponent', () => {
  let component: GovUKTagComponent;
  let fixture: ComponentFixture<GovUKTagComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GovUKTagComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GovUKTagComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should render tag with default class', () => {
    fixture.detectChanges();
    const tagElement = fixture.nativeElement.querySelector('.govuk-tag');
    expect(tagElement).toBeTruthy();
  });

  it('should render tag with extra classes when provided', () => {
    const extraClasses = 'extra-class-1 extra-class-2';
    fixture.componentRef.setInput('extraClasses', extraClasses);
    fixture.detectChanges();

    const tagElement = fixture.nativeElement.querySelector('.govuk-tag');
    expect(tagElement.classList.contains('extra-class-1')).toBeTruthy();
    expect(tagElement.classList.contains('extra-class-2')).toBeTruthy();
  });

  it('should emit no undefined class when extraClasses is unset', () => {
    fixture.detectChanges();

    const tagElement = fixture.nativeElement.querySelector('.govuk-tag');
    expect(tagElement.className).toBe('govuk-tag govuk-tag--blue');
  });

  it('should emit no undefined class for a colour outside GovUKTagColor', () => {
    fixture.componentRef.setInput('color', 'unknown');
    fixture.detectChanges();

    const tagElement = fixture.nativeElement.querySelector('.govuk-tag');
    expect(tagElement.className).toBe('govuk-tag');
  });

  it('should render tag content', () => {
    const content = 'Test Content';
    const element = fixture.nativeElement.querySelector('.govuk-tag');
    element.textContent = content;
    fixture.detectChanges();

    expect(element.textContent).toBe(content);
  });

  it('should update extra classes when input changes', () => {
    const initialClasses = 'initial-class';
    const updatedClasses = 'updated-class';

    fixture.componentRef.setInput('extraClasses', initialClasses);
    fixture.detectChanges();

    const tagElement = fixture.nativeElement.querySelector('.govuk-tag');
    expect(tagElement.classList.contains('initial-class')).toBeTruthy();

    fixture.componentRef.setInput('extraClasses', updatedClasses);
    fixture.detectChanges();

    expect(tagElement.classList.contains('updated-class')).toBeTruthy();
    expect(tagElement.classList.contains('initial-class')).toBeFalsy();
  });
});

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  template: ` <ngx-govuk-tag>Active</ngx-govuk-tag> `,
  imports: [GovUKTagComponent],
})
class AccessibleHostComponent {}

describe('GovUKTagComponent accessibility', () => {
  it('has no axe violations', async () => {
    await TestBed.configureTestingModule({
      imports: [AccessibleHostComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(AccessibleHostComponent);
    fixture.detectChanges();

    await expectNoAxeViolations(fixture.nativeElement);
  });
});
