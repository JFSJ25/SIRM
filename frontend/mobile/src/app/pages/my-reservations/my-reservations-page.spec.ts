import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AlertController, provideIonicAngular } from '@ionic/angular';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiUrl } from '../../core/api';
import { CustomerReservation } from '../../core/reservations/reservation.models';
import { MyReservationsPage } from './my-reservations-page';

describe('MyReservationsPage', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<MyReservationsPage>;
  let page: HTMLElement;
  // El diálogo de Ionic se abre de verdad en el teléfono; en la prueba se responde "sí"
  let accept: boolean;

  beforeEach(() => {
    accept = true;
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
    fixture = TestBed.createComponent(MyReservationsPage);
    fixture.detectChanges();
    page = fixture.nativeElement;
  });

  afterEach(() => http.verify());

  function load(reservations: CustomerReservation[]): void {
    http.expectOne(`${apiUrl}/reservas/mias`).flush({ reservas: reservations });
    fixture.detectChanges();
  }

  // El diálogo se responde con promesas: se espera a que terminen antes de revisar
  async function settle(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve));
    fixture.detectChanges();
  }

  function selectTab(tab: string): void {
    const segment = page.querySelector('ion-segment') as HTMLIonSegmentElement;
    segment.dispatchEvent(new CustomEvent('ionChange', { detail: { value: tab } }));
    fixture.detectChanges();
  }

  const codes = () =>
    Array.from(page.querySelectorAll('.code')).map((element) => element.textContent?.trim());

  it('separates upcoming reservations from the history (RF-18)', () => {
    load([reservation('RES-1', true, '2027-02-10'), reservation('RES-2', false, '2026-11-01')]);

    expect(codes()).toEqual(['RES-1']);
    expect(page.querySelector('.cancel-button')).not.toBeNull();

    selectTab('history');
    expect(codes()).toEqual(['RES-2']);
    // Lo que ya pasó no se modifica ni se cancela
    expect(page.querySelector('.cancel-button')).toBeNull();
  });

  it('cancels a reservation only after the Ionic dialog is accepted (RF-21)', async () => {
    load([reservation('RES-1', true, '2027-02-10')]);

    (page.querySelector('.cancel-button') as HTMLElement).click();
    await settle();

    http.expectOne(`${apiUrl}/reservas/RES-1/cancelar`).flush({ reserva: {} });
    // Después de cancelar se vuelve a leer la lista
    load([reservation('RES-1', false, '2027-02-10')]);

    expect(page.querySelector('[role="status"]')?.textContent).toContain('RES-1');
  });

  it('does not cancel anything when the dialog is dismissed', async () => {
    accept = false;
    load([reservation('RES-1', true, '2027-02-10')]);

    (page.querySelector('.cancel-button') as HTMLElement).click();
    await settle();

    http.expectNone(`${apiUrl}/reservas/RES-1/cancelar`);
  });

  it('shows the message of the API when the time limit has passed (RN-08)', async () => {
    load([reservation('RES-1', true, '2027-02-10')]);

    (page.querySelector('.cancel-button') as HTMLElement).click();
    await settle();
    http
      .expectOne(`${apiUrl}/reservas/RES-1/cancelar`)
      .flush(
        { mensaje: 'Solo puedes cancelar hasta 2 horas antes.' },
        { status: 409, statusText: 'Conflict' },
      );
    fixture.detectChanges();

    expect(page.querySelector('[role="alert"]')?.textContent).toContain('2 horas antes');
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

function reservation(code: string, upcoming: boolean, date: string): CustomerReservation {
  return {
    codigo: code,
    fecha: date,
    hora: '19:00',
    hora_fin: '20:30',
    personas: 4,
    mesa: 3,
    zona: 'Interior',
    zona_preferida_id: null,
    estado: upcoming ? 'confirmada' : 'cancelada',
    observaciones: null,
    proxima: upcoming,
  };
}
