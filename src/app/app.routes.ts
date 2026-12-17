import { Routes, RouterModule, Router } from '@angular/router';

import { inject } from '@angular/core';
import { catchError, map, of } from 'rxjs';

import { AppMarketRoutes } from './appmarket';

import { WelcomeRoutes } from './welcome/welcome.routes';
import {ServiceUnavailableRoutes} from './service-unavailable/service-unavailable.routes';
import {ChatComponent} from './ai/chat-component/chat-component';
import {ConfigurationService} from './service/configuration.service';


const chatEnabledGuard = () => {
    const configurationService = inject(ConfigurationService);
    const router = inject(Router);
    return configurationService.getConfiguration().pipe(
        map(config => config?.chatEnabled === true ? true : router.parseUrl('/welcome')),
        catchError(() => of(router.parseUrl('/welcome')))
    );
};


export const appRoutes: Routes = [
    ...WelcomeRoutes,
    ...AppMarketRoutes,
    ...ServiceUnavailableRoutes,
    { path: 'notfound', loadComponent: () => import('./shared/page-not-found/page-not-found.component').then(m => m.PageNotFoundComponent) },
    { path: 'chat', component: ChatComponent, canActivate: [chatEnabledGuard] },
    { path: 'login-success', loadComponent: () => import('./auth/login-success/login-success.component').then(m => m.LoginSuccessComponent) },
    { path: 'login-linking', loadComponent: () => import('./welcome/link-account/link-account.component').then(m => m.LinkAccountComponent)},
    { path: 'sso-first-login', loadComponent: () => import('./welcome/sso-first-login/sso-first-login.component').then(m => m.SsoFirstLoginComponent)},
    { path: '**', redirectTo: '/welcome' },

];
