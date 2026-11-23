import { Routes, RouterModule, Router } from '@angular/router';

import { inject } from '@angular/core';
import { catchError, map, of } from 'rxjs';

import { AppMarketRoutes } from './appmarket';

import { WelcomeRoutes } from './welcome/welcome.routes';
import {ServiceUnavailableRoutes} from './service-unavailable/service-unavailable.routes';
import {PageNotFoundComponent} from './shared/page-not-found/page-not-found.component';
import {LoginSuccessComponent} from './auth/login-success/login-success.component';
import {LinkAccountComponent} from './welcome/link-account/link-account.component';
import {SsoFirstLoginComponent} from './welcome/sso-first-login/sso-first-login.component';
import {ChatComponent} from './ai/chat-component/chat-component';
import {ConfigurationService} from './service/configuration.service';

// the chat page is only reachable when the chat feature is enabled
// in the portal configuration (chatEnabled flag)
const chatEnabledGuard = () => {
    const configurationService = inject(ConfigurationService);
    const router = inject(Router);
    return configurationService.getConfiguration().pipe(
        map(config => config?.chatEnabled === true ? true : router.parseUrl('/welcome')),
        catchError(() => of(router.parseUrl('/welcome')))
    );
};

const appRoutes: Routes = [
    ...WelcomeRoutes,
    ...AppMarketRoutes,
    ...ServiceUnavailableRoutes,
    { path: 'notfound', component: PageNotFoundComponent },
    { path: 'chat', component: ChatComponent, canActivate: [chatEnabledGuard] },
    { path: 'login-success', component: LoginSuccessComponent },
    { path: 'login-linking', component: LinkAccountComponent},
    { path: 'sso-first-login', component: SsoFirstLoginComponent},
    { path: '**', redirectTo: '/welcome' },

];

export const routing = RouterModule.forRoot(appRoutes, { scrollPositionRestoration: 'enabled' });
