import { ChangeDetectionStrategy, Component, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PhaseBannerDirective } from '../index';

@Component({
  selector: 'test-phase-banner',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
})
class TestPhaseBannerComponent extends PhaseBannerDirective {}

@Component({
  imports: [TestPhaseBannerComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <test-phase-banner #plain />
    <test-phase-banner #alpha phase="alpha" />
  `,
})
class HostComponent {
  plain = viewChild.required<TestPhaseBannerComponent>('plain');
  alpha = viewChild.required<TestPhaseBannerComponent>('alpha');
}

describe('PhaseBannerDirective', () => {
  function host() {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  it('is beta by default', () => {
    expect(host().plain().phase()).toBe('beta');
  });

  it('takes the phase it is given', () => {
    expect(host().alpha().phase()).toBe('alpha');
  });
});
