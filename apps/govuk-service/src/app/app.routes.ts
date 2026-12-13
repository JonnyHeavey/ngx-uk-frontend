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
    path: 'apply/apiary',
    title: pageTitle('Your apiary'),
    canActivate: [applicationStartedGuard],
    loadComponent: () =>
      import('./pages/apiary/apiary-page.component').then(
        (m) => m.ApiaryPageComponent,
      ),
  },
  {
    path: 'apply/bees',
    title: pageTitle('Your bees'),
    canActivate: [applicationStartedGuard],
    loadComponent: () =>
      import('./pages/bees/bees-page.component').then(
        (m) => m.BeesPageComponent,
      ),
  },
  {
    path: 'apply/documents',
    title: pageTitle('Upload a site plan'),
    canActivate: [applicationStartedGuard],
    loadComponent: () =>
      import('./pages/documents/documents-page.component').then(
        (m) => m.DocumentsPageComponent,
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
