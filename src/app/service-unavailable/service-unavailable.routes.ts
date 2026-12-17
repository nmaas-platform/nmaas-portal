import {Routes} from "@angular/router";


export const ServiceUnavailableRoutes: Routes = [
  {
    path: 'service-unavailable',
    loadComponent: () => import('./service-unavailable.component').then(m => m.ServiceUnavailableComponent)
  },
];
