import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { apiUrl } from '../api';
import { ReservationsService } from './reservations.service';

// Las rutas son las de la sección 11.2 del alcance, iguales a las de api-mobile.http
describe('ReservationsService', () => {
  let reservations: ReservationsService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    reservations = TestBed.inject(ReservationsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('does not send the zone when there is no preference', () => {
    reservations.getAvailability('2027-01-20', 4).subscribe();
    const request = http.expectOne((req) => req.url === `${apiUrl}/disponibilidad`);
    expect(request.request.urlWithParams).toBe(
      `${apiUrl}/disponibilidad?fecha=2027-01-20&personas=4`,
    );
    request.flush({ horarios: [], otra_zona: null });
  });

  it('sends the zone by name', () => {
    reservations.getAvailability('2027-01-20', 8, 'Terraza').subscribe();
    const request = http.expectOne((req) => req.url === `${apiUrl}/disponibilidad`);
    expect(request.request.urlWithParams).toBe(
      `${apiUrl}/disponibilidad?fecha=2027-01-20&personas=8&zona=Terraza`,
    );
    request.flush({ horarios: [{ hora: '18:00' }], otra_zona: null });
  });

  it('creates, reads, modifies and cancels a reservation by its code', () => {
    const code = 'RES-20270120-0001';
    const reservation = { codigo: code };

    reservations
      .create({ fecha: '2027-01-20', hora: '19:00', personas: 4, observaciones: '' })
      .subscribe((created) => expect(created.codigo).toBe(code));
    const created = http.expectOne(`${apiUrl}/reservas`);
    expect(created.request.method).toBe('POST');
    created.flush({ reserva: reservation });

    reservations.getMine().subscribe((mine) => expect(mine).toHaveLength(1));
    http.expectOne(`${apiUrl}/reservas/mias`).flush({ reservas: [reservation] });

    reservations.getByCode(code).subscribe();
    http.expectOne(`${apiUrl}/reservas/${code}`).flush({ reserva: reservation });

    reservations.update(code, { fecha: '2027-01-20', hora: '20:00', personas: 2 }).subscribe();
    const updated = http.expectOne(`${apiUrl}/reservas/${code}`);
    expect(updated.request.method).toBe('PUT');
    updated.flush({ reserva: reservation });

    reservations.cancel(code).subscribe();
    const cancelled = http.expectOne(`${apiUrl}/reservas/${code}/cancelar`);
    expect(cancelled.request.method).toBe('PATCH');
    cancelled.flush({ reserva: reservation });
  });
});
