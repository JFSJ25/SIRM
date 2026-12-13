import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { apiErrorMessage } from '../../core/api-error';
import { AuthService } from '../../core/auth/auth.service';
import { PasswordInput } from '../../shared/password-input/password-input';
import { isStrongPassword, weakPasswordMessage } from '../../shared/password-rules';
import { TableMark } from '../../shared/table-mark/table-mark';
import { ReservationSearchService } from '../reservations/reservation-search.service';
import { getPostLoginUrl } from './sign-in-page';

@Component({
  selector: 'app-sign-up-page',
  imports: [RouterLink, PasswordInput, TableMark],
  templateUrl: './sign-up-page.html',
  styleUrl: './account-page.css',
})
export class SignUpPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly search = inject(ReservationSearchService);
  protected readonly loading = signal(false);
  protected readonly error = signal('');

  protected submit(event: Event): void {
    event.preventDefault();
    if (this.loading()) return;
    const form = event.target as HTMLFormElement;
    const data = new FormData(form);
    const password = String(data.get('contrasena') ?? '');
    const confirmation = String(data.get('confirmacion') ?? '');

    if (!isStrongPassword(password)) {
      this.error.set(weakPasswordMessage);
      return;
    }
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
        telefono: String(data.get('telefono') ?? ''),
        contrasena: password,
      })
      .subscribe({
        next: (session) => {
          this.loading.set(false);
          // Si venía de reservar o ya eligió mesa en el inicio, continúa en Reservar
          const returnUrl =
            this.route.snapshot.queryParamMap.get('returnUrl') ??
            (this.search.criteria() ? '/reservar' : '/');
          void this.router.navigateByUrl(getPostLoginUrl(session.usuario.rol, returnUrl));
        },
        error: (error: unknown) => {
          this.loading.set(false);
          this.error.set(apiErrorMessage(error));
        },
      });
  }
}
