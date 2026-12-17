import { Route } from '@angular/router';

import { Route, Router } from '@angular/router';
import { inject } from '@angular/core';
import {catchError, map, of} from 'rxjs';
import { UserDetailsComponent } from './index';
import { AuthGuard } from '../../auth/auth.guard';
import { RoleGuard } from '../../auth/role.guard';
import { ComponentMode } from '../../shared/common/componentmode';


import { UsersListAdminComponent } from '../../shared';
import { UserDomainListComponent } from '../../shared/users/user-domain/user-domain-list.component';
import { ExternalMappersListComponent } from './externalmappers/externalmappers-list.component';
import { ConfigurationService } from '../../service/configuration.service';

// the external user mappers view is only reachable when single sign-on
// is enabled in the portal configuration (ssoLoginAllowed flag)
const ssoLoginAllowedGuard = () => {
    const configurationService = inject(ConfigurationService);
    const router = inject(Router);
    return configurationService.getConfiguration().pipe(
        map(config => config?.ssoLoginAllowed === true ? true : router.parseUrl('/welcome')),
        catchError(() => of(router.parseUrl('/welcome')))
    );
};

export const UsersRoutes: Route[] = [
    {
        path: 'users', loadComponent: () => import('../../shared').then(m => m.UsersListAdminComponent), canActivate: [AuthGuard, RoleGuard],
        data: { roles: ['ROLE_SYSTEM_ADMIN'] }
    },
    {
        path: 'users/view/:id', loadComponent: () => import('./index').then(m => m.UserDetailsComponent), canActivate: [AuthGuard, RoleGuard],
        data: { mode: ComponentMode.VIEW, roles: ['ROLE_SYSTEM_ADMIN'] }
    },
    {
        path: 'users/mappers', component: ExternalMappersListComponent,
        canActivate: [AuthGuard, RoleGuard, ssoLoginAllowedGuard],
        data: { roles: ['ROLE_SYSTEM_ADMIN'] }
    },
    {
        path: 'domain/users', loadComponent: () => import('../../shared/users/user-domain/user-domain-list.component').then(m => m.UserDomainListComponent), canActivate: [AuthGuard, RoleGuard],
        data: { roles: ['ROLE_DOMAIN_ADMIN', 'ROLE_GROUP_MANAGER'] }
    },
];
