import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appRoutes } from '../../app.routes';
import { StartPageComponent } from './start-page.component';

describe('StartPageComponent', () => {
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(appRoutes)] });
    harness = await RouterTestingHarness.create();
  });

  async function open(): Promise<HTMLElement> {
    await harness.navigateByUrl('/', StartPageComponent);
    return harness.routeNativeElement as HTMLElement;
  }

  it('offers Start now as a link to the application, styled as a start button', async () => {
    const page = await open();

    const start = page.querySelector<HTMLAnchorElement>('a.govuk-button');

    expect(start?.textContent).toContain('Start now');
    expect(start?.getAttribute('href')).toBe('/apply');
    expect(start?.getAttribute('role')).toBe('button');
    expect(start?.classList).toContain('govuk-button--start');
    expect(start?.querySelector('svg.govuk-button__start-icon')).not.toBeNull();
  });

  it('renders no button element for starting', async () => {
    const page = await open();

    expect(page.querySelector('button')).toBeNull();
  });

  it('opens the task list when the link is used', async () => {
    const page = await open();

    page.querySelector<HTMLAnchorElement>('a.govuk-button')?.click();
    await harness.fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe('/apply');
  });
});
