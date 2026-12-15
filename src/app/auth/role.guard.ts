import {Role} from '../model/userrole';
import {Injectable} from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import {AuthService} from './auth.service';
import {Observable} from 'rxjs';

@Injectable({providedIn: 'root'})
export class RoleGuard  {

    constructor(protected authService: AuthService, protected router: Router) {
    }

    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | Observable<boolean> | Promise<boolean> {

        const allowedRoles: Role[] = this.getAllowedRoles(route);
        console.debug('Allowed roles: ' + allowedRoles);

        for (const allowedRole of allowedRoles) {
            console.debug('Checking role: ' + allowedRole);
            if (this.authService.hasRole(Role[allowedRole])) {
                console.debug('Allowed');
                return true;
            }
        }
        console.debug('Not allowed');
        return false;
    }

    canActivateChild(childRoute: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | Observable<boolean> | Promise<boolean> {
        return this.canActivate(childRoute, state);
    }

    protected getAllowedRoles(route: ActivatedRouteSnapshot): Role[] {
        const roles: Role[] = [];

        if (route?.data?.roles === undefined) {
            throw new Error('Missing allowed roles');
        }

        console.debug('ROLEGUARD: roles ' + route.data.roles);

        if (Array.isArray(route.data.roles)) {
            console.debug('ROLEGUARD: roles length: ' + route.data.roles.length);
            for (const role of route.data.roles) {
                console.debug('ROLEGUARD: role: ' + role);
                roles.push(Role[(<string>role)]);
            }
        } else if (typeof route.data.roles === 'string') {
            roles.push(Role[route.data.roles]);
        }

        console.debug('ROLEGUARD: return roles ' + roles);

        return roles;
    }

    protected isRoleIn(role: Role, roles: Role[]): boolean {
        return roles.includes(role);
    }

}
