import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  viewChild,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NotificationPanelDirective } from '../index';

/** Puts the selectorless base directive in a template; the provider lets a query for the base class find it. */
@Directive({
  selector: '[libNotificationPanel]',
  providers: [
    {
      provide: NotificationPanelDirective,
      useExisting: TestNotificationPanelDirective,
    },
  ],
})
class TestNotificationPanelDirective extends NotificationPanelDirective {}

@Component({
  imports: [TestNotificationPanelDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<div libNotificationPanel title="Application complete"></div>',
})
class HostComponent {
  panel = viewChild.required(NotificationPanelDirective);
}

describe('NotificationPanelDirective', () => {
  it('reads the required title', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.panel().title()).toBe(
      'Application complete',
    );
  });
});
