import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/statistics/statistics').then((m) => m.Statistics),
  },
];
