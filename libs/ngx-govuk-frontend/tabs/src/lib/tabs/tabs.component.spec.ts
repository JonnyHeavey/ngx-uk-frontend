import {
  ChangeDetectionStrategy,
  Component,
  signal,
  viewChild,
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { expectNoAxeViolations } from '../../../../src/testing/axe';
import { createZonelessFixture } from '../../../../src/testing/zoneless';
import { GovUKTabComponent } from '../tab/tab.component';
import { GovUKTabsComponent } from './tabs.component';

interface GovUKTab {
  id: string;
  title: string;
  content: string;
}

const THREE_TABS: GovUKTab[] = [
  { id: 'past-day', title: 'Past day', content: 'Content 1' },
  { id: 'past-week', title: 'Past week', content: 'Content 2' },
  { id: 'past-month', title: 'Past month', content: 'Content 3' },
];

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <ngx-govuk-tabs [title]="title()" [(activeTab)]="active">
      @for (tab of tabs(); track tab.id) {
        <ngx-govuk-tab [id]="tab.id" [title]="tab.title">
          {{ tab.content }}
        </ngx-govuk-tab>
      }
    </ngx-govuk-tabs>
  `,
  imports: [GovUKTabsComponent, GovUKTabComponent],
})
class TestHostComponent {
  readonly title = signal('Contents');
  readonly tabs = signal<GovUKTab[]>(THREE_TABS);
  readonly active = signal(0);
  readonly component = viewChild.required(GovUKTabsComponent);
}

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <ngx-govuk-tabs title="Crime">
      <ngx-govuk-tab id="crime-day" title="Past day">One</ngx-govuk-tab>
      <ngx-govuk-tab id="crime-week" title="Past week">Two</ngx-govuk-tab>
    </ngx-govuk-tabs>
    <ngx-govuk-tabs title="Housing">
      <ngx-govuk-tab id="housing-day" title="Past day">One</ngx-govuk-tab>
      <ngx-govuk-tab id="housing-week" title="Past week">Two</ngx-govuk-tab>
    </ngx-govuk-tabs>
  `,
  imports: [GovUKTabsComponent, GovUKTabComponent],
})
class TwoTabSetsHostComponent {}

function tabLinks(fixture: ComponentFixture<unknown>): HTMLAnchorElement[] {
  return Array.from(
    (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLAnchorElement>(
      'a.govuk-tabs__tab',
    ),
  );
}

function panels(fixture: ComponentFixture<unknown>): HTMLElement[] {
  return Array.from(
    (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>(
      '.govuk-tabs__panel',
    ),
  );
}

function pressKey(target: HTMLElement, key: string): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
  });
  target.dispatchEvent(event);
  return event;
}

describe('GovUKTabsComponent', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;

  function render(tabs: GovUKTab[] = THREE_TABS): void {
    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    host.tabs.set(tabs);
    fixture.detectChanges();
  }

  function selectedIndex(): number {
    return tabLinks(fixture).findIndex(
      (link) => link.getAttribute('aria-selected') === 'true',
    );
  }

  describe('markup', () => {
    beforeEach(() => render());

    it('renders a tab link for each tab, with its title', () => {
      expect(tabLinks(fixture).map((l) => l.textContent?.trim())).toEqual([
        'Past day',
        'Past week',
        'Past month',
      ]);
    });

    it('renders a panel for each tab, with its content', () => {
      expect(panels(fixture).map((p) => p.textContent?.trim())).toEqual([
        'Content 1',
        'Content 2',
        'Content 3',
      ]);
    });

    it('shows the title input in the heading', () => {
      const heading = (fixture.nativeElement as HTMLElement).querySelector(
        'h2.govuk-tabs__title',
      );
      expect(heading?.textContent?.trim()).toBe('Contents');

      host.title.set('Past crimes');
      fixture.detectChanges();
      expect(heading?.textContent?.trim()).toBe('Past crimes');
    });

    it('marks the list as a tablist, its items as presentation and its links as tabs', () => {
      const root = fixture.nativeElement as HTMLElement;
      expect(
        root.querySelector('ul.govuk-tabs__list')?.getAttribute('role'),
      ).toBe('tablist');
      root
        .querySelectorAll('li.govuk-tabs__list-item')
        .forEach((item) =>
          expect(item.getAttribute('role')).toBe('presentation'),
        );
      tabLinks(fixture).forEach((link) =>
        expect(link.getAttribute('role')).toBe('tab'),
      );
    });

    it('gives the selected tab aria-selected="true" and tabindex="0", and the others "false" and "-1"', () => {
      const links = tabLinks(fixture);
      expect(links.map((l) => l.getAttribute('aria-selected'))).toEqual([
        'true',
        'false',
        'false',
      ]);
      expect(links.map((l) => l.getAttribute('tabindex'))).toEqual([
        '0',
        '-1',
        '-1',
      ]);
    });

    it('links each tab to its panel by href and aria-controls', () => {
      const links = tabLinks(fixture);
      const panelIds = panels(fixture).map((p) => p.id);
      expect(panelIds).toEqual(['past-day', 'past-week', 'past-month']);
      links.forEach((link, i) => {
        expect(link.getAttribute('href')).toBe(`#${panelIds[i]}`);
        expect(link.getAttribute('aria-controls')).toBe(panelIds[i]);
      });
    });

    it('labels each panel by its tab', () => {
      const links = tabLinks(fixture);
      panels(fixture).forEach((panel, i) => {
        expect(panel.getAttribute('role')).toBe('tabpanel');
        expect(links[i].id).toBe(`tab_${panel.id}`);
        expect(panel.getAttribute('aria-labelledby')).toBe(links[i].id);
      });
    });

    it('shows only the selected panel', () => {
      expect(
        panels(fixture).map((p) =>
          p.classList.contains('govuk-tabs__panel--hidden'),
        ),
      ).toEqual([false, true, true]);
    });

    it('has no accessibility violations', async () => {
      await expectNoAxeViolations(fixture.nativeElement);
    });
  });

  describe('mouse', () => {
    beforeEach(() => render());

    it('selects the clicked tab, shows its panel and writes the index back', () => {
      const event = new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
      });
      tabLinks(fixture)[1].dispatchEvent(event);
      fixture.detectChanges();

      expect(event.defaultPrevented).toBe(true);
      expect(selectedIndex()).toBe(1);
      expect(host.active()).toBe(1);
      expect(
        panels(fixture).map((p) =>
          p.classList.contains('govuk-tabs__panel--hidden'),
        ),
      ).toEqual([true, false, true]);
      const items = (fixture.nativeElement as HTMLElement).querySelectorAll(
        '.govuk-tabs__list-item',
      );
      expect(
        Array.from(items).map((i) =>
          i.classList.contains('govuk-tabs__list-item--selected'),
        ),
      ).toEqual([false, true, false]);
    });

    it('selects the tab the activeTab binding names', () => {
      host.active.set(2);
      fixture.detectChanges();
      expect(selectedIndex()).toBe(2);
    });
  });

  describe('keyboard', () => {
    beforeEach(() => render());

    it('moves selection and focus to the next tab on the right arrow', () => {
      const links = tabLinks(fixture);
      links[0].focus();
      const event = pressKey(links[0], 'ArrowRight');
      fixture.detectChanges();

      expect(event.defaultPrevented).toBe(true);
      expect(selectedIndex()).toBe(1);
      expect(host.active()).toBe(1);
      expect(document.activeElement).toBe(links[1]);
      expect(links.map((l) => l.getAttribute('tabindex'))).toEqual([
        '-1',
        '0',
        '-1',
      ]);
      expect(panels(fixture)[1].classList).not.toContain(
        'govuk-tabs__panel--hidden',
      );
    });

    it('moves selection and focus to the previous tab on the left arrow', () => {
      host.active.set(2);
      fixture.detectChanges();
      const links = tabLinks(fixture);
      links[2].focus();
      const event = pressKey(links[2], 'ArrowLeft');
      fixture.detectChanges();

      expect(event.defaultPrevented).toBe(true);
      expect(selectedIndex()).toBe(1);
      expect(document.activeElement).toBe(links[1]);
    });

    it('accepts the legacy "Right" and "Left" key names', () => {
      const links = tabLinks(fixture);
      pressKey(links[0], 'Right');
      fixture.detectChanges();
      expect(selectedIndex()).toBe(1);
      pressKey(links[1], 'Left');
      fixture.detectChanges();
      expect(selectedIndex()).toBe(0);
    });

    it('stays on the last tab on the right arrow and on the first on the left arrow', () => {
      const links = tabLinks(fixture);
      pressKey(links[0], 'ArrowLeft');
      fixture.detectChanges();
      expect(selectedIndex()).toBe(0);

      host.active.set(2);
      fixture.detectChanges();
      pressKey(links[2], 'ArrowRight');
      fixture.detectChanges();
      expect(selectedIndex()).toBe(2);
    });

    it('leaves other keys alone', () => {
      const links = tabLinks(fixture);
      const event = pressKey(links[0], 'ArrowDown');
      fixture.detectChanges();
      expect(event.defaultPrevented).toBe(false);
      expect(selectedIndex()).toBe(0);
    });
  });

  describe('with one tab', () => {
    beforeEach(() => render([THREE_TABS[0]]));

    it('does nothing on the arrow keys', () => {
      const [link] = tabLinks(fixture);
      link.focus();
      pressKey(link, 'ArrowRight');
      pressKey(link, 'ArrowLeft');
      fixture.detectChanges();

      expect(host.active()).toBe(0);
      expect(link.getAttribute('aria-selected')).toBe('true');
      expect(document.activeElement).toBe(link);
    });
  });

  it('two tab sets on a page share no id', () => {
    const twoSets = TestBed.createComponent(TwoTabSetsHostComponent);
    twoSets.detectChanges();
    const ids = Array.from(
      (twoSets.nativeElement as HTMLElement).querySelectorAll('[id]'),
    ).map((el) => el.id);

    expect(ids.length).toBe(8);
    expect(new Set(ids).size).toBe(ids.length);
  });

  describe('without Zone.js', () => {
    it('moves selection on the right arrow', async () => {
      const zoneless = await createZonelessFixture(TestHostComponent);
      const links = tabLinks(zoneless);
      pressKey(links[0], 'ArrowRight');
      await zoneless.whenStable();

      expect(links[1].getAttribute('aria-selected')).toBe('true');
      expect(links[0].getAttribute('tabindex')).toBe('-1');
    });
  });
});

describe('GovUKTabsComponent ids', () => {
  it('renders each tab id on one element only', () => {
    const fixture = TestBed.createComponent(TwoTabSetsHostComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;

    for (const id of [
      'crime-day',
      'crime-week',
      'housing-day',
      'housing-week',
    ]) {
      expect(root.querySelectorAll(`[id="${id}"]`).length).toBe(1);
    }
  });
});
