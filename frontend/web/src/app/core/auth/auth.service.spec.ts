import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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
        telefono: '0991234567',
        contrasena: 'password-seguro',
      })
      .subscribe();

    http.expectOne('/api/auth/registro').flush(session);

    expect(auth.user()?.correo).toBe('ana@example.com');
    expect(sessionStorage.getItem('sirm.auth-session')).toContain(session.token);
  });

  it('adds the bearer token to API requests and clears it on logout', () => {
    const session = createSession();
    auth.login({ correo: session.usuario.correo, contrasena: 'password-seguro' }).subscribe();
    http.expectOne('/api/auth/ingresar').flush(session);

    TestBed.inject(HttpClient).get('/api/perfil').subscribe();
    const profileRequest = http.expectOne('/api/perfil');
    expect(profileRequest.request.headers.get('Authorization')).toBe(`Bearer ${session.token}`);
    profileRequest.flush({ usuario: session.usuario });

    auth.logout();
    expect(auth.user()).toBeNull();
    expect(sessionStorage.getItem('sirm.auth-session')).toBeNull();
  });

  it('closes the session and goes to sign in when the API rejects the token', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const session = createSession();
    auth.login({ correo: session.usuario.correo, contrasena: 'password-seguro' }).subscribe();
    http.expectOne('/api/auth/ingresar').flush(session);

    auth.getProfile().subscribe({ error: () => undefined });
    http
      .expectOne('/api/perfil')
      .flush({ mensaje: 'Inicia sesión para continuar' }, { status: 401, statusText: 'No' });

    expect(auth.user()).toBeNull();
    expect(navigate).toHaveBeenCalledWith(['/ingresar'], {
      queryParams: { expired: true, returnUrl: '/' },
    });
  });

  it('does not redirect when the password is wrong', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    auth.login({ correo: 'ana@example.com', contrasena: 'otra' }).subscribe({
      error: () => undefined,
    });
    http
      .expectOne('/api/auth/ingresar')
      .flush({ mensaje: 'Correo o contraseña incorrectos' }, { status: 401, statusText: 'No' });

    expect(navigate).not.toHaveBeenCalled();
  });
});

function createSession(): AuthSession {
  return {
    token: 'test-token',
    usuario: {
      id: '1',
      nombre: 'Ana Pérez',
      correo: 'ana@example.com',
      telefono: '0991234567',
      rol: 'cliente',
      estado: 'activo',
    },
  };
}
