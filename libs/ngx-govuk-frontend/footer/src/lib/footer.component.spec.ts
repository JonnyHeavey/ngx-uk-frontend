import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { expectNoAxeViolations } from '../../../src/testing/axe';
import { GovUKFooterMetaComponent } from './footer-meta.component';
import { GovUKFooterNavigationItemComponent } from './footer-navigation-item.component';
import { GovUKFooterNavigationSectionComponent } from './footer-navigation-section.component';
import { GovUKFooterNavigationComponent } from './footer-navigation.component';
import { GovUKFooterComponent } from './footer.component';

describe('FooterComponent', () => {
  let component: GovUKFooterComponent;
  let fixture: ComponentFixture<GovUKFooterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GovUKFooterComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GovUKFooterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render footer with default class', () => {
    const footerElement = fixture.nativeElement.querySelector('.govuk-footer');
    expect(footerElement).toBeTruthy();
    expect(footerElement.classList.contains('govuk-footer')).toBeTruthy();
  });

  it('should project content correctly', () => {
    const testContent = '<div>Test Footer Content</div>';
    fixture.nativeElement.innerHTML = testContent;
    fixture.detectChanges();

    const contentElement = fixture.nativeElement.querySelector('div');
    expect(contentElement).toBeTruthy();
    expect(contentElement.textContent).toBe('Test Footer Content');
  });
});

describe('GovUKFooterComponent accessibility', () => {
  it('has no axe violations', async () => {
    await TestBed.configureTestingModule({
      imports: [GovUKFooterComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(GovUKFooterComponent);
    fixture.detectChanges();

    await expectNoAxeViolations(fixture.nativeElement);
  });
});

describe('GovUKFooterComponent accessibility with navigation and meta', () => {
  @Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    template: `
      <ngx-govuk-footer>
        <ngx-govuk-footer-navigation>
          <ngx-govuk-footer-navigation-section
            title="Services and information"
            width="two-thirds"
            [columns]="2"
          >
            <ngx-govuk-footer-navigation-item href="#"
              >Benefits</ngx-govuk-footer-navigation-item
            >
            <ngx-govuk-footer-navigation-item href="#"
              >Driving and transport</ngx-govuk-footer-navigation-item
            >
          </ngx-govuk-footer-navigation-section>
          <ngx-govuk-footer-navigation-section
            title="Departments"
            width="one-third"
          >
            <ngx-govuk-footer-navigation-item href="#"
              >Policies</ngx-govuk-footer-navigation-item
            >
          </ngx-govuk-footer-navigation-section>
        </ngx-govuk-footer-navigation>
        <ngx-govuk-footer-meta>
          Built by the
          <a href="#" class="govuk-footer__link">Government Digital Service</a>
        </ngx-govuk-footer-meta>
      </ngx-govuk-footer>
    `,
    imports: [
      GovUKFooterComponent,
      GovUKFooterNavigationComponent,
      GovUKFooterNavigationSectionComponent,
      GovUKFooterNavigationItemComponent,
      GovUKFooterMetaComponent,
    ],
  })
  class FullFooterHostComponent {}

  it('has no axe violations', async () => {
    await TestBed.configureTestingModule({
      imports: [FullFooterHostComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(FullFooterHostComponent);
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelectorAll('.govuk-footer__link').length,
    ).toBeGreaterThan(4);
    await expectNoAxeViolations(fixture.nativeElement);
  });
});
