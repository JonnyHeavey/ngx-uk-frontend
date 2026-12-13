import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appRoutes } from '../../app.routes';
import { ApplicationStore } from '../../application/application.store';
import { WithdrawApplicationPageComponent } from './withdraw-application-page.component';

describe('WithdrawApplicationPageComponent', () => {
  let harness: RouterTestingHarness;
  let store: ApplicationStore;

  beforeEach(async () => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(appRoutes)] });
    store = TestBed.inject(ApplicationStore);
    store.signIn();
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(
      '/applications/BKL-DEMO-6789/withdraw',
      WithdrawApplicationPageComponent,
    );
  });

  const page = (): HTMLElement => harness.routeNativeElement as HTMLElement;

  function text(element: Element | null | undefined): string {
    return element?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  }

  it('asks the user to confirm, naming the application in its heading and title', () => {
    expect(text(page().querySelector('h1'))).toBe(
      'Are you sure you want to withdraw application BKL-DEMO-6789?',
    );
    expect(TestBed.inject(Title).getTitle()).toBe(
      'Withdraw application BKL-DEMO-6789 – Apply for a beekeeping licence',
    );
  });

  it('withdraws the application with a warning button and opens its page', async () => {
    const button = page().querySelector<HTMLButtonElement>(
      'button.govuk-button--warning',
    );
    expect(text(button)).toBe('Withdraw application');

    button?.click();
    await harness.fixture.whenStable();

    expect(store.findApplication('BKL-DEMO-6789')?.status).toBe('withdrawn');
    expect(TestBed.inject(Router).url).toBe('/applications/BKL-DEMO-6789');
  });

  it('leads back to the application, unchanged, from "Cancel"', () => {
    const cancel = [...page().querySelectorAll('a')].find(
      (link) => text(link) === 'Cancel',
    );

    expect(cancel?.getAttribute('href')).toBe('/applications/BKL-DEMO-6789');
    expect(store.findApplication('BKL-DEMO-6789')?.status).toBe('in-review');
  });
});
