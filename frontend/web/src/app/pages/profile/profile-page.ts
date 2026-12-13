import { Component, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { apiErrorMessage } from '../../core/api-error';
import { AuthUser } from '../../core/auth/auth.models';
import { AuthService } from '../../core/auth/auth.service';
import { ConfirmDialog } from '../../shared/confirm-dialog/confirm-dialog';
import { PasswordInput } from '../../shared/password-input/password-input';
import { isStrongPassword, weakPasswordMessage } from '../../shared/password-rules';

// Datos de la cuenta, contraseña y eliminar cuenta (RF-05 a RF-07)
@Component({
  selector: 'app-profile-page',
  imports: [ConfirmDialog, PasswordInput],
  templateUrl: './profile-page.html',
})
export class ProfilePage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly dialog = viewChild.required(ConfirmDialog);
  protected readonly user = signal<AuthUser | null>(null);
  protected readonly notice = signal('');
  protected readonly error = signal('');
  protected readonly saving = signal(false);

  constructor() {
    this.auth.getProfile().subscribe({
      next: (user) => this.user.set(user),
      error: (error: unknown) => this.showError(apiErrorMessage(error)),
    });
  }

  protected saveProfile(event: Event): void {
    event.preventDefault();
    const data = new FormData(event.target as HTMLFormElement);
    this.start();
    this.auth
      .updateProfile({
        nombre: String(data.get('nombre') ?? ''),
        telefono: String(data.get('telefono') ?? ''),
      })
      .subscribe({
        next: (user) => {
          this.user.set(user);
          this.showNotice('Tus datos fueron actualizados.');
        },
        error: (error: unknown) => this.showError(apiErrorMessage(error)),
      });
  }

  protected changePassword(event: Event): void {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const data = new FormData(form);
    const next = String(data.get('nueva') ?? '');
    if (!isStrongPassword(next)) {
      this.showError(weakPasswordMessage);
      return;
    }
    if (next !== String(data.get('confirmacion') ?? '')) {
      this.showError('Las contraseñas no coinciden.');
      return;
    }
    this.start();
    this.auth.changePassword(String(data.get('actual') ?? ''), next).subscribe({
      next: () => {
        form.reset();
        this.showNotice('Tu contraseña fue actualizada.');
      },
      error: (error: unknown) => this.showError(apiErrorMessage(error)),
    });
  }

  protected askDelete(): void {
    this.dialog().ask(
      {
        title: '¿Eliminar tu cuenta?',
        text: 'Se borran tus datos personales. No se puede deshacer.',
        action: 'Eliminar mi cuenta',
      },
      () => this.deleteAccount(),
    );
  }

  private deleteAccount(): void {
    this.start();
    this.auth.deleteAccount().subscribe({
      next: () => void this.router.navigateByUrl('/'),
      error: (error: unknown) => this.showError(apiErrorMessage(error)),
    });
  }

  private start(): void {
    this.notice.set('');
    this.error.set('');
    this.saving.set(true);
  }

  // Los mensajes están al inicio de la página y los formularios pueden estar más abajo
  private showNotice(message: string): void {
    this.saving.set(false);
    this.notice.set(message);
    window.scrollTo(0, 0);
  }

  private showError(message: string): void {
    this.saving.set(false);
    this.notice.set('');
    this.error.set(message);
    window.scrollTo(0, 0);
  }
}
