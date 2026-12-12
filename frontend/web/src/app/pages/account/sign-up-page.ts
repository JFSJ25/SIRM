import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-sign-up-page',
  imports: [RouterLink],
  templateUrl: './sign-up-page.html',
  styleUrl: './account-page.css',
})
export class SignUpPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly loading = signal(false);
  protected readonly error = signal('');

  protected submit(event: Event): void {
    event.preventDefault();
    if (this.loading()) return;
    const form = event.target as HTMLFormElement;
    const data = new FormData(form);
    const password = String(data.get('contrasena') ?? '');
    const confirmation = String(data.get('confirmacion') ?? '');

    if (password !== confirmation) {
      this.error.set('Las contraseñas no coinciden.');
      return;
    }

    this.error.set('');
    this.loading.set(true);
    this.auth
      .register({
        nombre: String(data.get('nombre') ?? ''),
        correo: String(data.get('correo') ?? ''),
        telefono: String(data.get('telefono') ?? '') || null,
        contrasena: password,
      })
      .subscribe({
        next: () => {
          this.loading.set(false);
          void this.router.navigateByUrl('/');
        },
        error: (error: unknown) => {
          this.loading.set(false);
          this.error.set(this.errorMessage(error, 'No se pudo crear la cuenta. Intenta de nuevo.'));
        },
      });
  }

  private errorMessage(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse && typeof error.error?.error?.mensaje === 'string') {
      return error.error.error.mensaje;
    }
    return fallback;
  }
}
