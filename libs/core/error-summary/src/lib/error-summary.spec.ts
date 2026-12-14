import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  viewChild,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ErrorSummaryDirective, ErrorSummaryItemDirective } from '../index';

/** Puts the selectorless base directive in a template; the provider lets a query for the base class find it. */
@Directive({
  selector: '[libErrorSummary]',
  providers: [
    { provide: ErrorSummaryDirective, useExisting: TestErrorSummaryDirective },
  ],
})
class TestErrorSummaryDirective extends ErrorSummaryDirective {}

/** Puts the selectorless base directive in a template; the provider lets a query for the base class find it. */
@Directive({
  selector: 'error-summary-item',
  providers: [
    {
      provide: ErrorSummaryItemDirective,
      useExisting: TestErrorSummaryItemDirective,
    },
  ],
})
class TestErrorSummaryItemDirective extends ErrorSummaryItemDirective {}

@Component({
  imports: [TestErrorSummaryDirective, TestErrorSummaryItemDirective],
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
  imports: [TestErrorSummaryDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<div libErrorSummary></div>',
})
class DefaultHostComponent {
  summary = viewChild.required(ErrorSummaryDirective);
}

@Component({
  imports: [TestErrorSummaryDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<div libErrorSummary><p id="inner" tabindex="-1"></p></div>',
})
class InnerTargetHostComponent {}

@Component({
  imports: [TestErrorSummaryDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<div libErrorSummary id="own" tabindex="-1"></div>',
})
class HostTargetHostComponent {}

describe('ErrorSummaryDirective', () => {
  it('focuses the descendant that carries tabindex -1', () => {
    const fixture = TestBed.createComponent(InnerTargetHostComponent);
    fixture.detectChanges();
    expect(document.activeElement?.id).toBe('inner');
  });

  it('focuses its own element when no descendant carries tabindex -1', () => {
    const fixture = TestBed.createComponent(HostTargetHostComponent);
    fixture.detectChanges();
    expect(document.activeElement?.id).toBe('own');
  });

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
