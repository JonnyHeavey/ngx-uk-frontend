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
    fixture.componentRef.setInput('appName', 'test service');
    fixture.componentRef.setInput('choice', 'accepted');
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

  it('gives the hide button type="button" so it never submits an enclosing form', () => {
    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector('button');
    expect(button.getAttribute('type')).toBe('button');
  });

  describe('region name', () => {
    const region = (): HTMLElement =>
      fixture.nativeElement.querySelector('[role="region"]');

    it('names the region after the service the consumer passes', () => {
      expect(region().getAttribute('aria-label')).toBe(
        'Cookies on test service',
      );
    });

    it('follows a change to appName', () => {
      fixture.componentRef.setInput(
        'appName',
        'Apply for a beekeeping licence',
      );
      fixture.detectChanges();
      expect(region().getAttribute('aria-label')).toBe(
        'Cookies on Apply for a beekeeping licence',
      );
    });

    it('renders no placeholder text', () => {
      expect(fixture.nativeElement.outerHTML).not.toContain(
        '[name of service]',
      );
    });
  });

  describe('message', () => {
    const message = (): string =>
      fixture.nativeElement
        .querySelector('.govuk-cookie-banner__content .govuk-body')
        .textContent.replace(/\s+/g, ' ')
        .trim();

    it('says the user accepted additional cookies when the choice is accepted', () => {
      expect(message()).toBe(
        "You've accepted additional cookies. You can change your cookie settings at any time.",
      );
    });

    it('says the user rejected additional cookies when the choice is rejected', () => {
      fixture.componentRef.setInput('choice', 'rejected');
      fixture.detectChanges();
      expect(message()).toBe(
        "You've rejected additional cookies. You can change your cookie settings at any time.",
      );
    });

    it('gives the message role="alert", as the reference markup does', () => {
      const alert: HTMLElement =
        fixture.nativeElement.querySelector('[role="alert"]');
      expect(alert).not.toBeNull();
      expect(alert.classList).toContain('govuk-cookie-banner__message');
      expect(alert.textContent).toContain('additional cookies');
    });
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

  it('has no axe violations when the choice is rejected', async () => {
    fixture.componentRef.setInput('choice', 'rejected');
    fixture.detectChanges();
    await expectNoAxeViolations(fixture.nativeElement);
  });
});
