import {Route} from '@angular/router';
import {AuthGuard} from '../../auth/auth.guard';
import {RoleGuard} from '../../auth/role.guard';


import {ComponentMode} from '../../shared';











export const AppManagementRoutes: Route[] = [
    {
        path: 'apps',
        loadComponent: () => import('./app-management-list/appmanagementlist.component').then(m => m.AppManagementListComponent),
        canActivate: [AuthGuard, RoleGuard],
        data: {roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_TOOL_MANAGER']}
    },
    {
        path: 'apps/create',
        loadComponent: () => import('./app-create-wizard/app-create-wizard.component').then(m => m.AppCreateWizardComponent),
        canActivate: [AuthGuard, RoleGuard],
        data: {roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_TOOL_MANAGER'], mode: ComponentMode.CREATE}
    },
    {
        path: 'apps/create/version/:name',
        loadComponent: () => import('./app-version-create-wizard/app-version-create-wizard.component').then(m => m.AppVersionCreateWizardComponent),
        canActivate: [AuthGuard, RoleGuard],
        data: {roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_TOOL_MANAGER'], mode: ComponentMode.CREATE}
    },
    {
        path: 'apps/edit/:id',
        loadComponent: () => import('./app-create-wizard/app-create-wizard.component').then(m => m.AppCreateWizardComponent),
        canActivate: [AuthGuard, RoleGuard],
        data: {roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_TOOL_MANAGER'], mode: ComponentMode.EDIT}
    },
    {
        path: 'apps/edit/version/:id',
        loadComponent: () => import('./app-version-create-wizard/app-version-create-wizard.component').then(m => m.AppVersionCreateWizardComponent),
        canActivate: [AuthGuard, RoleGuard],
        data: {roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_TOOL_MANAGER'], mode: ComponentMode.EDIT}
    },
    {
        path: 'apps/view/:id',
        loadComponent: () => import('./app-preview/apppreview.component').then(m => m.AppPreviewComponent),
        canActivate: [AuthGuard, RoleGuard],
        data: {roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_TOOL_MANAGER']}
    },
    {
        path: 'apps/bulks',
        loadComponent: () => import('../bulkDeployment/bulk-app-list/bulk-app-list.component').then(m => m.BulkAppListComponent),
        canActivate: [AuthGuard, RoleGuard],
        data: {roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_GROUP_MANAGER']}
    },
    { path: 'apps/bulks/new',
        loadComponent: () => import('../bulkDeployment/appDeployment/appnavigator/appnavigator.component').then(m => m.AppnavigatorComponent),
        children: [
            {path: '', redirectTo: 'select', pathMatch: 'full'},
            {path: 'select', loadComponent: () => import('../bulkDeployment/appDeployment/appSelection/appdeployment.component').then(m => m.AppdeploymentComponent)},
            {path: 'upload', loadComponent: () => import('../bulkDeployment/appDeployment/appupload/appupload.component').then(m => m.AppuploadComponent)},
            {path: 'summary', loadComponent: () => import('../bulkDeployment/appDeployment/appsummary/appsummary.component').then(m => m.AppsummaryComponent)}
        ]},
    {
        path: 'apps/bulks/:id',
        loadComponent: () => import('../bulkDeployment/bulk-view/bulk-view.component').then(m => m.BulkViewComponent),
        canActivate: [AuthGuard, RoleGuard],
        data: {roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_GROUP_MANAGER' ]}
    },
    {
        path: 'apps/bundles',
        loadComponent: () => import('../bundle/bundle-list/bundle-list.component').then(m => m.BundleListComponent),
        canActivate: [AuthGuard, RoleGuard],
        data: {roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_GROUP_MANAGER' ]}
    },
    {
        path: 'apps/bundles/view/:id',
        loadComponent: () => import('../bundle/bundle-details/bundle-details.component').then(m => m.BundleDetailsComponent),
        canActivate: [AuthGuard, RoleGuard],
        data: {mode: ComponentMode.VIEW, roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_GROUP_MANAGER' ]}
    },
    {
        path: 'apps/bundles/edit/:id',
        loadComponent: () => import('../bundle/bundle-details/bundle-details.component').then(m => m.BundleDetailsComponent),
        canActivate: [AuthGuard, RoleGuard],
        data: {mode: ComponentMode.EDIT, roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_GROUP_MANAGER' ]}
    },
    {
        path: 'apps/bundles/create',
        loadComponent: () => import('../bundle/bundle-details/bundle-details.component').then(m => m.BundleDetailsComponent),
        canActivate: [AuthGuard, RoleGuard],
        data: {mode: ComponentMode.CREATE, roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_GROUP_MANAGER' ]}
    }
];
