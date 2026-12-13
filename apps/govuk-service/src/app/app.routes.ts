import { Route } from '@angular/router';
import { applicationStartedGuard } from './application/journey.guards';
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
  {
    path: 'apply/about-you',
    title: pageTitle('About you'),
    canActivate: [applicationStartedGuard],
    loadComponent: () =>
      import('./pages/about-you/about-you-page.component').then(
        (m) => m.AboutYouPageComponent,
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
