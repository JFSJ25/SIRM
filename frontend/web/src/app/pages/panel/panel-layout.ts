import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';

interface MenuItem {
  path: string;
  icon: string;
  label: string;
}

const staffMenu: MenuItem[] = [
  { path: '/personal', icon: 'event_note', label: 'Reservas' },
  { path: '/personal/nueva', icon: 'add_circle', label: 'Nueva reserva' },
  { path: '/personal/mesas', icon: 'calendar_view_week', label: 'Mesas por hora' },
];

const adminMenu: MenuItem[] = [
  { path: '/admin/mesas', icon: 'table_restaurant', label: 'Mesas y zonas' },
  { path: '/admin/configuracion', icon: 'schedule', label: 'Horarios y reglas' },
  { path: '/admin/cierres', icon: 'event_busy', label: 'Cierres y bloqueos' },
  { path: '/admin/personal', icon: 'badge', label: 'Personal' },
  { path: '/admin/clientes', icon: 'group', label: 'Clientes' },
  { path: '/admin/reportes', icon: 'bar_chart', label: 'Reportes' },
  { path: '/admin/auditoria', icon: 'history', label: 'Auditoría' },
];

// Marco del panel de trabajo. El personal ve las reservas; el administrador, además, el local
@Component({
  selector: 'app-panel-layout',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './panel-layout.html',
  styleUrl: './panel-layout.css',
})
export class PanelLayout {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly user = this.auth.user;
  protected readonly isAdmin = this.user()?.rol === 'administrador';
  protected readonly menuOpen = signal(false);
  protected readonly groups = this.isAdmin
    ? [
        {
          title: 'Servicio',
          items: [{ path: '/admin', icon: 'today', label: 'Resumen de hoy' }, ...staffMenu],
        },
        { title: 'Restaurante', items: adminMenu.slice(0, 3) },
        { title: 'Cuentas', items: adminMenu.slice(3, 5) },
        { title: 'Seguimiento', items: adminMenu.slice(5) },
      ]
    : [{ title: 'Servicio', items: staffMenu }];

  protected logout(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/');
  }
}
