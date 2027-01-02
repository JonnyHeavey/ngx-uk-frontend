import { ChangeDetectionStrategy, Component, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DetailsDirective } from '../index';

@Component({
  selector: 'test-details',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
})
class TestDetailsComponent extends DetailsDirective {}

@Component({
  imports: [TestDetailsComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<test-details [summary]="summary" />',
})
class HostComponent {
  summary = 'Help with nationality';
  details = viewChild.required(TestDetailsComponent);
}

describe('DetailsDirective', () => {
  it('reads the required summary input', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.details().summary()).toBe(
      'Help with nationality',
    );
  });

  it('follows a change of the summary', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    fixture.componentInstance.summary = 'Other help';
    fixture.detectChanges();
    expect(fixture.componentInstance.details().summary()).toBe('Other help');
  });
});
