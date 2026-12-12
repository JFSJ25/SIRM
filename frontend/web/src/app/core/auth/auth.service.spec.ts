import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AuthSession } from './auth.models';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let auth: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    sessionStorage.removeItem('sirm.auth-session');
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    sessionStorage.removeItem('sirm.auth-session');
  });

  it('creates an account and keeps the returned session for the current tab', () => {
    const session = createSession();
    auth
      .register({
        nombre: 'Ana Pérez',
        correo: 'ana@example.com',
        telefono: null,
        contrasena: 'password-seguro',
      })
      .subscribe();

    http.expectOne('/api/auth/register').flush(session);

    expect(auth.user()?.correo).toBe('ana@example.com');
    expect(sessionStorage.getItem('sirm.auth-session')).toContain(session.token);
  });

  it('adds the bearer token to API requests and clears it on logout', () => {
    const session = createSession();
    auth.login({ correo: session.usuario.correo, contrasena: 'password-seguro' }).subscribe();
    http.expectOne('/api/auth/login').flush(session);

    TestBed.inject(HttpClient).get('/api/auth/me').subscribe();
    const profileRequest = http.expectOne('/api/auth/me');
    expect(profileRequest.request.headers.get('Authorization')).toBe(`Bearer ${session.token}`);
    profileRequest.flush({ usuario: session.usuario });

    auth.logout();
    expect(auth.user()).toBeNull();
    expect(sessionStorage.getItem('sirm.auth-session')).toBeNull();
  });
});

function createSession(): AuthSession {
  return {
    token: 'test-token',
    usuario: {
      id: '1',
      nombre: 'Ana Pérez',
      correo: 'ana@example.com',
      telefono: null,
      rol: 'cliente',
      estado: 'activo',
    },
  };
}
