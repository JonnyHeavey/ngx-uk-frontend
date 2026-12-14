import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { expectNoAxeViolations } from '../../../src/testing/axe';
import { GovUKBackLinkComponent } from './back-link.component';

describe('BackLinkComponent', () => {
  let component: GovUKBackLinkComponent;
  let fixture: ComponentFixture<GovUKBackLinkComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GovUKBackLinkComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(GovUKBackLinkComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('link', '/back');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render back link with default class', () => {
    const linkElement = fixture.nativeElement.querySelector('a');
    expect(linkElement).toBeTruthy();
    expect(linkElement.classList.contains('govuk-back-link')).toBeTruthy();
  });

  it('should render with default "Back" text', () => {
    const linkElement = fixture.nativeElement.querySelector('a');
    expect(linkElement.textContent.trim()).toBe('Back');
  });
});

describe('GovUKBackLinkComponent accessibility', () => {
  it('has no axe violations', async () => {
    await TestBed.configureTestingModule({
      imports: [GovUKBackLinkComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(GovUKBackLinkComponent);
    fixture.componentRef.setInput('link', '/back');
    fixture.detectChanges();

    await expectNoAxeViolations(fixture.nativeElement);
  });

  it('adds the inverse class when inverse is set', async () => {
    await TestBed.configureTestingModule({
      imports: [GovUKBackLinkComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(GovUKBackLinkComponent);
    fixture.componentRef.setInput('link', '/back');
    fixture.componentRef.setInput('inverse', true);
    fixture.detectChanges();

    expect(
      fixture.nativeElement
        .querySelector('a')
        .classList.contains('govuk-back-link--inverse'),
    ).toBe(true);
  });
});
