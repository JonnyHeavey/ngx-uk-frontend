import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { expectNoAxeViolations } from '../../../src/testing/axe';
import { GovUKFooterLinkComponent } from './footer-link.component';
import { GovUKFooterLinksComponent } from './footer-links.component';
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

describe('GovUKFooterNavigationSectionComponent links', () => {
  @Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
      GovUKFooterNavigationComponent,
      GovUKFooterNavigationSectionComponent,
      GovUKFooterNavigationItemComponent,
    ],
    template: `
      <ngx-govuk-footer-navigation>
        <ngx-govuk-footer-navigation-section title="Services">
          <ngx-govuk-footer-navigation-item href="/benefits"
            >Benefits</ngx-govuk-footer-navigation-item
          >
        </ngx-govuk-footer-navigation-section>
      </ngx-govuk-footer-navigation>
    `,
  })
  class NavigationHostComponent {}

  it('renders each navigation item as a link to its address', () => {
    const fixture = TestBed.createComponent(NavigationHostComponent);
    fixture.detectChanges();
    const link: HTMLAnchorElement = fixture.nativeElement.querySelector(
      '.govuk-footer__list-item a.govuk-footer__link',
    );

    expect(link.getAttribute('href')).toBe('/benefits');
    expect(link.textContent?.trim()).toBe('Benefits');
  });
});

describe('GovUKFooterLinksComponent', () => {
  @Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    template: `
      <ngx-govuk-footer>
        <ngx-govuk-footer-links>
          <ngx-govuk-footer-link [href]="helpHref">Help</ngx-govuk-footer-link>
          <ngx-govuk-footer-link href="/cookies">Cookies</ngx-govuk-footer-link>
          <ngx-govuk-footer-link
            ><span lang="cy">Cymraeg</span></ngx-govuk-footer-link
          >
        </ngx-govuk-footer-links>
        <ngx-govuk-footer-meta>
          Built by the
          <a href="#" class="govuk-footer__link">Government Digital Service</a>
        </ngx-govuk-footer-meta>
      </ngx-govuk-footer>
    `,
    imports: [
      GovUKFooterComponent,
      GovUKFooterLinksComponent,
      GovUKFooterLinkComponent,
      GovUKFooterMetaComponent,
    ],
  })
  class FooterLinksHostComponent {
    helpHref = '/help';
  }

  let fixture: ComponentFixture<FooterLinksHostComponent>;
  const list = (): HTMLUListElement =>
    fixture.nativeElement.querySelector('ul.govuk-footer__inline-list');
  const anchors = (): HTMLAnchorElement[] =>
    Array.from(list().querySelectorAll('a'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FooterLinksHostComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(FooterLinksHostComponent);
    fixture.detectChanges();
  });

  it('makes every child of the inline list an inline list item', () => {
    const children = Array.from(list().children);
    expect(children.map((child) => child.tagName)).toEqual(['LI', 'LI', 'LI']);
    for (const child of children) {
      expect(child.className).toBe('govuk-footer__inline-list-item');
    }
  });

  it('puts no custom element between the list and its links', () => {
    const customElements = Array.from<Element>(
      list().querySelectorAll('*'),
    ).filter((el) => el.tagName.includes('-'));
    expect(customElements.map((el) => el.tagName)).toEqual([]);
  });

  it('renders each link as a footer link inside its list item', () => {
    for (const item of Array.from(list().children)) {
      const anchor = item.firstElementChild as HTMLAnchorElement;
      expect(item.children.length).toBe(1);
      expect(anchor.tagName).toBe('A');
      expect(anchor.className).toBe('govuk-footer__link');
    }
    expect(anchors().map((a) => a.textContent?.trim())).toEqual([
      'Help',
      'Cookies',
      'Cymraeg',
    ]);
  });

  it('gives each link its href, and no href when none is set', () => {
    expect(anchors().map((a) => a.getAttribute('href'))).toEqual([
      '/help',
      '/cookies',
      null,
    ]);
  });

  it('follows a change to href', () => {
    fixture.componentInstance.helpHref = '/support';
    fixture.detectChanges();
    expect(anchors()[0].getAttribute('href')).toBe('/support');
  });

  it('keeps markup the consumer puts in a link', () => {
    expect(anchors()[2].querySelector('span')?.getAttribute('lang')).toBe('cy');
  });

  it('has no axe violations', async () => {
    await expectNoAxeViolations(fixture.nativeElement);
  });
});
