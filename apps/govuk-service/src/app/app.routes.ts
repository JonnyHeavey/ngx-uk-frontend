import { Route } from '@angular/router';
import { CHECK_ANSWERS_PATH } from './application/application-tasks';
import {
  applicationStartedGuard,
  applicationSubmittedGuard,
  everyTaskCompletedGuard,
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
    path: '**',
    title: pageTitle('Page not found'),
    loadComponent: () =>
      import('./pages/not-found/not-found-page.component').then(
        (m) => m.NotFoundPageComponent,
      ),
  },
];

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
