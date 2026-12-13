import { ComponentFixture, TestBed } from '@angular/core/testing';
import { expectNoAxeViolations } from '../../../src/testing/axe';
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

  it('should throw error when title is not provided', () => {
    expect(() => {
      fixture.detectChanges();
    }).toThrow();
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
