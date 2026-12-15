import {Route} from '@angular/router';

import {AuthGuard} from '../../../auth/auth.guard';
import {RoleGuard} from '../../../auth/role.guard';
import {ComponentMode} from '../../../shared/common/componentmode';




export const ClustersRoutes: Route[] = [
    { path: 'clusters', loadComponent: () => import('./index').then(m => m.ClusterDetailsComponent), canActivate: [AuthGuard, RoleGuard],
        data: {mode: ComponentMode.VIEW, roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_OPERATOR', 'ROLE_DOMAIN_ADMIN']}},
    { path: 'clusters/view', loadComponent: () => import('./index').then(m => m.ClusterDetailsComponent), canActivate: [AuthGuard, RoleGuard],
        data: {mode: ComponentMode.VIEW, roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_OPERATOR', 'ROLE_DOMAIN_ADMIN']}},
    { path: 'manage/clusters', loadComponent: () => import('../../../shared/admin/clusters/manager/manager.component').then(m => m.ClusterManagerComponent), canActivate: [AuthGuard, RoleGuard],
        data: {mode: ComponentMode.VIEW, roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_OPERATOR', 'ROLE_DOMAIN_ADMIN']}},
    { path: 'manage/clusters/add', loadComponent: () => import('../../../shared/admin/clusters/add-cluster/add-cluster.component').then(m => m.AddClusterComponent), canActivate: [AuthGuard, RoleGuard],
        data: {mode: ComponentMode.VIEW, roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_OPERATOR', 'ROLE_DOMAIN_ADMIN']}},
    { path: 'manage/clusters/view/:id', loadComponent: () => import('../../../shared/admin/clusters/managerdetails/managerdetails.component').then(m => m.ClusterManagerDetailsComponent), canActivate: [AuthGuard, RoleGuard],
        data: {mode: ComponentMode.VIEW, roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_OPERATOR', 'ROLE_DOMAIN_ADMIN']}},
    { path: 'manage/clusters/edit/:id', loadComponent: () => import('../../../shared/admin/clusters/managerdetails/managerdetails.component').then(m => m.ClusterManagerDetailsComponent), canActivate: [AuthGuard, RoleGuard],
        data: {mode: ComponentMode.EDIT, roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_OPERATOR', 'ROLE_DOMAIN_ADMIN']}},
];
