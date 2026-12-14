import { ChangeDetectionStrategy, Component, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ButtonDirective } from '../index';

@Component({
  selector: 'test-button',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
})
class TestButtonComponent extends ButtonDirective {}

@Component({
  imports: [TestButtonComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <test-button #plain />
    <test-button #bare disabled />
    <test-button #off [disabled]="false" />
    <test-button #strTrue disabled="true" />
    <test-button #strFalse disabled="false" />
  `,
})
class HostComponent {
  plain = viewChild.required<TestButtonComponent>('plain');
  bare = viewChild.required<TestButtonComponent>('bare');
  off = viewChild.required<TestButtonComponent>('off');
  strTrue = viewChild.required<TestButtonComponent>('strTrue');
  strFalse = viewChild.required<TestButtonComponent>('strFalse');
}

describe('ButtonDirective', () => {
  let host: HostComponent;

  beforeEach(() => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    host = fixture.componentInstance;
  });

  it('is enabled by default', () => {
    expect(host.plain().disabled()).toBe(false);
  });

  it('is disabled by the bare attribute', () => {
    expect(host.bare().disabled()).toBe(true);
  });

  it('stays enabled when bound to false', () => {
    expect(host.off().disabled()).toBe(false);
  });

  it('reads the string "true" as disabled and "false" as enabled', () => {
    expect(host.strTrue().disabled()).toBe(true);
    expect(host.strFalse().disabled()).toBe(false);
  });
});
