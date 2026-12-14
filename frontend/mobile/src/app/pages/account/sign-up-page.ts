import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IonButton, IonContent, IonInput, IonText } from '@ionic/angular';
import { apiErrorMessage } from '../../core/api-error';
import { AuthService } from '../../core/auth/auth.service';
import { TableMark } from '../../shared/table-mark/table-mark';
import { PasswordInput } from '../../shared/password-input/password-input';
import { isStrongPassword, weakPasswordMessage } from '../../shared/password-rules';

@Component({
  selector: 'app-sign-up-page',
  imports: [IonButton, IonContent, IonInput, IonText, RouterLink, PasswordInput, TableMark],
  templateUrl: './sign-up-page.html',
  styleUrl: './account-page.css',
})
export class SignUpPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly loading = signal(false);
  protected readonly error = signal('');
  protected name = '';
  protected email = '';
  protected phone = '';
  protected readonly password = signal('');
  protected readonly confirmation = signal('');

  protected submit(): void {
    if (this.loading()) return;

    // La misma regla que valida api-mobile: así el aviso llega antes de enviar
    if (!isStrongPassword(this.password())) {
      this.error.set(weakPasswordMessage);
      return;
    }
    if (this.password() !== this.confirmation()) {
      this.error.set('Las contraseñas no coinciden.');
      return;
    }

    this.error.set('');
    this.loading.set(true);
    this.auth
      .register({
        nombre: this.name,
        correo: this.email,
        telefono: this.phone,
        contrasena: this.password(),
      })
      .subscribe({
        next: () => {
          this.loading.set(false);
          void this.router.navigateByUrl('/reservar');
        },
        error: (error: unknown) => {
          this.loading.set(false);
          this.error.set(apiErrorMessage(error));
        },
      });
  }
}
