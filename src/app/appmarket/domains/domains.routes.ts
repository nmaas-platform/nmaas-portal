import {Route} from '@angular/router';

import {AuthGuard} from '../../auth/auth.guard';
import {RoleGuard} from '../../auth/role.guard';
import {ComponentMode} from '../../shared/common/componentmode';








export const DomainsRoutes: Route[] = [
    {
        path: 'domains', loadComponent: () => import('./index').then(m => m.DomainsListComponent), canActivate: [AuthGuard, RoleGuard],
        data: {roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_DOMAIN_ADMIN', 'ROLE_OPERATOR', 'ROLE_GROUP_DOMAIN_ADMIN', 'ROLE_GROUP_MANAGER']}
    },
    {
        path: 'domains/add', loadComponent: () => import('./index').then(m => m.DomainComponent), canActivate: [AuthGuard, RoleGuard],
        data: {mode: ComponentMode.CREATE, roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_GROUP_MANAGER']}
    },
    {
        path: 'domains/annotations', loadComponent: () => import('./domain-annotations/domain-annotations.component').then(m => m.DomainAnnotationsComponent), canActivate: [AuthGuard, RoleGuard],
        data: {mode: ComponentMode.CREATE, roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_GROUP_MANAGER']}
    },
    {
        path: 'domains/view/:id', loadComponent: () => import('./index').then(m => m.DomainComponent), canActivate: [AuthGuard, RoleGuard],
        data: {mode: ComponentMode.VIEW, roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_DOMAIN_ADMIN', 'ROLE_OPERATOR', 'ROLE_GROUP_DOMAIN_ADMIN', 'ROLE_GROUP_MANAGER']}
    },
    {
        path: 'domains/edit/:id', loadComponent: () => import('./index').then(m => m.DomainComponent), canActivate: [AuthGuard, RoleGuard],
        data: {mode: ComponentMode.EDIT, roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_OPERATOR', 'ROLE_GROUP_MANAGER']}
    },
    {
        path: 'domains/groups', loadComponent: () => import('./domain-groups/domain-groups.component').then(m => m.DomainGroupsComponent), canActivate: [AuthGuard, RoleGuard],
        data: {roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_GROUP_MANAGER']}
    },
    {
        path: 'domains/groups/add', loadComponent: () => import('./domain-group-view/domain-group-view.component').then(m => m.DomainGroupViewComponent), canActivate: [AuthGuard, RoleGuard],
        data: {mode: ComponentMode.CREATE, roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_GROUP_MANAGER']}
    },
    {
        path: 'domains/groups/view/:id', loadComponent: () => import('./domain-group-view/domain-group-view.component').then(m => m.DomainGroupViewComponent), canActivate: [AuthGuard, RoleGuard],
        data: {mode: ComponentMode.VIEW, roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_GROUP_MANAGER']}
    },
    {
        path: 'domains/groups/edit/:id', loadComponent: () => import('./domain-group-view/domain-group-view.component').then(m => m.DomainGroupViewComponent), canActivate: [AuthGuard, RoleGuard],
        data: {mode: ComponentMode.EDIT, roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_GROUP_MANAGER']}
    },
    {
        path: 'domains/bulks/new', loadComponent: () => import('../bulkDeployment/domainDeployment/domainupload/domainupload.component').then(m => m.DomainuploadComponent),
        data: {mode: ComponentMode.VIEW, roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_GROUP_MANAGER']}},
    {
        path: 'domains/bulks', loadComponent: () => import('../bulkDeployment/bulk-domain-list/bulk-domain-list.component').then(m => m.BulkDomainListComponent), canActivate: [AuthGuard, RoleGuard],
        data: {roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_GROUP_MANAGER']}
    },
    {
        path: 'domains/bulks/:id', loadComponent: () => import('../bulkDeployment/bulk-view/bulk-view.component').then(m => m.BulkViewComponent), canActivate: [AuthGuard, RoleGuard],
        data: {roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_GROUP_MANAGER']}
    },
    {
        path: 'domains/settings', loadComponent: () => import('./global-settings/global-settings.component').then(m => m.GlobalSettingsComponent), canActivate: [AuthGuard, RoleGuard],
        data: {roles: ['ROLE_SYSTEM_ADMIN']}
    }
];
