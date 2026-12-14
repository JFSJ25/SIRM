import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiUrl } from '../api';
import { AuthSession } from './auth.models';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let auth: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.removeItem('sirm.auth-session');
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
    localStorage.removeItem('sirm.auth-session');
  });

  it('talks to api-mobile, in the port 3001', () => {
    expect(apiUrl).toBe('http://localhost:3001/api');
  });

  // El token dura 7 días: se guarda en el dispositivo, no solo mientras la app esté abierta
  it('creates an account and keeps the session in the device', () => {
    const session = createSession();
    auth
      .register({
        nombre: 'Ana Pérez',
        correo: 'ana@example.com',
        telefono: '0991234567',
        contrasena: 'Clave2026*',
      })
      .subscribe();

    http.expectOne(`${apiUrl}/auth/registro`).flush(session);

    expect(auth.user()?.correo).toBe('ana@example.com');
    expect(localStorage.getItem('sirm.auth-session')).toContain(session.token);
  });

  it('adds the bearer token to the requests and clears it on sign out', () => {
    const session = createSession();
    auth.login({ correo: session.usuario.correo, contrasena: 'Clave2026*' }).subscribe();
    http.expectOne(`${apiUrl}/auth/ingresar`).flush(session);

    TestBed.inject(HttpClient).get(`${apiUrl}/perfil`).subscribe();
    const profileRequest = http.expectOne(`${apiUrl}/perfil`);
    expect(profileRequest.request.headers.get('Authorization')).toBe(`Bearer ${session.token}`);
    profileRequest.flush({ usuario: session.usuario });

    auth.logout();
    expect(auth.user()).toBeNull();
    expect(localStorage.getItem('sirm.auth-session')).toBeNull();
  });

  it('closes the session and goes to sign in when the API rejects the token', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const session = createSession();
    auth.login({ correo: session.usuario.correo, contrasena: 'Clave2026*' }).subscribe();
    http.expectOne(`${apiUrl}/auth/ingresar`).flush(session);

    auth.getProfile().subscribe({ error: () => undefined });
    http
      .expectOne(`${apiUrl}/perfil`)
      .flush({ mensaje: 'Inicia sesión para continuar' }, { status: 401, statusText: 'No' });

    expect(auth.user()).toBeNull();
    expect(navigate).toHaveBeenCalledWith(['/ingresar'], { queryParams: { expired: true } });
  });

  it('does not go to sign in when the password is wrong', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    auth.login({ correo: 'ana@example.com', contrasena: 'otra' }).subscribe({
      error: () => undefined,
    });
    http
      .expectOne(`${apiUrl}/auth/ingresar`)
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
