import { Component, inject, signal } from '@angular/core';
import { AdminService } from '../../../core/admin/admin.service';
import { apiErrorMessage } from '../../../core/api-error';
import { Customer } from '../../../core/staff/staff.models';
import { StaffService } from '../../../core/staff/staff.service';

// Desactivar y reactivar cuentas de clientes (RF-52). Es una decisión manual (RN-14)
@Component({
  selector: 'app-admin-customers-page',
  templateUrl: './admin-customers-page.html',
})
export class AdminCustomersPage {
  private readonly admin = inject(AdminService);
  private readonly staff = inject(StaffService);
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
