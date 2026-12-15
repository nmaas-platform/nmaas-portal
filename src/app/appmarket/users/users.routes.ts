import { Route } from '@angular/router';

import { AuthGuard } from '../../auth/auth.guard';
import { RoleGuard } from '../../auth/role.guard';
import { ComponentMode } from '../../shared/common/componentmode';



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
        path: 'domain/users', loadComponent: () => import('../../shared/users/user-domain/user-domain-list.component').then(m => m.UserDomainListComponent), canActivate: [AuthGuard, RoleGuard],
        data: { roles: ['ROLE_DOMAIN_ADMIN', 'ROLE_GROUP_MANAGER'] }
    },
];
