import {Route} from '@angular/router';

import {AuthGuard} from '../../../auth/auth.guard';
import {RoleGuard} from '../../../auth/role.guard';

export const VariableRoutes: Route[] = [
    {path: 'variables', loadComponent: () => import('./variablelist/variablelist.component').then(m => m.VariableListComponent), canActivate: [AuthGuard, RoleGuard], data: {roles: ['ROLE_SYSTEM_ADMIN']}},
];
