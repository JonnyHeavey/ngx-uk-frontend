import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appRoutes } from '../../app.routes';
import { GuidancePageComponent } from './guidance-page.component';

describe('GuidancePageComponent', () => {
  let page: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(appRoutes)] });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/guidance', GuidancePageComponent);
    page = harness.routeNativeElement as HTMLElement;
  });

  it('has the title Keeping bees: guidance', () => {
    expect(TestBed.inject(Title).getTitle()).toBe(
      'Keeping bees: guidance – Apply for a beekeeping licence',
    );
  });

  it('leads back to the start page through the breadcrumbs', () => {
    const crumbs = [
      ...page.querySelectorAll<HTMLAnchorElement>('.govuk-breadcrumbs a'),
    ].map((link) => [link.textContent?.trim(), link.getAttribute('href')]);

    expect(crumbs).toEqual([['Home', '/']]);
  });

  it('puts the guidance in accordion sections that start closed', () => {
    const buttons = [
      ...page.querySelectorAll('.govuk-accordion__section-button'),
    ];

    expect(
      buttons.map((button) =>
        button
          .querySelector('.govuk-accordion__section-heading-text')
          ?.textContent?.trim(),
      ),
    ).toEqual([
      'Choosing a site for your hives',
      'Checking your bees for disease',
      'Moving hives to a new site',
      'Selling honey and bees',
    ]);
    expect(
      buttons.map((button) => button.getAttribute('aria-expanded')),
    ).toEqual(['false', 'false', 'false', 'false']);
  });

  it('warns the user to report suspected disease', () => {
    expect(page.querySelector('.govuk-warning-text')?.textContent).toContain(
      'You must tell a bee inspector straight away',
    );
  });
});
