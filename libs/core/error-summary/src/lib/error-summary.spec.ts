import { ChangeDetectionStrategy, Component, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ErrorSummaryDirective, ErrorSummaryItemDirective } from '../index';

@Component({
  imports: [ErrorSummaryDirective, ErrorSummaryItemDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div libErrorSummary [title]="title">
      <error-summary-item text="Enter your name" targetId="name" />
      @if (showSecond) {
        <error-summary-item text="Enter your age" targetId="age" />
      }
    </div>
  `,
})
class HostComponent {
  title = 'There is a problem';
  showSecond = true;
  summary = viewChild.required(ErrorSummaryDirective);
}

@Component({
  imports: [ErrorSummaryDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<div libErrorSummary></div>',
})
class DefaultHostComponent {
  summary = viewChild.required(ErrorSummaryDirective);
}

describe('ErrorSummaryDirective', () => {
  it('defaults the title to "There is a problem"', () => {
    const fixture = TestBed.createComponent(DefaultHostComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.summary().title()).toBe(
      'There is a problem',
    );
  });

  it('uses the title it is given', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.title = 'Fix these';
    fixture.detectChanges();
    expect(fixture.componentInstance.summary().title()).toBe('Fix these');
  });

  it('collects the projected items in order', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const items = fixture.componentInstance.summary().errorItems();
    expect(items.map((i) => i.text())).toEqual([
      'Enter your name',
      'Enter your age',
    ]);
    expect(items.map((i) => i.targetId())).toEqual(['name', 'age']);
  });

  it('updates the collected items when one is removed', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    fixture.componentInstance.showSecond = false;
    fixture.detectChanges();
    expect(fixture.componentInstance.summary().errorItems().length).toBe(1);
  });
});
