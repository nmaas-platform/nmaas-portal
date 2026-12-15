import {Route} from "@angular/router";


import {AuthGuard} from "../../../auth/auth.guard";
import {RoleGuard} from "../../../auth/role.guard";

export const LanguageManagementRoutes: Route[] = [
    {path: 'languages', loadComponent: () => import('./languagelist/languagelist.component').then(m => m.LanguageListComponent), canActivate: [AuthGuard, RoleGuard], data:{ roles: 'ROLE_SYSTEM_ADMIN'}},
    {path: 'languages/:id', loadComponent: () => import('./languagedetails/languagedetails.component').then(m => m.LanguageDetailsComponent), canActivate: [AuthGuard, RoleGuard], data: { roles: 'ROLE_SYSTEM_ADMIN'}}
];