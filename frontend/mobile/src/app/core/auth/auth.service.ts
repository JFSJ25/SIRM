import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, tap, type Observable } from 'rxjs';
import { apiUrl } from '../api';
import {
  AuthSession,
  AuthUser,
  LoginRequest,
  ProfileRequest,
  RegisterRequest,
} from './auth.models';

// La sesión se guarda en el dispositivo (localStorage del WebView), no en sessionStorage
// como en la web: el token dura 7 días y el cliente no debería escribir su contraseña
// cada vez que abre la app. Al vencer, la API responde 401 y el interceptor la cierra.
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
      .post<AuthSession>(`${apiUrl}/auth/registro`, request)
      .pipe(tap((session) => this.saveSession(session)));
  }

  login(request: LoginRequest): Observable<AuthSession> {
    return this.http
      .post<AuthSession>(`${apiUrl}/auth/ingresar`, request)
      .pipe(tap((session) => this.saveSession(session)));
  }

  logout(): void {
    this.session.set(null);
    localStorage.removeItem(sessionKey);
  }

  getProfile(): Observable<AuthUser> {
    return this.http
      .get<{ usuario: AuthUser }>(`${apiUrl}/perfil`)
      .pipe(map((response) => response.usuario));
  }

  // También actualiza la sesión guardada, para que el saludo muestre el nombre nuevo
  updateProfile(request: ProfileRequest): Observable<AuthUser> {
    return this.http.put<{ usuario: AuthUser }>(`${apiUrl}/perfil`, request).pipe(
      map((response) => response.usuario),
      tap((usuario) => this.saveSession({ usuario, token: this.accessToken! })),
    );
  }

  changePassword(current: string, next: string): Observable<unknown> {
    return this.http.put(`${apiUrl}/perfil/contrasena`, {
      contrasena_actual: current,
      contrasena_nueva: next,
    });
  }

  deleteAccount(): Observable<unknown> {
    return this.http.delete(`${apiUrl}/perfil`).pipe(tap(() => this.logout()));
  }

  private saveSession(session: AuthSession): void {
    this.session.set(session);
    localStorage.setItem(sessionKey, JSON.stringify(session));
  }

  // Lo guardado puede ser de una versión anterior de la app: si no tiene la forma
  // esperada se descarta y el cliente vuelve a ingresar
  private restoreSession(): AuthSession | null {
    const value = localStorage.getItem(sessionKey);
    if (!value) return null;

    try {
      const session: unknown = JSON.parse(value);
      if (isAuthSession(session)) return session;
    } catch {
      localStorage.removeItem(sessionKey);
      return null;
    }

    localStorage.removeItem(sessionKey);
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
    'rol' in user &&
    user.rol === 'cliente'
  );
}
