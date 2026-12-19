import { Component, inject, signal, viewChild } from '@angular/core';
import { finalize, type Observable } from 'rxjs';
import { PasswordReset, StaffAccount } from '../../../core/admin/admin.models';
import { AdminService } from '../../../core/admin/admin.service';
import { apiErrorMessage } from '../../../core/api-error';
import { ConfirmDialog } from '../../../shared/confirm-dialog/confirm-dialog';
import { PasswordInput } from '../../../shared/password-input/password-input';
import { isStrongPassword, weakPasswordMessage } from '../../../shared/password-rules';
import { PasswordNotice } from '../password-notice/password-notice';

// Cuentas del personal de sala (RF-51) y restablecer su contraseña (RF-59)
@Component({
  selector: 'app-admin-staff-page',
  imports: [ConfirmDialog, PasswordNotice, PasswordInput],
  templateUrl: './admin-staff-page.html',
})
export class AdminStaffPage {
  private readonly admin = inject(AdminService);
  private readonly dialog = viewChild.required(ConfirmDialog);
  protected readonly accounts = signal<StaffAccount[]>([]);
  // Cuenta del formulario: 'new' al crear, null si está cerrado
  protected readonly editing = signal<StaffAccount | 'new' | null>(null);
  protected readonly loading = signal(true);
  protected readonly notice = signal('');
  protected readonly error = signal('');
  protected readonly passwordReset = signal<PasswordReset | null>(null);

  constructor() {
    this.load();
  }

  protected openForm(account: StaffAccount | 'new'): void {
    this.clearMessages();
    this.editing.set(account);
  }

  // Datos con los que empieza el formulario
  protected formValues(): Partial<StaffAccount> {
    const account = this.editing();
    return account === 'new' || account === null ? {} : account;
  }

  protected submit(event: Event): void {
    event.preventDefault();
    const data = new FormData(event.target as HTMLFormElement);
    const password = String(data.get('contrasena'));
    // Al editar puede quedar vacía: conserva la contraseña anterior
    if (password && !isStrongPassword(password)) {
      this.clearMessages();
      this.error.set(weakPasswordMessage);
      return;
    }
    const request = {
      nombre: String(data.get('nombre')),
      correo: String(data.get('correo')),
      ...(password && { contrasena: password }),
    };
    const account = this.editing();
    if (account === 'new') {
      this.save(this.admin.createStaff(request), 'Cuenta creada.');
    } else if (account) {
      this.save(this.admin.updateStaff(account.id, request), 'Cuenta modificada.');
    }
  }

  protected toggleStatus(account: StaffAccount): void {
    const active = account.estado === 'activo';
    this.save(
      this.admin.setAccountStatus(account.id, active ? 'inactivo' : 'activo'),
      `La cuenta de ${account.nombre} quedó ${active ? 'desactivada' : 'activa'}.`,
    );
  }

  // El personal no cambia su propia contraseña: si quiere otra, se la asigna el administrador
  protected askResetPassword(account: StaffAccount): void {
    this.dialog().ask(
      {
        title: `¿Restablecer la contraseña de ${account.nombre}?`,
        text: 'Su contraseña actual deja de servir. Le enviaremos la nueva por correo y tú también la verás.',
        action: 'Restablecer contraseña',
      },
      () => {
        this.clearMessages();
        // El aviso sale al inicio de la página y el botón puede estar mucho más abajo
        this.admin
          .resetPassword(account.id)
          .pipe(finalize(() => window.scrollTo(0, 0)))
          .subscribe({
            next: (reset) => this.passwordReset.set(reset),
            error: (error: unknown) => this.error.set(apiErrorMessage(error)),
          });
      },
    );
  }

  private save(request: Observable<unknown>, message: string): void {
    this.clearMessages();
    request.subscribe({
      next: () => {
        this.editing.set(null);
        this.notice.set(message);
        this.load();
      },
      error: (error: unknown) => this.error.set(apiErrorMessage(error)),
    });
  }

  private clearMessages(): void {
    this.notice.set('');
    this.error.set('');
    this.passwordReset.set(null);
  }

  private load(): void {
    this.admin.getStaff().subscribe({
      next: (accounts) => {
        this.accounts.set(accounts);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error));
        this.loading.set(false);
      },
    });
  }
}
