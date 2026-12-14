import { Routes } from '@angular/router';

import { AppMarketRoutes } from './appmarket';

import { WelcomeRoutes } from './welcome/welcome.routes';
import {ServiceUnavailableRoutes} from './service-unavailable/service-unavailable.routes';





export const appRoutes: Routes = [
    ...WelcomeRoutes,
    ...AppMarketRoutes,
    ...ServiceUnavailableRoutes,
    { path: 'notfound', loadComponent: () => import('./shared/page-not-found/page-not-found.component').then(m => m.PageNotFoundComponent) },
    { path: 'login-success', loadComponent: () => import('./auth/login-success/login-success.component').then(m => m.LoginSuccessComponent) },
    { path: 'login-linking', loadComponent: () => import('./welcome/link-account/link-account.component').then(m => m.LinkAccountComponent)},
    { path: 'sso-first-login', loadComponent: () => import('./welcome/sso-first-login/sso-first-login.component').then(m => m.SsoFirstLoginComponent)},
    { path: '**', redirectTo: '/welcome' },

];
