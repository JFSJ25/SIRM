import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  AlertController,
  IonButton,
  IonContent,
  IonHeader,
  IonInput,
  IonNote,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { apiErrorMessage } from '../../core/api-error';
import { AuthUser } from '../../core/auth/auth.models';
import { AuthService } from '../../core/auth/auth.service';
import { confirmAction } from '../../shared/confirm';
import { PasswordInput } from '../../shared/password-input/password-input';
import { isStrongPassword, weakPasswordMessage } from '../../shared/password-rules';

// Datos de la cuenta, contraseña y eliminar cuenta (RF-05 a RF-07)
@Component({
  selector: 'app-profile-page',
  imports: [
    IonButton,
    IonContent,
    IonHeader,
    IonInput,
    IonNote,
    IonText,
    IonTitle,
    IonToolbar,
    PasswordInput,
    RouterLink,
  ],
  templateUrl: './profile-page.html',
  styleUrl: './profile-page.css',
})
export class ProfilePage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly alerts = inject(AlertController);
  protected readonly user = signal<AuthUser | null>(null);
  // "Gabriela Torres" → "GT", para el círculo del saludo
  protected readonly initials = computed(() =>
    (this.user()?.nombre ?? '')
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join(''),
  );
  protected readonly notice = signal('');
  protected readonly error = signal('');
  protected readonly saving = signal(false);
  protected name = '';
  protected phone = '';
  protected readonly currentPassword = signal('');
  protected readonly newPassword = signal('');
  protected readonly confirmation = signal('');

  constructor() {
    this.auth.getProfile().subscribe({
      next: (user) => this.showUser(user),
      error: (error: unknown) => this.showError(apiErrorMessage(error)),
    });
  }

  protected saveProfile(): void {
    this.start();
    this.auth.updateProfile({ nombre: this.name, telefono: this.phone }).subscribe({
      next: (user) => {
        this.showUser(user);
        this.showNotice('Tus datos fueron actualizados.');
      },
      error: (error: unknown) => this.showError(apiErrorMessage(error)),
    });
  }

  protected changePassword(): void {
    // La misma regla que valida api-mobile (RF-06)
    if (!isStrongPassword(this.newPassword())) {
      this.showError(weakPasswordMessage);
      return;
    }
    if (this.newPassword() !== this.confirmation()) {
      this.showError('Las contraseñas no coinciden.');
      return;
    }
    this.start();
    this.auth.changePassword(this.currentPassword(), this.newPassword()).subscribe({
      next: () => {
        this.currentPassword.set('');
        this.newPassword.set('');
        this.confirmation.set('');
        this.showNotice('Tu contraseña fue actualizada.');
      },
      error: (error: unknown) => this.showError(apiErrorMessage(error)),
    });
  }

  protected signOut(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/ingresar');
  }

  protected async askDelete(): Promise<void> {
    const accepted = await confirmAction(this.alerts, {
      title: '¿Eliminar tu cuenta?',
      text: 'Se borran tus datos personales. No se puede deshacer.',
      action: 'Eliminar mi cuenta',
    });
    if (accepted) this.deleteAccount();
  }

  private deleteAccount(): void {
    this.start();
    this.auth.deleteAccount().subscribe({
      next: () => void this.router.navigateByUrl('/ingresar'),
      error: (error: unknown) => this.showError(apiErrorMessage(error)),
    });
  }

  private showUser(user: AuthUser): void {
    this.user.set(user);
    this.name = user.nombre;
    this.phone = user.telefono ?? '';
  }

  private start(): void {
    this.notice.set('');
    this.error.set('');
    this.saving.set(true);
  }

  private showNotice(message: string): void {
    this.saving.set(false);
    this.notice.set(message);
  }

  private showError(message: string): void {
    this.saving.set(false);
    this.notice.set('');
    this.error.set(message);
  }
}
