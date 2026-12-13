import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { apiErrorMessage } from '../../core/api-error';
import { AuthService } from '../../core/auth/auth.service';
import type { UserRole } from '../../core/auth/auth.models';
import { PasswordInput } from '../../shared/password-input/password-input';
import { TableMark } from '../../shared/table-mark/table-mark';
import { ReservationSearchService } from '../reservations/reservation-search.service';

@Component({
  selector: 'app-sign-in-page',
  imports: [RouterLink, PasswordInput, TableMark],
  templateUrl: './sign-in-page.html',
  styleUrl: './account-page.css',
})
export class SignInPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly search = inject(ReservationSearchService);
  protected readonly loading = signal(false);
  protected readonly error = signal('');
  // Lo agrega el interceptor cuando la API rechaza el token
  protected readonly expired = this.route.snapshot.queryParamMap.has('expired');
  // Viene de Reservar o ya eligió mesa en el inicio
  protected readonly fromReservation =
    this.route.snapshot.queryParamMap.get('returnUrl')?.startsWith('/reservar') ||
    this.search.criteria() !== null;

  protected submit(event: Event): void {
    event.preventDefault();
    if (this.loading()) return;
    const data = new FormData(event.target as HTMLFormElement);
    this.error.set('');
    this.loading.set(true);
    this.auth
      .login({
        correo: String(data.get('correo') ?? ''),
        contrasena: String(data.get('contrasena') ?? ''),
      })
      .subscribe({
        next: (session) => {
          this.loading.set(false);
          // Sin página de regreso, el cliente que ya eligió mesa en el inicio sigue en Reservar
          const returnUrl =
            this.route.snapshot.queryParamMap.get('returnUrl') ??
            (this.search.criteria() ? '/reservar' : null);
          void this.router.navigateByUrl(getPostLoginUrl(session.usuario.rol, returnUrl));
        },
        error: (error: unknown) => {
          this.loading.set(false);
          this.error.set(apiErrorMessage(error));
        },
      });
  }
}

// Páginas a las que cada rol puede volver después de ingresar
const allowedRoutes: Record<UserRole, string[]> = {
  cliente: ['/reservar', '/mis-reservas', '/perfil', '/notificaciones'],
  personal: ['/personal'],
  administrador: ['/admin', '/personal'],
};

export function getPostLoginUrl(role: UserRole, returnUrl: string | null): string {
  const path = returnUrl?.split(/[?#]/, 1)[0];
  const isInternalPath =
    path?.startsWith('/') &&
    !path.startsWith('//') &&
    !path.includes('\\') &&
    !/[\u0000-\u001f]/.test(path);

  if (returnUrl && path && isInternalPath) {
    if (path === '/') return returnUrl;
    if (allowedRoutes[role].some((route) => isRouteWithin(path, route))) return returnUrl;
  }

  if (role === 'administrador') return '/admin';
  if (role === 'personal') return '/personal';
  return '/mis-reservas';
}

function isRouteWithin(path: string, route: string): boolean {
  return path === route || path.startsWith(`${route}/`);
}
