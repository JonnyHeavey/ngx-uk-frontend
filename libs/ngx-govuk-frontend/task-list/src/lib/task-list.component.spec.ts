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
import { GovUKTaskListItemDirective } from './task-list-item.directive';
import { GovUKTaskListComponent } from './task-list.component';

// Test host component
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [GovUKTaskListComponent, GovUKTaskListItemDirective],
  template: `
    <ngx-govuk-task-list>
      <ngx-govuk-task-list-item
        [title]="'Test task'"
        [href]="'#'"
        [hint]="'Test hint'"
        [statusText]="'Completed'"
      ></ngx-govuk-task-list-item>
      <ngx-govuk-task-list-item
        [title]="'Test task 2'"
        [href]="'#'"
        [statusText]="'Incomplete'"
        [tagColor]="'blue'"
      ></ngx-govuk-task-list-item>
      <ngx-govuk-task-list-item
        [title]="'Test task 3'"
        [statusText]="'Not started'"
        [noLink]="true"
      ></ngx-govuk-task-list-item>
      <ngx-govuk-task-list-item
        [title]="'Test task with noLink'"
        [href]="'#'"
        [noLink]="true"
        [statusText]="'Cannot start yet'"
        [tagColor]="'grey'"
      ></ngx-govuk-task-list-item>
    </ngx-govuk-task-list>
  `,
})
class TestHostComponent {}

describe('GovUKTaskListComponent', () => {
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

  it('should create the task list', () => {
    expect(component).toBeTruthy();
    const taskList = fixture.debugElement.query(By.css('ul.govuk-task-list'));
    expect(taskList).toBeTruthy();
  });

  it('should render task items correctly', () => {
    const taskItems = fixture.debugElement.queryAll(
      By.css('.govuk-task-list__item'),
    );
    expect(taskItems.length).toBe(4);
  });

  it('should render links for tasks with href and without noLink', () => {
    const taskLinks = fixture.debugElement.queryAll(
      By.css('.govuk-task-list__link'),
    );
    expect(taskLinks.length).toBe(2); // Two tasks have href without noLink
  });

  it('should display hint text when provided', () => {
    const hint = fixture.debugElement.query(By.css('.govuk-task-list__hint'));
    expect(hint).toBeTruthy();
    expect(hint.nativeElement.textContent.trim()).toBe('Test hint');
  });

  it('should display text status correctly', () => {
    const firstTaskStatus = fixture.debugElement.queryAll(
      By.css('.govuk-task-list__status'),
    )[0];
    expect(firstTaskStatus.nativeElement.textContent.trim()).toBe('Completed');
  });

  it('should display tag status correctly when tagColor is provided', () => {
    const secondTaskStatus = fixture.debugElement.queryAll(
      By.css('.govuk-task-list__status'),
    )[1];
    const tag = secondTaskStatus.query(By.css('ngx-govuk-tag'));
    expect(tag).toBeTruthy();
    expect(secondTaskStatus.nativeElement.textContent.trim()).toBe(
      'Incomplete',
    );
  });

  it('should render the title of a task without a link in a div, as the reference does', () => {
    const thirdTaskNameContainer = fixture.debugElement.queryAll(
      By.css('.govuk-task-list__name-and-hint'),
    )[2];
    const link = thirdTaskNameContainer.query(By.css('a'));
    const title = thirdTaskNameContainer.nativeElement.firstElementChild;

    expect(link).toBeNull();
    expect(title.tagName).toBe('DIV');
    expect(title.textContent.trim()).toBe('Test task 3');
  });

  it('should render the title of a task with noLink in a div even if href is provided', () => {
    const fourthTaskNameContainer = fixture.debugElement.queryAll(
      By.css('.govuk-task-list__name-and-hint'),
    )[3];
    const link = fourthTaskNameContainer.query(By.css('a'));
    const title = fourthTaskNameContainer.nativeElement.firstElementChild;

    expect(link).toBeNull();
    expect(title.tagName).toBe('DIV');
    expect(title.textContent.trim()).toBe('Test task with noLink');
  });

  it('should show the status of a task with noLink as one that cannot start yet', () => {
    const statuses = fixture.debugElement
      .queryAll(By.css('.govuk-task-list__status'))
      .map((status) =>
        status.nativeElement.classList.contains(
          'govuk-task-list__status--cannot-start-yet',
        ),
      );

    expect(statuses).toEqual([false, false, true, true]);
  });

  it('should give each status an id and each hint an id', () => {
    const items: HTMLElement[] = fixture.debugElement
      .queryAll(By.css('.govuk-task-list__item'))
      .map((item) => item.nativeElement);
    const statusIds = items.map(
      (item) => item.querySelector('.govuk-task-list__status')?.id,
    );
    const hintId = items[0].querySelector('.govuk-task-list__hint')?.id;

    statusIds.forEach((id) => expect(id).toMatch(/-status$/));
    expect(new Set(statusIds).size).toBe(4);
    expect(hintId).toMatch(/-hint$/);
  });

  it('should describe each link by its hint and its status', () => {
    const items: HTMLElement[] = fixture.debugElement
      .queryAll(By.css('.govuk-task-list__item'))
      .map((item) => item.nativeElement);
    const idOf = (item: HTMLElement, selector: string) =>
      item.querySelector(selector)?.id;

    const [withHint, withoutHint] = items;

    expect(withHint.querySelector('a')?.getAttribute('aria-describedby')).toBe(
      `${idOf(withHint, '.govuk-task-list__hint')} ${idOf(withHint, '.govuk-task-list__status')}`,
    );
    expect(
      withoutHint.querySelector('a')?.getAttribute('aria-describedby'),
    ).toBe(idOf(withoutHint, '.govuk-task-list__status'));
  });
});

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [GovUKTaskListComponent, GovUKTaskListItemDirective],
  template: `
    <ngx-govuk-task-list>
      <ngx-govuk-task-list-item
        title="One"
        href="#"
        hint="First"
        statusText="Completed"
      />
    </ngx-govuk-task-list>
    <ngx-govuk-task-list>
      <ngx-govuk-task-list-item
        title="Two"
        href="#"
        hint="Second"
        statusText="Completed"
      />
    </ngx-govuk-task-list>
  `,
})
class TwoListsHostComponent {}

describe('GovUKTaskListComponent ids', () => {
  it('gives two task lists on a page different ids', () => {
    TestBed.configureTestingModule({
      imports: [TwoListsHostComponent, RouterModule.forRoot([])],
    });
    const fixture = TestBed.createComponent(TwoListsHostComponent);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const ids = Array.from(root.querySelectorAll('[id]')).map((el) => el.id);

    expect(ids).toHaveLength(4);
    expect(new Set(ids).size).toBe(4);
  });
});

describe('GovUKTaskListComponent accessibility', () => {
  it('has no axe violations', async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent, RouterModule.forRoot([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    await expectNoAxeViolations(fixture.nativeElement);
  });
});

describe('GovUKTaskListComponent links', () => {
  @Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: '',
  })
  class TargetPageComponent {}

  @Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [GovUKTaskListComponent, GovUKTaskListItemDirective],
    template: `
      <ngx-govuk-task-list>
        <ngx-govuk-task-list-item
          title="By address"
          href="/elsewhere/task"
          statusText="Not yet started"
        />
        <ngx-govuk-task-list-item
          title="By route"
          link="/target"
          statusText="Not yet started"
        />
        <ngx-govuk-task-list-item
          title="No address"
          statusText="Not yet started"
        />
        <ngx-govuk-task-list-item
          title="Cannot start"
          href="/elsewhere/later"
          statusText="Cannot start yet"
          noLink
        />
      </ngx-govuk-task-list>
    `,
  })
  class LinksHostComponent {}

  async function renderItems(): Promise<HTMLElement[]> {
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
      fixture.nativeElement.querySelectorAll('.govuk-task-list__item'),
    );
  }

  it('gives a task set by href that address', async () => {
    const [byAddress] = await renderItems();

    expect(byAddress.querySelector('a')?.getAttribute('href')).toBe(
      '/elsewhere/task',
    );
  });

  it('gives a task set by link its address and follows it with the router', async () => {
    const [, byRoute] = await renderItems();
    const link = byRoute.querySelector('a') as HTMLAnchorElement;

    expect(link.getAttribute('href')).toBe('/target');
    link.click();
    await TestBed.inject(ApplicationRef).whenStable();
    expect(TestBed.inject(Router).url).toBe('/target');
  });

  it('marks an item as one with a link only when it has an address, as the reference does', async () => {
    const withLink = (await renderItems()).map((item) =>
      item.classList.contains('govuk-task-list__item--with-link'),
    );

    expect(withLink).toEqual([true, true, false, false]);
  });

  it('renders the title of a task with no address in a div, as the reference does', async () => {
    const [, , noAddress] = await renderItems();
    const title = noAddress.querySelector(
      '.govuk-task-list__name-and-hint',
    )?.firstElementChild;

    expect(noAddress.querySelector('a')).toBeNull();
    expect(title?.tagName).toBe('DIV');
    expect(title?.textContent?.trim()).toBe('No address');
  });
});

describe('GovUKTaskListItemDirective in a template that imports RouterLink', () => {
  @Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [GovUKTaskListComponent, GovUKTaskListItemDirective, RouterLink],
    template: `
      <ngx-govuk-task-list>
        <ngx-govuk-task-list-item
          title="By route"
          link="/target"
          statusText="Not yet started"
        />
      </ngx-govuk-task-list>
    `,
  })
  class RouterLinkHostComponent {
    readonly item = viewChild.required(GovUKTaskListItemDirective, {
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
    const host: HTMLElement = fixture.componentInstance.item().nativeElement;

    fixture.nativeElement.querySelector('.govuk-task-list__link').click();

    expect({
      tabindex: host.getAttribute('tabindex'),
      navigations: navigate.mock.calls.length,
    }).toEqual({ tabindex: null, navigations: 1 });
  });
});
