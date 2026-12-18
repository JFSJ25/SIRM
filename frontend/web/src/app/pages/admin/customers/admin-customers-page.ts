import { Component, inject, signal, viewChild } from '@angular/core';
import { AdminService } from '../../../core/admin/admin.service';
import { apiErrorMessage } from '../../../core/api-error';
import { Customer } from '../../../core/staff/staff.models';
import { StaffService } from '../../../core/staff/staff.service';
import { ConfirmDialog } from '../../../shared/confirm-dialog/confirm-dialog';

// Desactivar y reactivar cuentas de clientes (RF-52). Es una decisión manual (RN-14).
// También restablecer su contraseña (RF-59)
@Component({
  selector: 'app-admin-customers-page',
  imports: [ConfirmDialog],
  templateUrl: './admin-customers-page.html',
})
export class AdminCustomersPage {
  private readonly admin = inject(AdminService);
  private readonly staff = inject(StaffService);
  private readonly dialog = viewChild.required(ConfirmDialog);
  private search = ''; // vacío: todos los clientes
  protected readonly customers = signal<Customer[]>([]);
  protected readonly loading = signal(true);
  protected readonly notice = signal('');
  protected readonly error = signal('');

  constructor() {
    this.load();
  }

  protected submit(event: Event): void {
    event.preventDefault();
    this.search = String(new FormData(event.target as HTMLFormElement).get('busqueda') ?? '');
    this.notice.set('');
    this.error.set('');
    this.load();
  }

  protected toggleStatus(customer: Customer): void {
    const active = customer.estado === 'activo';
    this.notice.set('');
    this.error.set('');
    this.admin.setAccountStatus(customer.id, active ? 'inactivo' : 'activo').subscribe({
      next: () => {
        this.notice.set(
          `La cuenta de ${customer.nombre} quedó ${active ? 'desactivada' : 'activa'}.`,
        );
        this.load();
      },
      error: (error: unknown) => this.error.set(apiErrorMessage(error)),
    });
  }

  protected askResetPassword(customer: Customer): void {
    this.dialog().ask(
      {
        title: `¿Restablecer la contraseña de ${customer.nombre}?`,
        text: 'Su contraseña actual deja de servir. Comunícale la nueva por teléfono o en persona.',
        action: 'Restablecer contraseña',
      },
      () => {
        this.notice.set('');
        this.error.set('');
        this.admin.resetPassword(customer.id).subscribe({
          next: (password) =>
            this.notice.set(
              `La contraseña de ${customer.nombre} ahora es ${password}. Pídele que la cambie en Mi perfil.`,
            ),
          error: (error: unknown) => this.error.set(apiErrorMessage(error)),
        });
      },
    );
  }

  private load(): void {
    this.staff.searchCustomers(this.search).subscribe({
      next: (customers) => {
        this.customers.set(customers);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error));
        this.loading.set(false);
      },
    });
  }
}
