import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/auth/auth.service';
import type { UserRole } from '../../core/auth/auth.models';

@Component({
  selector: 'app-sign-in-page',
  imports: [RouterLink],
  templateUrl: './sign-in-page.html',
  styleUrl: './account-page.css',
})
export class SignInPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  protected readonly loading = signal(false);
  protected readonly error = signal('');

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
          const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
          void this.router.navigateByUrl(getPostLoginUrl(session.usuario.rol, returnUrl));
        },
        error: (error: unknown) => {
          this.loading.set(false);
          this.error.set(this.errorMessage(error, 'No se pudo iniciar sesión. Intenta de nuevo.'));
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

export function getPostLoginUrl(role: UserRole, returnUrl: string | null): string {
  const path = returnUrl?.split(/[?#]/, 1)[0];
  const isInternalPath =
    path?.startsWith('/') &&
    !path.startsWith('//') &&
    !path.includes('\\') &&
    !/[\u0000-\u001f]/.test(path);

  if (returnUrl && path && isInternalPath) {
    if (path === '/') return returnUrl;
    if (role === 'administrador' && isRouteWithin(path, '/admin')) return returnUrl;
    if (
      role === 'cliente' &&
      (isRouteWithin(path, '/reservar') || isRouteWithin(path, '/mis-reservas'))
    ) {
      return returnUrl;
    }
  }

  if (role === 'administrador') return '/admin';
  if (role === 'cliente') return '/mis-reservas';
  return '/';
}

function isRouteWithin(path: string, route: string): boolean {
  return path === route || path.startsWith(`${route}/`);
}
