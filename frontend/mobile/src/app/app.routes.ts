import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'ingresar',
    title: 'Ingresar | Hermos Restobar',
    loadComponent: () => import('./pages/account/sign-in-page').then((page) => page.SignInPage),
  },
  {
    path: 'crear-cuenta',
    title: 'Crear cuenta | Hermos Restobar',
    loadComponent: () => import('./pages/account/sign-up-page').then((page) => page.SignUpPage),
  },
  { path: '', pathMatch: 'full', redirectTo: 'ingresar' },
  { path: '**', redirectTo: 'ingresar' },
];
