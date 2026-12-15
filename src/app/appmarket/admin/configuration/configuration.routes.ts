import {Route} from "@angular/router";
import {AuthGuard} from "../../../auth/auth.guard";
import {RoleGuard} from "../../../auth/role.guard";






export const ConfigurationRoutes: Route[] = [
    {path: 'configuration', loadComponent: () => import('./index').then(m => m.ConfigurationDetailsComponent), canActivate: [AuthGuard, RoleGuard],
        data: {roles: ['ROLE_SYSTEM_ADMIN']} },
    {path: 'webhooks', loadComponent: () => import('../webhook/webhook-list/webhook-list.component').then(m => m.WebhookListComponent), canActivate: [AuthGuard, RoleGuard],
        data: {roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_DOMAIN_ADMIN']} },
    {path: 'webhooks/history', loadComponent: () => import('../webhook/webhook-history/webhook-history.component').then(m => m.WebhookHistoryComponent), canActivate: [AuthGuard, RoleGuard],
        data: {roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_DOMAIN_ADMIN']} },
    {path: 'webhooks/history/:id', loadComponent: () => import('../webhook/webhook-history-details/webhook-history-details.component').then(m => m.WebhookHistoryDetailsComponent), canActivate: [AuthGuard, RoleGuard],
        data: {roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_DOMAIN_ADMIN']} },
    {path: 'webhooks/:id', loadComponent: () => import('../webhook/webhook-details/webhook-details.component').then(m => m.WebhookDetailsComponent), canActivate: [AuthGuard, RoleGuard],
        data: {roles: ['ROLE_SYSTEM_ADMIN', 'ROLE_DOMAIN_ADMIN']} },
];
