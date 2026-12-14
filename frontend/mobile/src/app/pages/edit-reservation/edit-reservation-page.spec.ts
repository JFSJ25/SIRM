import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { apiUrl } from '../../core/api';
import { Reservation } from '../../core/reservations/reservation.models';
import { EditReservationPage } from './edit-reservation-page';

const code = 'RES-20270210-0003';

describe('EditReservationPage', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<EditReservationPage>;
  let page: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideIonicAngular(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: new Map([['codigo', code]]) } },
        },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(EditReservationPage);
    fixture.detectChanges();
    page = fixture.nativeElement;
  });

  afterEach(() => http.verify());

  function load(): void {
    http.expectOne(`${apiUrl}/reservas/${code}`).flush({ reserva: reservation() });
    fixture.detectChanges();
  }

  function click(selector: string): void {
    (page.querySelector(selector) as HTMLElement).click();
    fixture.detectChanges();
  }

  // La hora actual de la reserva siempre se ofrece, aunque su mesa cuente como ocupada
  function chooseTime(time: string): void {
    const request = http.expectOne((req) => req.url === `${apiUrl}/disponibilidad`);
    request.flush({ horarios: [{ hora: time }], otra_zona: null });
    fixture.detectChanges();
    const options = Array.from(page.querySelectorAll('.time-option'));
    expect(options.map((option) => option.textContent?.trim())).toEqual(['19:00', time]);
    (options.find((option) => option.textContent?.trim() === time) as HTMLElement).click();
    fixture.detectChanges();
  }

  // La búsqueda empieza con los datos de la reserva, así que se consulta sola
  it('starts with the current reservation and saves the new time (RF-20)', () => {
    load();
    expect(page.textContent).toContain('Ahora:');

    chooseTime('20:00');
    click('.save-button');

    const request = http.expectOne(`${apiUrl}/reservas/${code}`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({
      fecha: '2027-02-10',
      hora: '20:00',
      personas: 4,
      zona: 'Terraza',
    });
    request.flush({ reserva: { ...reservation(), hora: '20:00' } });
    fixture.detectChanges();

    expect(page.textContent).toContain('Tu reserva fue modificada');
  });

  // CP-12: si no hay disponibilidad, la original queda intacta y se ve el mensaje de la base
  it('shows the message of the API and keeps the reservation as it was', () => {
    load();
    chooseTime('20:00');
    click('.save-button');

    http
      .expectOne(`${apiUrl}/reservas/${code}`)
      .flush(
        { mensaje: 'No hay mesas disponibles para ese horario.' },
        { status: 409, statusText: 'Conflict' },
      );
    fixture.detectChanges();

    expect(page.querySelector('[role="alert"]')?.textContent).toContain('No hay mesas disponibles');
    expect(page.querySelector('.save-button')).not.toBeNull();
  });
});

function reservation(): Reservation {
  return {
    codigo: code,
    fecha: '2027-02-10',
    hora: '19:00',
    hora_fin: '20:30',
    personas: 4,
    mesa: 12,
    zona: 'Terraza',
    zona_preferida_id: 2,
    estado: 'confirmada',
    observaciones: null,
  };
}
