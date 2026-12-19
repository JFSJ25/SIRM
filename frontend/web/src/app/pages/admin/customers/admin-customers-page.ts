import { Component, inject, signal, viewChild } from '@angular/core';
import { finalize } from 'rxjs';
import { PasswordReset } from '../../../core/admin/admin.models';
import { AdminService } from '../../../core/admin/admin.service';
import { apiErrorMessage } from '../../../core/api-error';
import { Customer } from '../../../core/staff/staff.models';
import { StaffService } from '../../../core/staff/staff.service';
import { ConfirmDialog } from '../../../shared/confirm-dialog/confirm-dialog';
import { PasswordNotice } from '../password-notice/password-notice';

// Desactivar y reactivar cuentas de clientes (RF-52). Es una decisión manual (RN-14).
// También restablecer su contraseña (RF-59)
@Component({
  selector: 'app-admin-customers-page',
  imports: [ConfirmDialog, PasswordNotice],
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
  protected readonly passwordReset = signal<PasswordReset | null>(null);

  constructor() {
    this.load();
  }

  protected submit(event: Event): void {
    event.preventDefault();
    this.search = String(new FormData(event.target as HTMLFormElement).get('busqueda') ?? '');
    this.clearMessages();
    this.load();
  }

  protected toggleStatus(customer: Customer): void {
    const active = customer.estado === 'activo';
    this.clearMessages();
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
        text: 'Su contraseña actual deja de servir. Le enviaremos la nueva por correo y tú también la verás.',
        action: 'Restablecer contraseña',
      },
      () => {
        this.clearMessages();
        // El aviso sale al inicio de la página y el botón puede estar mucho más abajo
        this.admin
          .resetPassword(customer.id)
          .pipe(finalize(() => window.scrollTo(0, 0)))
          .subscribe({
            next: (reset) => this.passwordReset.set(reset),
            error: (error: unknown) => this.error.set(apiErrorMessage(error)),
          });
      },
    );
  }

  private clearMessages(): void {
    this.notice.set('');
    this.error.set('');
    this.passwordReset.set(null);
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
