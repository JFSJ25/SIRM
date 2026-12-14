import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiUrl } from '../../core/api';
import { SignInPage } from './sign-in-page';

describe('SignInPage', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<SignInPage>;
  let page: HTMLElement;

  beforeEach(() => {
    localStorage.removeItem('sirm.auth-session');
    TestBed.configureTestingModule({
      providers: [
        provideIonicAngular(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(SignInPage);
    fixture.detectChanges();
    page = fixture.nativeElement;
  });

  afterEach(() => {
    http.verify();
    localStorage.removeItem('sirm.auth-session');
  });

  // Los campos son de Ionic: avisan lo escrito con el evento ionInput
  function write(selector: string, value: string): void {
    const field = page.querySelector(selector) as HTMLIonInputElement;
    field.value = value;
    field.dispatchEvent(new CustomEvent('ionInput'));
    fixture.detectChanges();
  }

  function signIn(): void {
    write('ion-input[type="email"]', 'cliente01@sirm.test');
    write('app-password-input ion-input', 'Sirm2026*');
    (page.querySelector('.submit-button') as HTMLIonButtonElement).click();
    fixture.detectChanges();
  }

  it('signs in and goes to the first step of a reservation', () => {
    const navigate = vi
      .spyOn(TestBed.inject(Router), 'navigateByUrl')
      .mockResolvedValue(true);
    signIn();

    const request = http.expectOne(`${apiUrl}/auth/ingresar`);
    expect(request.request.body).toEqual({
      correo: 'cliente01@sirm.test',
      contrasena: 'Sirm2026*',
    });
    request.flush({
      token: 'test-token',
      usuario: {
        id: '1',
        nombre: 'Ana Pérez',
        correo: 'cliente01@sirm.test',
        telefono: '0991234567',
        rol: 'cliente',
        estado: 'activo',
      },
    });

    expect(navigate).toHaveBeenCalledWith('/reservar');
  });

  // CP-17: una cuenta de personal recibe 403 de api-mobile y la app muestra su mensaje
  it('shows the message of the API when the account is not a customer', () => {
    signIn();
    http.expectOne(`${apiUrl}/auth/ingresar`).flush(
      { mensaje: 'Esta aplicación es solo para clientes. Usa la página web' },
      { status: 403, statusText: 'Forbidden' },
    );
    fixture.detectChanges();

    expect(page.querySelector('[role="alert"]')?.textContent).toContain('solo para clientes');
  });
});
