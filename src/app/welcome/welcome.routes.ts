


import {Routes} from '@angular/router';


import {AuthGuard} from '../auth/auth.guard';
import {ComponentMode} from '../shared';






export const WelcomeRoutes: Routes = [
    {
      path: 'welcome',
      loadComponent: () => import('./welcome.component').then(m => m.WelcomeComponent),
      children: [
        { path: '', redirectTo: 'login', pathMatch: 'full'  },
        { path: 'login', loadComponent: () => import('../shared/login/login.component').then(m => m.LoginComponent)},
        { path: 'registration', loadComponent: () => import('../shared/registration/registration.component').then(m => m.RegistrationComponent) }
      ]
    },
    { path: 'logout', loadComponent: () => import('./logout/logout.component').then(m => m.LogoutComponent) },
    { path: 'profile', loadComponent: () => import('./profile/profile.component').then(m => m.ProfileComponent), canActivate: [AuthGuard], data: {mode: ComponentMode.VIEW} },
    { path: 'complete', loadComponent: () => import('./complete/complete.component').then(m => m.CompleteComponent), canActivate: [AuthGuard] },
    { path: 'terms-acceptance', loadComponent: () => import('./terms-acceptance/terms-acceptance.component').then(m => m.TermsAcceptanceComponent), canActivate: [AuthGuard]},
    { path: 'reset/:token', loadComponent: () => import('./passwordreset/password-reset.component').then(m => m.PasswordResetComponent) },
    { path: 'privacy', loadComponent: () => import('./policy-subpage/policy-subpage.component').then(m => m.PolicySubpageComponent)},
    { path: 'aup', loadComponent: () => import('./policy-subpage/policy-subpage.component').then(m => m.PolicySubpageComponent)},
    { path: 'about', loadComponent: () => import('../shared/about/about.component').then(m => m.AboutComponent)}
];
