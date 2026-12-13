import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { expectNoAxeViolations } from '../../../src/testing/axe';
import { GovUKHeaderComponent } from './header.component';

describe('GovUKHeaderComponent', () => {
  let component: GovUKHeaderComponent;
  let fixture: ComponentFixture<GovUKHeaderComponent>;

  function logoLink(): HTMLAnchorElement {
    return (fixture.nativeElement as HTMLElement).querySelector(
      'a.govuk-header__link--homepage',
    ) as HTMLAnchorElement;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GovUKHeaderComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(GovUKHeaderComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('logoLink', '/');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render header with default class', () => {
    const headerElement = fixture.nativeElement.querySelector('.govuk-header');
    expect(headerElement).toBeTruthy();
    expect(headerElement.classList.contains('govuk-header')).toBeTruthy();
  });

  it('should render GOV.UK logo', () => {
    const logoElement = fixture.nativeElement.querySelector(
      '.govuk-header__logotype',
    );
    expect(logoElement).toBeTruthy();
    expect(logoElement.getAttribute('aria-label')).toBe('GOV.UK');
  });

  it('links the logo to the logoLink address', () => {
    expect(logoLink().getAttribute('href')).toBe('/');

    fixture.componentRef.setInput('logoLink', 'https://www.gov.uk/');
    fixture.detectChanges();

    expect(logoLink().getAttribute('href')).toBe('https://www.gov.uk/');
  });

  it('should not render service name when appName is not provided', () => {
    const serviceNameElement = fixture.nativeElement.querySelector(
      '.govuk-header__service-name',
    );
    expect(serviceNameElement).toBeFalsy();
  });

  it('should render service name when appName is provided', () => {
    const testAppName = 'Test Service';
    fixture.componentRef.setInput('appName', testAppName);
    fixture.detectChanges();

    const serviceNameElement = fixture.nativeElement.querySelector(
      '.govuk-header__service-name',
    );
    expect(serviceNameElement).toBeTruthy();
    expect(serviceNameElement.textContent.trim()).toBe(testAppName);
  });

  it('should set router link when appLink is provided', () => {
    const testAppName = 'Test Service';
    const testAppLink = '/test-link';
    fixture.componentRef.setInput('appName', testAppName);
    fixture.componentRef.setInput('appLink', testAppLink);
    fixture.detectChanges();

    const serviceNameElement = fixture.nativeElement.querySelector(
      '.govuk-header__service-name',
    );
    expect(serviceNameElement.getAttribute('href')).toBe('/test-link');
  });

  it('should not set router link when appLink is not provided', () => {
    const testAppName = 'Test Service';
    fixture.componentRef.setInput('appName', testAppName);
    fixture.detectChanges();

    const serviceNameElement = fixture.nativeElement.querySelector(
      '.govuk-header__service-name',
    );
    expect(serviceNameElement.getAttribute('href')).toBe('/');
  });

  it('has no accessibility violations', async () => {
    fixture.componentRef.setInput('appName', 'Test Service');
    fixture.detectChanges();

    await expectNoAxeViolations(fixture.nativeElement);
  });
});
