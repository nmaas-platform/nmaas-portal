import {Route} from '@angular/router';




export const AppInstanceRoutes: Route[] = [
    {path: 'instances', loadComponent: () => import('./index').then(m => m.AppInstanceListComponent)},
    {path: 'instances/:id', loadComponent: () => import('./index').then(m => m.AppInstanceComponent)},
    {path: 'instances/:id/shell', loadComponent: () => import('./appinstance-shell-view/appinstance-shell-view.component').then(m => m.AppInstanceShellViewComponent)},
    {path: 'instances/:id/shell/:podname', loadComponent: () => import('./appinstance-shell-view/appinstance-shell-view.component').then(m => m.AppInstanceShellViewComponent)},
    {path: 'instances/:id/logs', loadComponent: () => import('./app-log-access/app-log-access.component').then(m => m.AppLogAccessComponent)},
];
