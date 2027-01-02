import { inject } from '@angular/core';
import { ResolveFn, Route } from '@angular/router';
import { CHECK_ANSWERS_PATH } from './application/application-tasks';
import { ApplicationStore } from './application/application.store';
import {
  applicationStartedGuard,
  applicationSubmittedGuard,
  everyTaskCompletedGuard,
  signedInGuard,
  withdrawableGuard,
} from './application/journey.guards';
import { returnTo } from './question-page/return-path';
import { pageTitle, SERVICE_NAME } from './service-name';

/** One lazy standalone route per page of the service; the last entry catches unknown addresses. */
export const appRoutes: Route[] = [
  {
    path: '',
    pathMatch: 'full',
    title: SERVICE_NAME,
    loadComponent: () =>
      import('./pages/start/start-page.component').then(
        (m) => m.StartPageComponent,
      ),
  },
  {
    path: 'apply',
    pathMatch: 'full',
    title: pageTitle('Your application'),
    loadComponent: () =>
      import('./pages/task-list/task-list-page.component').then(
        (m) => m.TaskListPageComponent,
      ),
  },
  ...questionRoutes('apply/about-you', 'About you', () =>
    import('./pages/about-you/about-you-page.component').then(
      (m) => m.AboutYouPageComponent,
    ),
  ),
  ...questionRoutes('apply/apiary', 'Your apiary', () =>
    import('./pages/apiary/apiary-page.component').then(
      (m) => m.ApiaryPageComponent,
    ),
  ),
  ...questionRoutes('apply/bees', 'Your bees', () =>
    import('./pages/bees/bees-page.component').then((m) => m.BeesPageComponent),
  ),
  ...questionRoutes('apply/documents', 'Upload a site plan', () =>
    import('./pages/documents/documents-page.component').then(
      (m) => m.DocumentsPageComponent,
    ),
  ),
  {
    path: 'apply/check-answers',
    title: pageTitle('Check your answers'),
    canActivate: [everyTaskCompletedGuard],
    loadComponent: () =>
      import('./pages/check-answers/check-answers-page.component').then(
        (m) => m.CheckAnswersPageComponent,
      ),
  },
  {
    path: 'apply/confirmation',
    title: pageTitle('Application submitted'),
    canActivate: [applicationSubmittedGuard],
    loadComponent: () =>
      import('./pages/confirmation/confirmation-page.component').then(
        (m) => m.ConfirmationPageComponent,
      ),
  },
  {
    path: 'sign-in',
    title: pageTitle('Sign in'),
    loadComponent: () =>
      import('./pages/sign-in/sign-in-page.component').then(
        (m) => m.SignInPageComponent,
      ),
  },
  {
    path: 'applications',
    title: pageTitle('Your applications'),
    canActivate: [signedInGuard],
    loadComponent: () =>
      import('./pages/applications/applications-page.component').then(
        (m) => m.ApplicationsPageComponent,
      ),
  },
  {
    path: 'applications/:reference',
    title: applicationTitle,
    canActivate: [signedInGuard],
    loadComponent: () =>
      import('./pages/application-detail/application-detail-page.component').then(
        (m) => m.ApplicationDetailPageComponent,
      ),
  },
  {
    path: 'applications/:reference/withdraw',
    title: withdrawApplicationTitle,
    canActivate: [signedInGuard, withdrawableGuard],
    loadComponent: () =>
      import('./pages/withdraw-application/withdraw-application-page.component').then(
        (m) => m.WithdrawApplicationPageComponent,
      ),
  },
  {
    path: 'guidance',
    title: pageTitle('Keeping bees: guidance'),
    loadComponent: () =>
      import('./pages/guidance/guidance-page.component').then(
        (m) => m.GuidancePageComponent,
      ),
  },
  {
    path: 'cookies',
    title: pageTitle('Cookies'),
    loadComponent: () =>
      import('./pages/cookies/cookies-page.component').then(
        (m) => m.CookiesPageComponent,
      ),
  },
  {
    path: '**',
    title: pageTitle('Page not found'),
    loadComponent: () =>
      import('./pages/not-found/not-found-page.component').then(
        (m) => m.NotFoundPageComponent,
      ),
  },
];

/** The title of one application's page: its reference, or page not found when the user has none with it. */
function applicationTitle(...[route]: Parameters<ResolveFn<string>>): string {
  const reference = route.paramMap.get('reference') ?? '';
  return inject(ApplicationStore).findApplication(reference) === null
    ? pageTitle('Page not found')
    : pageTitle(`Application ${reference}`);
}

/** The title of the page that withdraws an application, which its guard opens only for one the user has. */
function withdrawApplicationTitle(
  ...[route]: Parameters<ResolveFn<string>>
): string {
  return pageTitle(
    `Withdraw application ${route.paramMap.get('reference') ?? ''}`,
  );
}

/**
 * The two routes of a question page: the one the task list links to, and the
 * one a "Change" link on the check-answers page opens, which returns there
 * once saved.
 */
function questionRoutes(
  path: string,
  page: string,
  loadComponent: Route['loadComponent'],
): Route[] {
  const route: Route = {
    title: pageTitle(page),
    canActivate: [applicationStartedGuard],
    loadComponent,
  };
  return [
    { ...route, path },
    { ...route, path: `${path}/change`, data: returnTo(CHECK_ANSWERS_PATH) },
  ];
}
