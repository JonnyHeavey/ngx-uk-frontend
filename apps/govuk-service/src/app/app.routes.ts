import { Route } from '@angular/router';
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
    path: '**',
    title: pageTitle('Page not found'),
    loadComponent: () =>
      import('./pages/not-found/not-found-page.component').then(
        (m) => m.NotFoundPageComponent,
      ),
  },
];
