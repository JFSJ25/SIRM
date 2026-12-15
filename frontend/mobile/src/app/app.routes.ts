import { Routes } from '@angular/router';
import { customerGuard } from './core/auth/customer.guard';

// Rutas en español, como en la web. Las cuatro pestañas cuelgan de TabsPage; el detalle y
// la modificación de una reserva también, para que la barra de pestañas siga visible.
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
  {
    path: '',
    canActivate: [customerGuard],
    loadComponent: () => import('./pages/tabs/tabs-page').then((page) => page.TabsPage),
    children: [
      {
        path: 'reservar',
        title: 'Reservar | Hermos Restobar',
        loadComponent: () =>
          import('./pages/reservations/reservation-page').then((page) => page.ReservationPage),
      },
      {
        path: 'mis-reservas',
        title: 'Mis reservas | Hermos Restobar',
        loadComponent: () =>
          import('./pages/my-reservations/my-reservations-page').then(
            (page) => page.MyReservationsPage,
          ),
      },
      {
        path: 'mis-reservas/:codigo',
        title: 'Detalle de la reserva | Hermos Restobar',
        loadComponent: () =>
          import('./pages/reservation-detail/reservation-detail-page').then(
            (page) => page.ReservationDetailPage,
          ),
      },
      {
        path: 'mis-reservas/:codigo/modificar',
        title: 'Modificar reserva | Hermos Restobar',
        loadComponent: () =>
          import('./pages/edit-reservation/edit-reservation-page').then(
            (page) => page.EditReservationPage,
          ),
      },
      {
        path: 'carta',
        title: 'La carta | Hermos Restobar',
        loadComponent: () => import('./pages/menu/menu-page').then((page) => page.MenuPage),
      },
      {
        path: 'eventos',
        title: 'Eventos | Hermos Restobar',
        loadComponent: () => import('./pages/events/events-page').then((page) => page.EventsPage),
      },
      {
        path: 'acerca',
        title: 'El restaurante | Hermos Restobar',
        loadComponent: () => import('./pages/about/about-page').then((page) => page.AboutPage),
      },
      {
        path: 'notificaciones',
        title: 'Avisos | Hermos Restobar',
        loadComponent: () =>
          import('./pages/notifications/notifications-page').then((page) => page.NotificationsPage),
      },
      {
        path: 'perfil',
        title: 'Mi perfil | Hermos Restobar',
        loadComponent: () =>
          import('./pages/profile/profile-page').then((page) => page.ProfilePage),
      },
      { path: '', pathMatch: 'full', redirectTo: 'reservar' },
    ],
  },
  { path: '**', redirectTo: '' },
];
