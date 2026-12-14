import {
  ChangeDetectionStrategy,
  Component,
  signal,
  type WritableSignal,
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { expectNoAxeViolations } from '../../../src/testing/axe';
import { createZonelessFixture } from '../../../src/testing/zoneless';
import { GovUKNotificationBannerComponent } from './notification-banner.component';

describe('GovUKNotificationBannerComponent', () => {
  let component: GovUKNotificationBannerComponent;
  let fixture: ComponentFixture<GovUKNotificationBannerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GovUKNotificationBannerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GovUKNotificationBannerComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.componentRef.setInput('title', 'title');
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('titles a banner with no title "Important", as the reference does', () => {
    fixture.detectChanges();

    expect(
      fixture.nativeElement
        .querySelector('.govuk-notification-banner__title')
        .textContent.trim(),
    ).toBe('Important');
  });

  it('gives a banner with no type role="region" and no success class, and does not focus it', async () => {
    fixture.componentRef.setInput('title', 'Important');
    fixture.detectChanges();
    await fixture.whenStable();

    const banner = fixture.nativeElement.querySelector(
      '.govuk-notification-banner',
    );
    expect(banner.getAttribute('role')).toBe('region');
    expect(banner.classList).not.toContain(
      'govuk-notification-banner--success',
    );
    expect(document.activeElement).not.toBe(banner);
  });

  it('should render notification banner with title', () => {
    const testTitle = 'Important notification';
    fixture.componentRef.setInput('title', testTitle);
    fixture.detectChanges();

    const titleElement = fixture.nativeElement.querySelector(
      '.govuk-notification-banner__title',
    );
    expect(titleElement).toBeTruthy();
    expect(titleElement.textContent.trim()).toBe(testTitle);
  });

  it('should render notification banner with default class', () => {
    fixture.componentRef.setInput('title', 'Test title');
    fixture.detectChanges();

    const bannerElement = fixture.nativeElement.querySelector(
      '.govuk-notification-banner',
    );
    expect(bannerElement).toBeTruthy();
    expect(
      bannerElement.classList.contains('govuk-notification-banner'),
    ).toBeTruthy();
  });

  it('should update title when input changes', () => {
    const initialTitle = 'Initial title';
    const updatedTitle = 'Updated title';

    fixture.componentRef.setInput('title', initialTitle);
    fixture.detectChanges();

    let titleElement = fixture.nativeElement.querySelector(
      '.govuk-notification-banner__title',
    );
    expect(titleElement.textContent.trim()).toBe(initialTitle);

    fixture.componentRef.setInput('title', updatedTitle);
    fixture.detectChanges();

    titleElement = fixture.nativeElement.querySelector(
      '.govuk-notification-banner__title',
    );
    expect(titleElement.textContent.trim()).toBe(updatedTitle);
  });

  describe('ids', () => {
    function render(titles: string[], ids: (string | undefined)[] = []) {
      return titles.map((title, i) => {
        const f = TestBed.createComponent(GovUKNotificationBannerComponent);
        f.componentRef.setInput('title', title);
        if (ids[i] !== undefined) f.componentRef.setInput('titleId', ids[i]);
        f.detectChanges();
        return f;
      });
    }

    const titleOf = (f: ComponentFixture<GovUKNotificationBannerComponent>) =>
      f.nativeElement.querySelector('.govuk-notification-banner__title');
    const bannerOf = (f: ComponentFixture<GovUKNotificationBannerComponent>) =>
      f.nativeElement.querySelector('.govuk-notification-banner');

    it('gives two banners on a page different title ids', () => {
      const [a, b] = render(['One', 'Two']);
      expect(titleOf(a).id).toBeTruthy();
      expect(titleOf(a).id).not.toBe(titleOf(b).id);
    });

    it('points each banner aria-labelledby at its own title', () => {
      const [a, b] = render(['One', 'Two']);
      expect(bannerOf(a).getAttribute('aria-labelledby')).toBe(titleOf(a).id);
      expect(bannerOf(b).getAttribute('aria-labelledby')).toBe(titleOf(b).id);
      for (const [f, text] of [
        [a, 'One'],
        [b, 'Two'],
      ] as const) {
        const labelledby = bannerOf(f).getAttribute('aria-labelledby');
        expect(
          f.nativeElement.querySelector(`#${labelledby}`).textContent.trim(),
        ).toBe(text);
      }
    });

    it('uses the titleId the consumer supplies', () => {
      const [a] = render(['One'], ['my-title']);
      expect(titleOf(a).id).toBe('my-title');
      expect(bannerOf(a).getAttribute('aria-labelledby')).toBe('my-title');
    });
  });

  it('has no axe violations', async () => {
    fixture.componentRef.setInput('title', 'Important');
    fixture.detectChanges();
    await expectNoAxeViolations(fixture.nativeElement);
  });
});

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [GovUKNotificationBannerComponent],
  template: `
    <button type="button">Save</button>
    @if (shown()) {
      <ngx-govuk-notification-banner
        type="success"
        [title]="title()"
        [disableAutoFocus]="disableAutoFocus()"
      >
        <p class="govuk-notification-banner__heading">
          Your settings are saved
        </p>
      </ngx-govuk-notification-banner>
    }
  `,
})
class SuccessHostComponent {
  readonly shown = signal(false);
  readonly title: WritableSignal<string | undefined> = signal(undefined);
  readonly disableAutoFocus = signal(false);
}

describe('GovUKNotificationBannerComponent of type success', () => {
  let fixture: ComponentFixture<SuccessHostComponent>;

  beforeEach(async () => {
    fixture = await createZonelessFixture(SuccessHostComponent);
    // Each test checks where focus lands, so it starts on a control of the page.
    host().querySelector<HTMLButtonElement>('button')?.focus();
  });

  afterEach(() => fixture.destroy());

  const host = (): HTMLElement => fixture.nativeElement;
  const banner = (): HTMLElement | null =>
    host().querySelector('.govuk-notification-banner');
  const title = (): string | undefined =>
    host()
      .querySelector('.govuk-notification-banner__title')
      ?.textContent?.trim();

  async function show(): Promise<void> {
    fixture.componentInstance.shown.set(true);
    await fixture.whenStable();
  }

  it('carries the success modifier class', async () => {
    await show();

    expect(banner()?.classList).toContain('govuk-notification-banner--success');
  });

  it('has role="alert", so assistive technologies announce it', async () => {
    await show();

    expect(banner()?.getAttribute('role')).toBe('alert');
  });

  it('is titled "Success" when it has no title', async () => {
    await show();

    expect(title()).toBe('Success');
  });

  it('is titled by the title the consumer supplies', async () => {
    fixture.componentInstance.title.set('Saved');
    await show();

    expect(title()).toBe('Saved');
  });

  it('keeps its aria-labelledby pointing at its own unique title id', async () => {
    await show();

    const labelledby = banner()?.getAttribute('aria-labelledby');
    expect(labelledby).toBeTruthy();
    expect(host().querySelector(`#${labelledby}`)?.textContent?.trim()).toBe(
      'Success',
    );
  });

  it('takes focus when it appears', async () => {
    await show();

    expect(document.activeElement).toBe(banner());
  });

  it('is focusable only while it has focus, as the reference script makes it', async () => {
    await show();
    expect(banner()?.getAttribute('tabindex')).toBe('-1');

    host().querySelector<HTMLButtonElement>('button')?.focus();

    expect(banner()?.hasAttribute('tabindex')).toBe(false);
  });

  it('does not take focus when disableAutoFocus is set, and marks it as the reference markup does', async () => {
    fixture.componentInstance.disableAutoFocus.set(true);
    await show();

    expect(document.activeElement).not.toBe(banner());
    expect(banner()?.hasAttribute('tabindex')).toBe(false);
    expect(banner()?.getAttribute('data-disable-auto-focus')).toBe('true');
  });

  it('has no axe violations', async () => {
    await show();

    await expectNoAxeViolations(host());
  });
});
