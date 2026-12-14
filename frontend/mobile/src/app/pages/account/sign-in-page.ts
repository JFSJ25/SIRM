import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IonButton, IonContent, IonInput, IonNote, IonText } from '@ionic/angular';
import { apiErrorMessage } from '../../core/api-error';
import { AuthService } from '../../core/auth/auth.service';
import { TableMark } from '../../shared/table-mark/table-mark';
import { PasswordInput } from '../../shared/password-input/password-input';

@Component({
  selector: 'app-sign-in-page',
  imports: [
    IonButton,
    IonContent,
    IonInput,
    IonNote,
    IonText,
    RouterLink,
    PasswordInput,
    TableMark,
  ],
  templateUrl: './sign-in-page.html',
  styleUrl: './account-page.css',
})
export class SignInPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  // Lo agrega el interceptor cuando la API rechaza el token (RNF-05)
  protected readonly expired = inject(ActivatedRoute).snapshot.queryParamMap.has('expired');
  protected readonly loading = signal(false);
  protected readonly error = signal('');
  protected email = '';
  protected readonly password = signal('');

  protected submit(): void {
    if (this.loading()) return;
    this.error.set('');
    this.loading.set(true);
    this.auth.login({ correo: this.email, contrasena: this.password() }).subscribe({
      next: () => {
        this.loading.set(false);
        // Entra directo al primer paso de la reserva (RNF-11)
        void this.router.navigateByUrl('/reservar');
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.error.set(apiErrorMessage(error));
      },
    });
  }
}
