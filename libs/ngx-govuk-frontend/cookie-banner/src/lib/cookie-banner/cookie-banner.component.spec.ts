import { ComponentFixture, TestBed } from '@angular/core/testing';
import { expectNoAxeViolations } from '../../../../src/testing/axe';
import { GovUKCookieBannerComponent } from './cookie-banner.component';

describe('CookieBannerComponent', () => {
  let component: GovUKCookieBannerComponent;
  let fixture: ComponentFixture<GovUKCookieBannerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GovUKCookieBannerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GovUKCookieBannerComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('appName', 'test service');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render cookie banner with default class', () => {
    const bannerElement = fixture.nativeElement.querySelector(
      '.govuk-cookie-banner',
    );
    expect(bannerElement).toBeTruthy();
    expect(
      bannerElement.classList.contains('govuk-cookie-banner'),
    ).toBeTruthy();
  });

  it('should render cookie banner with role="region"', () => {
    const bannerElement = fixture.nativeElement.querySelector(
      '.govuk-cookie-banner',
    );
    expect(bannerElement.getAttribute('role')).toBe('region');
  });

  it('should render cookie banner with aria-label', () => {
    const bannerElement = fixture.nativeElement.querySelector(
      '.govuk-cookie-banner',
    );
    expect(bannerElement.getAttribute('aria-label')).toBe(
      'Cookies on test service',
    );
  });

  it('should project content correctly', () => {
    const testContent = '<div>Test Content</div>';
    fixture.nativeElement.innerHTML = testContent;
    fixture.detectChanges();

    const contentElement = fixture.nativeElement.querySelector('div');
    expect(contentElement).toBeTruthy();
    expect(contentElement.textContent).toBe('Test Content');
  });

  describe('actions', () => {
    const actions = (): HTMLElement[] =>
      Array.from(
        fixture.nativeElement.querySelectorAll('button, a'),
      ) as HTMLElement[];

    it('renders three actions, each a button or a link with an address', () => {
      expect(actions().map((a) => a.textContent?.trim())).toEqual([
        'Accept analytics cookies',
        'Reject analytics cookies',
        'View cookies',
      ]);
      for (const action of actions()) {
        const hasAddress =
          action.tagName === 'A'
            ? !!action.getAttribute('href') &&
              !action.getAttribute('href')?.startsWith('javascript:')
            : true;
        expect(action.tagName === 'BUTTON' || hasAddress).toBe(true);
        expect(hasAddress).toBe(true);
      }
    });

    it('gives the buttons type="button" so they never submit an enclosing form', () => {
      const buttons: HTMLButtonElement[] = Array.from(
        fixture.nativeElement.querySelectorAll('button'),
      );
      expect(buttons).toHaveLength(2);
      for (const button of buttons) {
        expect(button.getAttribute('type')).toBe('button');
      }
    });

    it('keeps every action in the tab order', () => {
      for (const action of actions()) {
        expect(action.tabIndex).toBeGreaterThanOrEqual(0);
        expect((action as HTMLButtonElement).disabled).not.toBe(true);
      }
    });

    it('puts no click handler on an element that is not a button or a link', () => {
      const clickable = Array.from<HTMLElement>(
        fixture.nativeElement.querySelectorAll('*'),
      ).filter((el) => !['BUTTON', 'A'].includes(el.tagName));
      const component = fixture.componentInstance;
      const spies = [
        jest.spyOn(component.accept, 'emit'),
        jest.spyOn(component.reject, 'emit'),
        jest.spyOn(component.view, 'emit'),
      ];
      for (const el of clickable) {
        if (el.tagName === 'NGX-GOVUK-BUTTON') continue;
        el.click();
      }
      // Clicks on the host elements of the buttons bubble to their own
      // handlers; every other element must do nothing.
      expect(spies.map((s) => s.mock.calls.length)).toEqual([0, 0, 0]);
    });

    it('emits accept once for one activation of the accept button', () => {
      const spy = jest.spyOn(fixture.componentInstance.accept, 'emit');
      actions()[0].click();
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('emits reject once for one activation of the reject button', () => {
      const spy = jest.spyOn(fixture.componentInstance.reject, 'emit');
      actions()[1].click();
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('emits view once for one activation of the link', () => {
      const spy = jest.spyOn(fixture.componentInstance.view, 'emit');
      actions()[2].click();
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('links to /cookies by default and to the viewHref the consumer sets', () => {
      expect(actions()[2].getAttribute('href')).toBe('/cookies');
      fixture.componentRef.setInput('viewHref', '/privacy/cookies');
      fixture.detectChanges();
      expect(actions()[2].getAttribute('href')).toBe('/privacy/cookies');
    });
  });

  it('has no axe violations', async () => {
    await expectNoAxeViolations(fixture.nativeElement);
  });
});
