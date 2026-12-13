import { ComponentFixture, TestBed } from '@angular/core/testing';
import { expectNoAxeViolations } from '../../../../src/testing/axe';
import { GovUKCookieConfirmationComponent } from './cookie-confirmation.component';

describe('CookieConfirmationComponent', () => {
  let component: GovUKCookieConfirmationComponent;
  let fixture: ComponentFixture<GovUKCookieConfirmationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GovUKCookieConfirmationComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GovUKCookieConfirmationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render cookie confirmation banner with default class', () => {
    const bannerElement = fixture.nativeElement.querySelector(
      '.govuk-cookie-banner',
    );
    expect(bannerElement).toBeTruthy();
    expect(
      bannerElement.classList.contains('govuk-cookie-banner'),
    ).toBeTruthy();
  });

  it('should render cookie confirmation banner with role="region"', () => {
    const bannerElement = fixture.nativeElement.querySelector(
      '.govuk-cookie-banner',
    );
    expect(bannerElement.getAttribute('role')).toBe('region');
  });

  it('should render cookie confirmation banner with aria-label', () => {
    const bannerElement = fixture.nativeElement.querySelector(
      '.govuk-cookie-banner',
    );
    expect(bannerElement.getAttribute('aria-label')).toBe(
      'Cookies on [name of service]',
    );
  });

  it('should display acceptance message when cookies are accepted', () => {
    const messageElement = fixture.nativeElement.querySelector('.govuk-body');
    expect(messageElement.textContent.trim()).toBe(
      "You've accepted additional cookies. You can change your cookie settings at any time.",
    );
  });

  it('should emit hide event when hide button is clicked', () => {
    const hideSpy = jest.spyOn(component.hide, 'emit');
    const hideButton = fixture.nativeElement.querySelector('button');

    hideButton.click();
    expect(hideSpy).toHaveBeenCalled();
  });

  describe('actions', () => {
    const actions = (): HTMLElement[] =>
      Array.from(
        fixture.nativeElement.querySelectorAll('button, a'),
      ) as HTMLElement[];

    it('renders the settings link and the hide button', () => {
      expect(actions().map((a) => a.textContent?.trim())).toEqual([
        'change your cookie settings',
        'Hide cookie message',
      ]);
    });

    it('gives the settings link an address and keeps both actions in the tab order', () => {
      const [link, button] = actions();
      expect(link.tagName).toBe('A');
      expect(link.getAttribute('href')).toBe('/cookies');
      expect(button.tagName).toBe('BUTTON');
      for (const action of actions()) {
        expect(action.tabIndex).toBeGreaterThanOrEqual(0);
      }
    });

    it('emits changeSettings once for one activation of the link', () => {
      const spy = jest.spyOn(fixture.componentInstance.changeSettings, 'emit');
      actions()[0].click();
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('emits hide once for one activation of the button', () => {
      const spy = jest.spyOn(fixture.componentInstance.hide, 'emit');
      actions()[1].click();
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('links to the settingsHref the consumer sets', () => {
      fixture.componentRef.setInput('settingsHref', '/privacy/cookies');
      fixture.detectChanges();
      expect(actions()[0].getAttribute('href')).toBe('/privacy/cookies');
    });
  });

  it('has no axe violations', async () => {
    await expectNoAxeViolations(fixture.nativeElement);
  });
});
