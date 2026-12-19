import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { AlertController, provideIonicAngular } from '@ionic/angular';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiUrl } from '../../core/api';
import { AuthUser } from '../../core/auth/auth.models';
import { ProfilePage } from './profile-page';

describe('ProfilePage', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<ProfilePage>;
  let page: HTMLElement;
  let accept: boolean;

  beforeEach(() => {
    accept = true;
    localStorage.removeItem('sirm.auth-session');
    TestBed.configureTestingModule({
      providers: [
        provideIonicAngular(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AlertController, useValue: createAlerts(() => accept) },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ProfilePage);
    fixture.detectChanges();
    page = fixture.nativeElement;
    http.expectOne(`${apiUrl}/perfil`).flush({ usuario: user() });
    fixture.detectChanges();
  });

  afterEach(() => {
    http.verify();
    localStorage.removeItem('sirm.auth-session');
  });

  function write(selector: string, value: string): void {
    const field = page.querySelector(selector) as HTMLIonInputElement;
    field.value = value;
    field.dispatchEvent(new CustomEvent('ionInput'));
    fixture.detectChanges();
  }

  function click(selector: string): void {
    (page.querySelector(selector) as HTMLElement).click();
    fixture.detectChanges();
  }

  // El diálogo se responde con promesas: se espera a que terminen antes de revisar
  async function settle(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve));
    fixture.detectChanges();
  }

  it('shows the account and saves the new name and phone (RF-05)', () => {
    expect(page.textContent).toContain('Ana Pérez');

    write('ion-input[type="tel"]', '+593 99 123 4567');
    click('.save-profile');

    const request = http.expectOne(`${apiUrl}/perfil`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({
      nombre: 'Ana Pérez',
      telefono: '+593 99 123 4567',
    });
    request.flush({ usuario: { ...user(), telefono: '+593 99 123 4567' } });
    fixture.detectChanges();

    expect(page.querySelector('[role="status"]')?.textContent).toContain('actualizados');
  });

  // RF-06: la app aplica la misma regla que la API antes de enviar nada
  it('does not send a weak password', () => {
    const fields = page.querySelectorAll('app-password-input ion-input');
    const fill = (index: number, value: string) => {
      const field = fields[index] as HTMLIonInputElement;
      field.value = value;
      field.dispatchEvent(new CustomEvent('ionInput'));
      fixture.detectChanges();
    };
    fill(0, 'Sirm2026*');
    fill(1, 'clave2026');
    fill(2, 'clave2026');
    click('.save-password');

    http.expectNone(`${apiUrl}/perfil/contrasena`);
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('de 15 a 72 caracteres');

    fill(1, 'otra frase bien larga');
    fill(2, 'otra frase bien larga');
    click('.save-password');
    const request = http.expectOne(`${apiUrl}/perfil/contrasena`);
    expect(request.request.body).toEqual({
      contrasena_actual: 'Sirm2026*',
      contrasena_nueva: 'otra frase bien larga',
    });
    request.flush({ mensaje: 'Contraseña actualizada correctamente' });
  });

  it('does not delete the account when the dialog is dismissed (RF-07)', async () => {
    accept = false;
    click('.delete-account');
    await settle();

    http.expectNone(`${apiUrl}/perfil`);
  });

  it('deletes the account when the Ionic dialog is accepted (RF-07)', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

    click('.delete-account');
    await settle();
    const request = http.expectOne(`${apiUrl}/perfil`);
    expect(request.request.method).toBe('DELETE');
    request.flush({ mensaje: 'Cuenta eliminada correctamente' });

    expect(navigate).toHaveBeenCalledWith('/ingresar');
  });

  it('shows why an account with upcoming reservations cannot be deleted', async () => {
    click('.delete-account');
    await settle();
    http
      .expectOne(`${apiUrl}/perfil`)
      .flush(
        { mensaje: 'Cancela primero tus reservas próximas.' },
        { status: 409, statusText: 'Conflict' },
      );
    fixture.detectChanges();

    expect(page.querySelector('[role="alert"]')?.textContent).toContain('reservas próximas');
  });
});

// Responde el diálogo: ejecuta el botón que acepta solo si la prueba dice que sí
function createAlerts(accepted: () => boolean): Partial<AlertController> {
  return {
    create: (options?: { buttons?: unknown[] }) =>
      Promise.resolve({
        present: () => Promise.resolve(),
        onDidDismiss: () => {
          if (accepted()) {
            const button = options?.buttons?.[1] as { handler?: () => void };
            button?.handler?.();
          }
          return Promise.resolve({});
        },
      } as HTMLIonAlertElement),
  };
}

function user(): AuthUser {
  return {
    id: '15',
    nombre: 'Ana Pérez',
    correo: 'cliente01@sirm.test',
    telefono: '0991234567',
    rol: 'cliente',
    estado: 'activo',
  };
}
