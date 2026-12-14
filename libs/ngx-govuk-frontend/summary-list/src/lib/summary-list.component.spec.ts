import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  viewChild,
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router, RouterLink, RouterModule } from '@angular/router';
import { expectNoAxeViolations } from '../../../src/testing/axe';
import { GovUKSummaryListActionComponent } from './summary-list-action.component';
import { GovUKSummaryListActionsComponent } from './summary-list-actions.component';
import { GovUKSummaryListCardActionsComponent } from './summary-list-card-actions.component';
import { GovUKSummaryListCardComponent } from './summary-list-card.component';
import { GovUKSummaryListItemComponent } from './summary-list-item.component';
import { GovUKSummaryListValueDirective } from './summary-list-value.directive';
import { GovUKSummaryListComponent } from './summary-list.component';

// Test host component
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    GovUKSummaryListComponent,
    GovUKSummaryListItemComponent,
    GovUKSummaryListActionsComponent,
    GovUKSummaryListActionComponent,
    GovUKSummaryListValueDirective,
  ],
  template: `
    <ngx-govuk-summary-list>
      <ngx-govuk-summary-list-item key="Name" value="Sarah Philips">
        <ngx-govuk-summary-list-actions>
          <ngx-govuk-summary-list-action href="#" visuallyHiddenText="name">
            Change
          </ngx-govuk-summary-list-action>
        </ngx-govuk-summary-list-actions>
      </ngx-govuk-summary-list-item>
      <ngx-govuk-summary-list-item key="Address">
        <ng-template ngxGovUkSummaryListValue>
          72 Guild Street<br />London<br />SE23 6FH
        </ng-template>
        <ngx-govuk-summary-list-actions>
          <ngx-govuk-summary-list-action href="#" visuallyHiddenText="address">
            Change
          </ngx-govuk-summary-list-action>
        </ngx-govuk-summary-list-actions>
      </ngx-govuk-summary-list-item>
      <ngx-govuk-summary-list-item
        key="Contact details"
        value="email@example.com"
      >
      </ngx-govuk-summary-list-item>
    </ngx-govuk-summary-list>

    <ngx-govuk-summary-list [noBorder]="true">
      <ngx-govuk-summary-list-item key="Status" value="Complete">
      </ngx-govuk-summary-list-item>
    </ngx-govuk-summary-list>
  `,
})
class TestHostComponent {}

describe('GovUKSummaryListComponent', () => {
  let component: TestHostComponent;
  let fixture: ComponentFixture<TestHostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent, RouterModule.forRoot([])],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the summary list', () => {
    expect(component).toBeTruthy();
    const summaryLists = fixture.debugElement.queryAll(
      By.css('dl.govuk-summary-list'),
    );
    expect(summaryLists.length).toBe(2);
  });

  it('should render summary list items correctly', () => {
    const summaryListRows = fixture.debugElement.queryAll(
      By.css('.govuk-summary-list__row'),
    );
    expect(summaryListRows.length).toBe(4);
  });

  it('should display key elements correctly', () => {
    const keys = fixture.debugElement.queryAll(
      By.css('.govuk-summary-list__key'),
    );
    expect(keys.length).toBe(4);
    expect(keys[0].nativeElement.textContent.trim()).toBe('Name');
    expect(keys[1].nativeElement.textContent.trim()).toBe('Address');
    expect(keys[2].nativeElement.textContent.trim()).toBe('Contact details');
  });

  it('should display value elements correctly', () => {
    const values = fixture.debugElement.queryAll(
      By.css('.govuk-summary-list__value'),
    );
    expect(values.length).toBe(4);
    expect(values[0].nativeElement.textContent.trim()).toBe('Sarah Philips');
    expect(values[2].nativeElement.textContent.trim()).toBe(
      'email@example.com',
    );
  });

  it('should render complex HTML in value when using template', () => {
    const addressValue = fixture.debugElement.queryAll(
      By.css('.govuk-summary-list__value'),
    )[1];

    expect(addressValue.nativeElement.innerHTML).toContain(
      '72 Guild Street<br>London<br>SE23 6FH',
    );
  });

  it('should render actions correctly', () => {
    const actionCells = fixture.debugElement.queryAll(
      By.css('.govuk-summary-list__actions'),
    );
    expect(actionCells.length).toBe(2);

    const actionLinks = fixture.debugElement.queryAll(
      By.css('.govuk-summary-list__actions a.govuk-link'),
    );
    expect(actionLinks.length).toBe(2);
  });

  it('should apply no-border class when noBorder is true', () => {
    const summaryLists = fixture.debugElement.queryAll(
      By.css('dl.govuk-summary-list'),
    );
    expect(summaryLists[1].nativeElement.classList).toContain(
      'govuk-summary-list--no-border',
    );
    expect(summaryLists[0].nativeElement.classList).not.toContain(
      'govuk-summary-list--no-border',
    );
  });

  it('should apply no-actions class to rows without actions', () => {
    const rows = fixture.debugElement.queryAll(
      By.css('.govuk-summary-list__row'),
    );
    expect(rows[2].nativeElement.classList).toContain(
      'govuk-summary-list__row--no-actions',
    );
    expect(rows[0].nativeElement.classList).not.toContain(
      'govuk-summary-list__row--no-actions',
    );
  });
});

describe('GovUKSummaryListComponent accessibility', () => {
  it('has no axe violations', async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent, RouterModule.forRoot([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    await expectNoAxeViolations(fixture.nativeElement);
  });
});

describe('GovUKSummaryListCardComponent accessibility', () => {
  @Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
      GovUKSummaryListCardComponent,
      GovUKSummaryListCardActionsComponent,
      GovUKSummaryListActionComponent,
      GovUKSummaryListComponent,
      GovUKSummaryListItemComponent,
    ],
    template: `
      <ngx-govuk-summary-list-card title="University of Gloucestershire">
        <ngx-govuk-summary-list-card-actions>
          <ngx-govuk-summary-list-action
            href="#"
            visuallyHiddenText="of University of Gloucestershire"
            >Delete choice</ngx-govuk-summary-list-action
          >
          <ngx-govuk-summary-list-action
            href="#"
            visuallyHiddenText="from University of Gloucestershire"
            >Withdraw</ngx-govuk-summary-list-action
          >
        </ngx-govuk-summary-list-card-actions>
        <ngx-govuk-summary-list>
          <ngx-govuk-summary-list-item key="Course" value="English (3DMD)" />
          <ngx-govuk-summary-list-item key="Location" value="London" />
        </ngx-govuk-summary-list>
      </ngx-govuk-summary-list-card>
    `,
  })
  class CardHostComponent {}

  it('has no axe violations with a title and card actions', async () => {
    await TestBed.configureTestingModule({
      imports: [CardHostComponent, RouterModule.forRoot([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(CardHostComponent);
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelectorAll('.govuk-summary-card__action')
        .length,
    ).toBe(2);
    await expectNoAxeViolations(fixture.nativeElement);
  });
});

describe('GovUKSummaryListActionComponent links', () => {
  @Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: '',
  })
  class TargetPageComponent {}

  @Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
      GovUKSummaryListComponent,
      GovUKSummaryListItemComponent,
      GovUKSummaryListActionsComponent,
      GovUKSummaryListActionComponent,
    ],
    template: `
      <ngx-govuk-summary-list>
        <ngx-govuk-summary-list-item key="Name" value="Sarah Philips">
          <ngx-govuk-summary-list-actions>
            <ngx-govuk-summary-list-action
              href="/elsewhere/name"
              visuallyHiddenText="name"
            >
              Change
            </ngx-govuk-summary-list-action>
          </ngx-govuk-summary-list-actions>
        </ngx-govuk-summary-list-item>
        <ngx-govuk-summary-list-item key="Address" value="72 Guild Street">
          <ngx-govuk-summary-list-actions>
            <ngx-govuk-summary-list-action
              link="/target"
              visuallyHiddenText="address"
            >
              Change
            </ngx-govuk-summary-list-action>
          </ngx-govuk-summary-list-actions>
        </ngx-govuk-summary-list-item>
      </ngx-govuk-summary-list>
    `,
  })
  class LinksHostComponent {}

  async function renderLinks(): Promise<HTMLAnchorElement[]> {
    TestBed.configureTestingModule({
      imports: [
        RouterModule.forRoot([
          { path: 'target', component: TargetPageComponent },
        ]),
      ],
    });
    const fixture = TestBed.createComponent(LinksHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    return Array.from(
      fixture.nativeElement.querySelectorAll('.govuk-summary-list__actions a'),
    );
  }

  it('gives an action set by href that address', async () => {
    const [hrefLink] = await renderLinks();

    expect(hrefLink.getAttribute('href')).toBe('/elsewhere/name');
  });

  it('gives an action set by link its address and follows it with the router', async () => {
    const [, routed] = await renderLinks();
    const router = TestBed.inject(Router);

    expect(routed.getAttribute('href')).toBe('/target');
    routed.click();
    await TestBed.inject(ApplicationRef).whenStable();
    expect(router.url).toBe('/target');
  });
});

describe('GovUKSummaryListActionComponent without an address', () => {
  @Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
      GovUKSummaryListComponent,
      GovUKSummaryListItemComponent,
      GovUKSummaryListActionsComponent,
      GovUKSummaryListActionComponent,
    ],
    template: `
      <ngx-govuk-summary-list>
        <ngx-govuk-summary-list-item key="Name" value="Sarah Philips">
          <ngx-govuk-summary-list-actions>
            <ngx-govuk-summary-list-action visuallyHiddenText="name">
              Change
            </ngx-govuk-summary-list-action>
          </ngx-govuk-summary-list-actions>
        </ngx-govuk-summary-list-item>
      </ngx-govuk-summary-list>
    `,
  })
  class NoAddressHostComponent {}

  function render(): ComponentFixture<NoAddressHostComponent> {
    TestBed.configureTestingModule({ imports: [RouterModule.forRoot([])] });
    const fixture = TestBed.createComponent(NoAddressHostComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('renders the action as text, not an anchor without an href', () => {
    const fixture = render();
    const actions = fixture.nativeElement.querySelector(
      '.govuk-summary-list__actions',
    );
    expect(actions.querySelector('a')).toBeNull();
    expect(actions.textContent).toContain('Change');
    expect(
      actions.querySelector('.govuk-visually-hidden')?.textContent?.trim(),
    ).toBe('name');
  });

  it('has no axe violations', async () => {
    await expectNoAxeViolations(render().nativeElement);
  });
});

describe('GovUKSummaryListActionComponent in a template that imports RouterLink', () => {
  @Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
      GovUKSummaryListComponent,
      GovUKSummaryListItemComponent,
      GovUKSummaryListActionsComponent,
      GovUKSummaryListActionComponent,
      RouterLink,
    ],
    template: `
      <ngx-govuk-summary-list>
        <ngx-govuk-summary-list-item key="Name" value="Sarah Philips">
          <ngx-govuk-summary-list-actions>
            <ngx-govuk-summary-list-action link="/target">
              Change
            </ngx-govuk-summary-list-action>
          </ngx-govuk-summary-list-actions>
        </ngx-govuk-summary-list-item>
      </ngx-govuk-summary-list>
    `,
  })
  class RouterLinkHostComponent {
    readonly action = viewChild.required(GovUKSummaryListActionComponent, {
      read: ElementRef,
    });
  }

  it('does not make the host focusable and navigates once on a click', () => {
    TestBed.configureTestingModule({
      imports: [RouterModule.forRoot([])],
    });
    const navigate = jest
      .spyOn(TestBed.inject(Router), 'navigateByUrl')
      .mockResolvedValue(true);
    const fixture = TestBed.createComponent(RouterLinkHostComponent);
    fixture.detectChanges();
    const host: HTMLElement = fixture.componentInstance.action().nativeElement;

    fixture.nativeElement
      .querySelector('.govuk-summary-list__actions a')
      .click();

    expect({
      tabindex: host.getAttribute('tabindex'),
      navigations: navigate.mock.calls.length,
    }).toEqual({ tabindex: null, navigations: 1 });
  });
});
