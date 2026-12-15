import { Routes } from '@angular/router';
import { customerGuard } from './core/auth/customer.guard';
import { adminGuard } from './core/auth/admin.guard';
import { staffGuard } from './core/auth/staff.guard';

export const routes: Routes = [
  {
    path: '',
    title: 'Hermos Restobar | Inicio',
    loadComponent: () => import('./pages/home/home-page').then((page) => page.HomePage),
  },
  {
    path: 'menu',
    title: 'La carta | Hermos Restobar',
    loadComponent: () => import('./pages/public/menu-page').then((page) => page.MenuPage),
  },
  {
    path: 'acerca',
    title: 'Acerca de nosotros | Hermos Restobar',
    loadComponent: () => import('./pages/public/about-page').then((page) => page.AboutPage),
  },
  {
    path: 'eventos',
    title: 'Eventos y celebraciones | Hermos Restobar',
    loadComponent: () => import('./pages/public/events-page').then((page) => page.EventsPage),
  },
  {
    path: 'contacto',
    title: 'Contacto | Hermos Restobar',
    loadComponent: () => import('./pages/public/contact-page').then((page) => page.ContactPage),
  },
  {
    path: 'politicas',
    title: 'Políticas y privacidad | Hermos Restobar',
    loadComponent: () => import('./pages/public/policies-page').then((page) => page.PoliciesPage),
  },
  {
    path: 'faq',
    title: 'Preguntas frecuentes | Hermos Restobar',
    loadComponent: () => import('./pages/public/faq-page').then((page) => page.FaqPage),
  },
  {
    path: 'reservar',
    title: 'Reservar | Hermos Restobar',
    canActivate: [customerGuard],
    loadComponent: () =>
      import('./pages/reservations/reservation-page').then((page) => page.ReservationPage),
  },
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
    path: 'recordatorio',
    title: 'Recordatorio | Hermos Restobar',
    loadComponent: () => import('./pages/reminder/reminder-page').then((page) => page.ReminderPage),
  },
  {
    path: 'mis-reservas',
    title: 'Mis reservas | Hermos Restobar',
    canActivate: [customerGuard],
    loadComponent: () =>
      import('./pages/my-reservations/my-reservations-page').then(
        (page) => page.MyReservationsPage,
      ),
  },
  {
    path: 'mis-reservas/:codigo',
    title: 'Detalle de la reserva | Hermos Restobar',
    canActivate: [customerGuard],
    loadComponent: () =>
      import('./pages/reservation-detail/reservation-detail-page').then(
        (page) => page.ReservationDetailPage,
      ),
  },
  {
    path: 'mis-reservas/:codigo/modificar',
    title: 'Modificar reserva | Hermos Restobar',
    canActivate: [customerGuard],
    loadComponent: () =>
      import('./pages/edit-reservation/edit-reservation-page').then(
        (page) => page.EditReservationPage,
      ),
  },
  {
    path: 'perfil',
    title: 'Mi perfil | Hermos Restobar',
    canActivate: [customerGuard],
    loadComponent: () => import('./pages/profile/profile-page').then((page) => page.ProfilePage),
  },
  {
    path: 'notificaciones',
    title: 'Notificaciones | Hermos Restobar',
    canActivate: [customerGuard],
    loadComponent: () =>
      import('./pages/notifications/notifications-page').then((page) => page.NotificationsPage),
  },
  {
    path: 'personal',
    canActivate: [staffGuard],
    loadComponent: () => import('./pages/panel/panel-layout').then((page) => page.PanelLayout),
    children: [
      {
        path: '',
        title: 'Reservas del día | Hermos Restobar',
        loadComponent: () =>
          import('./pages/staff/staff-reservations/staff-reservations-page').then(
            (page) => page.StaffReservationsPage,
          ),
      },
      {
        path: 'nueva',
        title: 'Nueva reserva | Hermos Restobar',
        loadComponent: () =>
          import('./pages/staff/new-reservation/new-reservation-page').then(
            (page) => page.NewReservationPage,
          ),
      },
      {
        path: 'mesas',
        title: 'Mesas por hora | Hermos Restobar',
        loadComponent: () =>
          import('./pages/staff/table-grid/table-grid-page').then((page) => page.TableGridPage),
      },
      {
        path: 'reservas/:codigo/modificar',
        title: 'Modificar reserva | Hermos Restobar',
        loadComponent: () =>
          import('./pages/staff/edit-reservation/staff-edit-reservation-page').then(
            (page) => page.StaffEditReservationPage,
          ),
      },
    ],
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./pages/panel/panel-layout').then((page) => page.PanelLayout),
    children: [
      {
        path: '',
        title: 'Resumen | Administración',
        loadComponent: () =>
          import('./pages/admin/overview/admin-overview-page').then(
            (page) => page.AdminOverviewPage,
          ),
      },
      {
        path: 'mesas',
        title: 'Mesas | Administración',
        loadComponent: () =>
          import('./pages/admin/tables/admin-tables-page').then((page) => page.AdminTablesPage),
      },
      {
        path: 'configuracion',
        title: 'Configuración | Administración',
        loadComponent: () =>
          import('./pages/admin/settings/admin-settings-page').then(
            (page) => page.AdminSettingsPage,
          ),
      },
      {
        path: 'cierres',
        title: 'Cierres y bloqueos | Administración',
        loadComponent: () =>
          import('./pages/admin/closures/admin-closures-page').then(
            (page) => page.AdminClosuresPage,
          ),
      },
      {
        path: 'clientes',
        title: 'Clientes | Administración',
        loadComponent: () =>
          import('./pages/admin/customers/admin-customers-page').then(
            (page) => page.AdminCustomersPage,
          ),
      },
      {
        path: 'personal',
        title: 'Personal | Administración',
        loadComponent: () =>
          import('./pages/admin/staff/admin-staff-page').then((page) => page.AdminStaffPage),
      },
      {
        path: 'reportes',
        title: 'Reportes | Administración',
        loadComponent: () =>
          import('./pages/admin/reports/admin-reports-page').then((page) => page.AdminReportsPage),
      },
      {
        path: 'auditoria',
        title: 'Auditoría | Administración',
        loadComponent: () =>
          import('./pages/admin/audit/admin-audit-page').then((page) => page.AdminAuditPage),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
