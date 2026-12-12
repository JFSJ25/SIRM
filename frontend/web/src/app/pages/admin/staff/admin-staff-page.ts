import { Component, inject, signal } from '@angular/core';
import { AdminApiService, adminApiErrorMessage } from '../../../core/admin/admin-api.service';

@Component({
  selector: 'app-admin-staff-page',
  templateUrl: './admin-staff-page.html',
  styleUrl: '../admin-shared.css',
})
export class AdminStaffPage {
  protected readonly data = inject(AdminApiService);
  protected readonly showForm = signal(false);
  protected readonly notice = signal('');
  protected readonly error = signal('');
  protected readonly loading = signal(true);

  constructor() {
    void this.load();
  }

  private async load(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    try {
      await this.data.loadStaff();
    } catch (error: unknown) {
      this.error.set(adminApiErrorMessage(error, 'No se pudo cargar el personal.'));
    } finally {
      this.loading.set(false);
    }
  }

  protected async addAccount(event: Event): Promise<void> {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const values = new FormData(form);
    const name = String(values.get('name') ?? '').trim();
    const email = String(values.get('email') ?? '').trim();
    const password = String(values.get('password') ?? '');
    this.error.set('');
    try {
      await this.data.createStaff(name, email, password);
      form.reset();
      this.showForm.set(false);
      this.notice.set('Cuenta de personal creada. La contraseña fue almacenada con hash.');
    } catch (error: unknown) {
      this.error.set(adminApiErrorMessage(error, 'No se pudo crear la cuenta de personal.'));
    }
  }

  protected async toggleAccount(id: number, active: boolean): Promise<void> {
    this.error.set('');
    try {
      await this.data.setStaffActive(id, !active);
      this.notice.set(active ? 'Cuenta desactivada.' : 'Cuenta reactivada.');
    } catch (error: unknown) {
      this.error.set(adminApiErrorMessage(error, 'No se pudo actualizar la cuenta.'));
    }
  }

  protected toggleForm(): void {
    this.showForm.update((visible) => !visible);
    this.notice.set('');
    this.error.set('');
  }
}
