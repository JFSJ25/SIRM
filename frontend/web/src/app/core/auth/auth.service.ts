import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap, type Observable } from 'rxjs';
import { AuthSession, LoginRequest, RegisterRequest } from './auth.models';

const sessionKey = 'sirm.auth-session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly session = signal<AuthSession | null>(this.restoreSession());

  readonly user = computed(() => this.session()?.usuario ?? null);

  get accessToken(): string | null {
    return this.session()?.token ?? null;
  }

  register(request: RegisterRequest): Observable<AuthSession> {
    return this.http
      .post<AuthSession>('/api/auth/register', request)
      .pipe(tap((session) => this.saveSession(session)));
  }

  login(request: LoginRequest): Observable<AuthSession> {
    return this.http
      .post<AuthSession>('/api/auth/login', request)
      .pipe(tap((session) => this.saveSession(session)));
  }

  logout(): void {
    this.session.set(null);
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(sessionKey);
    }
  }

  private saveSession(session: AuthSession): void {
    this.session.set(session);
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(sessionKey, JSON.stringify(session));
    }
  }

  private restoreSession(): AuthSession | null {
    if (typeof sessionStorage === 'undefined') return null;
    const value = sessionStorage.getItem(sessionKey);
    if (!value) return null;

    try {
      const session: unknown = JSON.parse(value);
      if (isAuthSession(session)) return session;
    } catch {
      sessionStorage.removeItem(sessionKey);
      return null;
    }

    sessionStorage.removeItem(sessionKey);
    return null;
  }
}

function isAuthSession(value: unknown): value is AuthSession {
  if (typeof value !== 'object' || value === null || !('token' in value) || !('usuario' in value)) {
    return false;
  }
  const user = value.usuario;
  return (
    typeof value.token === 'string' &&
    typeof user === 'object' &&
    user !== null &&
    'id' in user &&
    typeof user.id === 'string' &&
    'nombre' in user &&
    typeof user.nombre === 'string' &&
    'correo' in user &&
    typeof user.correo === 'string' &&
    'telefono' in user &&
    (typeof user.telefono === 'string' || user.telefono === null) &&
    'rol' in user &&
    ['cliente', 'personal', 'administrador'].includes(String(user.rol)) &&
    'estado' in user &&
    ['activo', 'inactivo'].includes(String(user.estado))
  );
}
