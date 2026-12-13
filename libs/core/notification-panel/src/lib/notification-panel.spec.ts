import { ChangeDetectionStrategy, Component, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NotificationPanelDirective } from '../index';

@Component({
  imports: [NotificationPanelDirective],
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
