import {Route} from '@angular/router';

import {AuthGuard} from '../../../auth/auth.guard';
import {RoleGuard} from '../../../auth/role.guard';

import {ComponentMode} from '../../../shared';

export const MonitorRoutes: Route[] = [
    {path: 'monitor', loadComponent: () => import('./list/monitor-list.component').then(m => m.MonitorListComponent), canActivate: [AuthGuard, RoleGuard],
        data: {roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_OPERATOR']}},
    {path: 'monitor/edit/:name', loadComponent: () => import('./details/monitor-details.component').then(m => m.MonitorDetailsComponent), canActivate: [AuthGuard, RoleGuard],
        data: {mode: ComponentMode.EDIT, roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_OPERATOR']}},
    {path: 'monitor/view/:name', loadComponent: () => import('./details/monitor-details.component').then(m => m.MonitorDetailsComponent), canActivate: [AuthGuard, RoleGuard],
        data: {mode: ComponentMode.VIEW, roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_OPERATOR']}}
];

