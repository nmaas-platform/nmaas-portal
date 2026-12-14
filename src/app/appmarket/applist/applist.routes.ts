import { Route } from '@angular/router';

import { AuthGuard } from '../../auth/auth.guard';
import { AppViewType } from '../../shared/common/viewtype';

export const AppListRoutes: Route[] = [
    {
      path: '',
      loadComponent: () => import('./applist.component').then(m => m.AppListComponent),
      canActivate: [AuthGuard],
      data: {
        appView: AppViewType.APPLICATION
      }
    },
    {
      path: 'subscriptions',
      loadComponent: () => import('./applist.component').then(m => m.AppListComponent),
      canActivate: [AuthGuard],
      data: {
        appView: AppViewType.DOMAIN
      }
    }    
];
