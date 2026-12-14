import {Route} from '@angular/router';



import {AuthGuard} from '../auth/auth.guard';

import {AppListRoutes} from './applist/applist.routes';
import {AppInstanceRoutes} from './appinstance/appinstance.routes';
import {DomainsRoutes} from './domains/domains.routes';
import {UsersRoutes} from './users/users.routes';
import {ClustersRoutes} from './admin/clusters/clusters.routes';
import {ConfigurationRoutes} from './admin/configuration/configuration.routes';
import {MonitorRoutes} from './admin/monitor/monitor.routes';
import {AppManagementRoutes} from './appmanagement/app-management.routes';
import {LanguageManagementRoutes} from './admin/languagemanagement/languagemanagement.routes';
import {VariableRoutes} from './admin/variables/variable.routes';




export const AppMarketRoutes: Route[] = [
    {
      path: '',
      loadComponent: () => import('./appmarket.component').then(m => m.AppMarketComponent),
      canActivate: [AuthGuard],
      canActivateChild: [AuthGuard],
      children: [
        ...AppListRoutes,
        ...AppInstanceRoutes,
          { path: 'apps/:id', loadComponent: () => import('./appdetails/index').then(m => m.AppDetailsComponent) },

      ]
    },
    {
      path: 'admin',
      loadComponent: () => import('../shared/admin-left-menu/admin-left-menu.component').then(m => m.AdminLeftMenuComponent),
      canActivate: [AuthGuard],
      canActivateChild: [AuthGuard],
      children: [
        {
          path: '',
          redirectTo: '/admin/dashboard',
          pathMatch: 'full'
        },
        {
          path: 'dashboard',
          loadComponent: () => import('../shared/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent)
        },
        {
          path: 'group-dashboard',
          loadComponent: () => import('../shared/group-admin-dashboard/group-admin-dashboard.component').then(m => m.GroupAdminDashboardComponent)
        },
        ...DomainsRoutes,
        ...UsersRoutes,
        ...ClustersRoutes,
        ...ConfigurationRoutes,
        ...VariableRoutes,
        ...MonitorRoutes,
        ...AppManagementRoutes,
        ...LanguageManagementRoutes,
      ]
    }
];
