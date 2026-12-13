import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { expectNoAxeViolations } from '../../../src/testing/axe';
import { GovUKSkipLinkComponent } from './skip-link.component';

describe('GovUKSkipLinkComponent', () => {
  let component: GovUKSkipLinkComponent;
  let fixture: ComponentFixture<GovUKSkipLinkComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GovUKSkipLinkComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GovUKSkipLinkComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have the correct class', () => {
    const skipLinkElement = fixture.debugElement.query(By.css('a'));
    expect(skipLinkElement.nativeElement.classList).toContain(
      'govuk-skip-link',
    );
  });

  it('should have the default href value', () => {
    const skipLinkElement = fixture.debugElement.query(By.css('a'));
    expect(skipLinkElement.nativeElement.getAttribute('href')).toBe('#content');
  });

  it('should have the default content', () => {
    const skipLinkElement = fixture.debugElement.query(By.css('a'));
    expect(skipLinkElement.nativeElement.textContent.trim()).toBe(
      'Skip to main content',
    );
  });
});

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [GovUKSkipLinkComponent],
  template: `
    <ngx-govuk-skip-link [href]="target" />
    <main id="main-content">Main content</main>
    <div id="focusable-target" tabindex="0">Focusable target</div>
    <button type="button">Somewhere else</button>
  `,
})
class SkipLinkHostComponent {
  target = '#main-content';
}

describe('GovUKSkipLinkComponent activation', () => {
  let fixture: ComponentFixture<SkipLinkHostComponent>;
  const link = (): HTMLAnchorElement =>
    fixture.nativeElement.querySelector('a.govuk-skip-link');
  const main = (): HTMLElement =>
    fixture.nativeElement.querySelector('#main-content');
  const click = (init: MouseEventInit = {}): boolean =>
    link().dispatchEvent(
      new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        button: 0,
        ...init,
      }),
    );

  beforeEach(() => {
    fixture = TestBed.createComponent(SkipLinkHostComponent);
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it('stays on the page: the link does not follow its address, which resolves against the base element', () => {
    expect(click()).toBe(false);
  });

  it('moves focus to the target element', () => {
    click();
    expect(document.activeElement).toBe(main());
  });

  it('makes a target that is not focusable focusable while it has focus, then restores it', () => {
    click();
    expect(main().getAttribute('tabindex')).toBe('-1');
    expect(main().classList).toContain('govuk-skip-link-focused-element');

    fixture.nativeElement.querySelector('button').focus();

    expect(main().hasAttribute('tabindex')).toBe(false);
    expect(main().classList).not.toContain('govuk-skip-link-focused-element');
  });

  it('keeps the tabindex of a target that already has one', () => {
    fixture.componentInstance.target = '#focusable-target';
    fixture.detectChanges();
    const target: HTMLElement =
      fixture.nativeElement.querySelector('#focusable-target');

    click();
    expect(document.activeElement).toBe(target);
    fixture.nativeElement.querySelector('button').focus();

    expect(target.getAttribute('tabindex')).toBe('0');
  });

  it('leaves a click with a modifier key to the browser', () => {
    expect(click({ ctrlKey: true })).toBe(true);
    expect(document.activeElement).not.toBe(main());
  });
});

describe('GovUKSkipLinkComponent with a target that is not on the page', () => {
  it('leaves the click to the browser', () => {
    const fixture = TestBed.createComponent(GovUKSkipLinkComponent);
    fixture.componentRef.setInput('href', '#nowhere');
    fixture.detectChanges();
    const anchor: HTMLAnchorElement = fixture.nativeElement.querySelector('a');

    const notPrevented = anchor.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }),
    );

    expect(notPrevented).toBe(true);
    fixture.destroy();
  });
});

describe('GovUKSkipLinkComponent accessibility', () => {
  it('has no axe violations', async () => {
    await TestBed.configureTestingModule({
      imports: [GovUKSkipLinkComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(GovUKSkipLinkComponent);
    fixture.detectChanges();

    await expectNoAxeViolations(fixture.nativeElement);
  });
});
