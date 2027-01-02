import { ChangeDetectionStrategy, Component, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { expectNoAxeViolations } from '../../../../src/testing/axe';
import { GovUKAccordionItemComponent } from '../accordion-item/accordion-item.component';
import { GovUKAccordionComponent } from './accordion.component';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <ngx-govuk-accordion id="test-accordion">
      <ngx-govuk-accordion-item itemId="1" heading="Section 1">
        <p>Content 1</p>
      </ngx-govuk-accordion-item>
      <ngx-govuk-accordion-item itemId="2" heading="Section 2">
        <p>Content 2</p>
      </ngx-govuk-accordion-item>
    </ngx-govuk-accordion>
  `,
  imports: [GovUKAccordionComponent, GovUKAccordionItemComponent],
})
class TestComponent {}

describe('GovUKAccordionComponent', () => {
  let component: TestComponent;
  let fixture: ComponentFixture<TestComponent>;
  let accordionElement: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    accordionElement = fixture.nativeElement.querySelector('.govuk-accordion');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the accordion with the correct ID', () => {
    expect(accordionElement.id).toBe('test-accordion');
  });

  it('should put the id on one element only', () => {
    const withId = fixture.nativeElement.querySelectorAll(
      '[id="test-accordion"]',
    );
    expect(withId.length).toBe(1);
    expect(withId[0]).toBe(accordionElement);
  });

  it('should render the accordion items', () => {
    const sectionElements = accordionElement.querySelectorAll(
      '.govuk-accordion__section',
    );
    expect(sectionElements.length).toBe(2);
  });

  it('should render the accordion item headings', () => {
    const headingElements = accordionElement.querySelectorAll(
      '.govuk-accordion__section-heading',
    );
    expect(headingElements.length).toBe(2);
    expect(headingElements[0].textContent?.trim()).toContain('Section 1');
    expect(headingElements[1].textContent?.trim()).toContain('Section 2');
  });

  it('should toggle the accordion item when clicked', () => {
    const buttonElement = accordionElement.querySelector(
      '.govuk-accordion__section-button',
    ) as HTMLButtonElement;
    const sectionElement = accordionElement.querySelector(
      '.govuk-accordion__section',
    ) as HTMLElement;

    expect(
      sectionElement.classList.contains('govuk-accordion__section--expanded'),
    ).toBe(false);

    buttonElement.click();
    fixture.detectChanges();

    expect(
      sectionElement.classList.contains('govuk-accordion__section--expanded'),
    ).toBe(true);

    buttonElement.click();
    fixture.detectChanges();

    expect(
      sectionElement.classList.contains('govuk-accordion__section--expanded'),
    ).toBe(false);
  });

  it('should render the show/hide all control', () => {
    const showAllButton = accordionElement.querySelector(
      '.govuk-accordion__show-all',
    ) as HTMLButtonElement;

    expect(showAllButton).toBeTruthy();
    expect(showAllButton.getAttribute('aria-expanded')).toBe('false');
    expect(showAllButton.textContent?.trim()).toContain('Show all sections');
  });

  it('should expand all sections when show all is clicked', () => {
    const showAllButton = accordionElement.querySelector(
      '.govuk-accordion__show-all',
    ) as HTMLButtonElement;
    const sectionElements = accordionElement.querySelectorAll(
      '.govuk-accordion__section',
    );

    // Initially all sections should be collapsed
    sectionElements.forEach((section) => {
      expect(
        section.classList.contains('govuk-accordion__section--expanded'),
      ).toBe(false);
    });

    // Click show all button
    showAllButton.click();
    fixture.detectChanges();

    // Now all sections should be expanded
    sectionElements.forEach((section) => {
      expect(
        section.classList.contains('govuk-accordion__section--expanded'),
      ).toBe(true);
    });

    // Button text should change to "Hide all sections"
    expect(showAllButton.getAttribute('aria-expanded')).toBe('true');
    expect(showAllButton.textContent?.trim()).toContain('Hide all sections');
  });

  it('should collapse all sections when hide all is clicked', () => {
    const showAllButton = accordionElement.querySelector(
      '.govuk-accordion__show-all',
    ) as HTMLButtonElement;
    const sectionElements = accordionElement.querySelectorAll(
      '.govuk-accordion__section',
    );

    // First expand all sections
    showAllButton.click();
    fixture.detectChanges();

    // Click hide all button (same button, now in "hide" state)
    showAllButton.click();
    fixture.detectChanges();

    // Now all sections should be collapsed again
    sectionElements.forEach((section) => {
      expect(
        section.classList.contains('govuk-accordion__section--expanded'),
      ).toBe(false);
    });

    // Button text should change back to "Show all sections"
    expect(showAllButton.getAttribute('aria-expanded')).toBe('false');
    expect(showAllButton.textContent?.trim()).toContain('Show all sections');
  });

  it('should update show/hide all button state when individual sections are toggled', () => {
    const showAllButton = accordionElement.querySelector(
      '.govuk-accordion__show-all',
    ) as HTMLButtonElement;
    const sectionButtons = accordionElement.querySelectorAll(
      '.govuk-accordion__section-button',
    ) as NodeListOf<HTMLButtonElement>;

    // Expand all sections individually
    sectionButtons.forEach((button) => {
      button.click();
      fixture.detectChanges();
    });

    // Show all button should now be in "hide all" state
    expect(showAllButton.getAttribute('aria-expanded')).toBe('true');
    expect(showAllButton.textContent?.trim()).toContain('Hide all sections');

    // Collapse one section
    sectionButtons[0].click();
    fixture.detectChanges();

    // Show all button should now be in "show all" state
    expect(showAllButton.getAttribute('aria-expanded')).toBe('false');
    expect(showAllButton.textContent?.trim()).toContain('Show all sections');
  });
});

describe('GovUKAccordionComponent expanded items', () => {
  @Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    template: `
      <ngx-govuk-accordion id="opened" [initialExpanded]="initialExpanded">
        <ngx-govuk-accordion-item itemId="1" heading="Section 1" expanded>
          <p>Content 1</p>
        </ngx-govuk-accordion-item>
        <ngx-govuk-accordion-item itemId="2" heading="Section 2">
          <p>Content 2</p>
        </ngx-govuk-accordion-item>
        <ngx-govuk-accordion-item itemId="3" heading="Section 3">
          <p>Content 3</p>
        </ngx-govuk-accordion-item>
      </ngx-govuk-accordion>
    `,
    imports: [GovUKAccordionComponent, GovUKAccordionItemComponent],
  })
  class ExpandedHostComponent {
    initialExpanded: string[] = [];
    readonly accordion = viewChild.required(GovUKAccordionComponent);
  }

  function render(initialExpanded: string[] = []) {
    const fixture = TestBed.createComponent(ExpandedHostComponent);
    fixture.componentInstance.initialExpanded = initialExpanded;
    fixture.detectChanges();
    const expanded = Array.from(
      fixture.nativeElement.querySelectorAll(
        '.govuk-accordion__section--expanded .govuk-accordion__section-button',
      ) as NodeListOf<HTMLElement>,
    ).map((button) => button.getAttribute('aria-controls'));
    return { fixture, expanded };
  }

  it('opens an item marked expanded when the accordion first renders', () => {
    expect(render().expanded).toEqual(['opened-content-1']);
  });

  it('opens the items of initialExpanded as well', () => {
    expect(render(['3']).expanded).toEqual([
      'opened-content-1',
      'opened-content-3',
    ]);
  });

  it('lets the user close an item marked expanded', () => {
    const { fixture } = render();
    const button: HTMLElement = fixture.nativeElement.querySelector(
      '.govuk-accordion__section-button',
    );
    button.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.accordion().expandedItems()).toEqual([]);
    expect(button.getAttribute('aria-expanded')).toBe('false');
  });
});

describe('GovUKAccordionComponent accessibility', () => {
  it('has no axe violations when collapsed', async () => {
    await TestBed.configureTestingModule({
      imports: [TestComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();

    await expectNoAxeViolations(fixture.nativeElement);
  });

  it('has no axe violations when every section is open', async () => {
    await TestBed.configureTestingModule({
      imports: [TestComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.govuk-accordion__show-all').click();
    fixture.detectChanges();

    await expectNoAxeViolations(fixture.nativeElement);
  });
});
