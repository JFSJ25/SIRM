import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { EditReservationPage } from './edit-reservation-page';

const url = '/api/reservas/RES-20991215-0001';
const reservation = {
  codigo: 'RES-20991215-0001',
  fecha: '2099-12-15',
  hora: '18:00',
  hora_fin: '20:00',
  personas: 8,
  mesa: 18,
  zona: 'Terraza',
  zona_preferida_id: null as number | null,
  estado: 'confirmada',
  observaciones: null,
};

describe('EditReservationPage', () => {
  function open(data: typeof reservation) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ codigo: data.codigo }) } },
        },
      ],
    });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(EditReservationPage);
    http.expectOne(url).flush({ reserva: data });
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    const click = (selector: string) => {
      (page.querySelector(selector) as HTMLElement).click();
      fixture.detectChanges();
    };
    // La página consulta sola los horarios de la reserva actual
    const search = (hours: string[]) => {
      const request = http.expectOne((req) => req.url === '/api/disponibilidad');
      request.flush({ mensaje: '', horarios: hours.map((hora) => ({ hora })), otra_zona: null });
      fixture.detectChanges();
      return request.request.params;
    };
    return { http, fixture, page, click, search };
  }

  it('offers the current time, sends the whole reservation and shows the error of the API', () => {
    const { http, fixture, page, click, search } = open(reservation);
    const params = search(['12:00']);
    expect(params.has('zona')).toBe(false); // zona_preferida_id null: sin preferencia
    expect(
      Array.from(page.querySelectorAll('.time-option')).map((button) => button.textContent?.trim()),
    ).toEqual(['12:00', '18:00']);

    click('.time-option');
    click('.save-button');
    const request = http.expectOne(url);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ fecha: '2099-12-15', hora: '12:00', personas: 8 });
    request.flush(
      { mensaje: 'No hay mesas disponibles en ese horario. Tu reserva original no cambió.' },
      { status: 409, statusText: 'Conflict' },
    );
    fixture.detectChanges();
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('original no cambió');
  });

  it('keeps the preferred zone', () => {
    const { page, search } = open({ ...reservation, zona_preferida_id: 2 });
    expect((page.querySelector('#zona-terraza') as HTMLInputElement).checked).toBe(true);
    expect(search([]).get('zona')).toBe('Terraza');
  });
});
