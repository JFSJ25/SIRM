import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';
import { AuthUser } from '../../core/auth/auth.models';
import { ReservationPage } from './reservation-page';

describe('ReservationPage', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    sessionStorage.removeItem('sirm.auth-session');
    const user: AuthUser = {
      id: '15',
      nombre: 'Ana Pérez',
      correo: 'ana@example.com',
      telefono: '0991234567',
      rol: 'cliente',
      estado: 'activo',
    };
    await TestBed.configureTestingModule({
      imports: [ReservationPage],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: { user: signal(user) } },
      ],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('uses server availability and receives the large-group dinner limit', () => {
    const fixture = TestBed.createComponent(ReservationPage);
    fixture.detectChanges();
    const dateInput = fixture.nativeElement.querySelector('#fecha') as HTMLInputElement;
    const partySelect = fixture.nativeElement.querySelector('#personas') as HTMLSelectElement;
    dateInput.value = upcomingDateNotMonday();
    dateInput.dispatchEvent(new Event('change'));
    partySelect.value = '10';
    partySelect.dispatchEvent(new Event('change'));
    fixture.nativeElement.querySelector('.search-form button').click();

    const request = http.expectOne((req) => req.url.startsWith('/api/reservations/availability'));
    expect(request.request.urlWithParams).toContain('personas=10');
    expect(request.request.urlWithParams).toContain(`fecha=${upcomingDateNotMonday()}`);
    request.flush({
      horarios: [{ hora: '19:30' }, { hora: '20:00' }],
      anticipacion_maxima_dias: 30,
      duracion_reserva_hasta_6_minutos: 90,
      duracion_reserva_mas_de_6_minutos: 120,
    });
    fixture.detectChanges();

    const page = fixture.nativeElement as HTMLElement;
    expect(
      Array.from(page.querySelectorAll('.time-option')).map((button) => button.textContent?.trim()),
    ).toEqual(['19:30', '20:00']);
    expect(page.querySelectorAll('#personas option')).toHaveLength(10);
  });

  it('saves the reservation through the API and shows the persisted confirmation', () => {
    const fixture = TestBed.createComponent(ReservationPage);
    fixture.detectChanges();
    const dateInput = fixture.nativeElement.querySelector('#fecha') as HTMLInputElement;
    dateInput.value = upcomingDateNotMonday();
    dateInput.dispatchEvent(new Event('change'));
    fixture.nativeElement.querySelector('.search-form button').click();
    http
      .expectOne((req) => req.url.startsWith('/api/reservations/availability'))
      .flush({
        horarios: [{ hora: '19:00' }],
        anticipacion_maxima_dias: 30,
        duracion_reserva_hasta_6_minutos: 90,
        duracion_reserva_mas_de_6_minutos: 120,
      });
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('.time-option') as HTMLButtonElement).click();
    fixture.detectChanges();

    const phone = fixture.nativeElement.querySelector('#telefono') as HTMLInputElement;
    phone.value = '0991234567';
    phone.dispatchEvent(new Event('input'));
    fixture.nativeElement.querySelector('.details-form button').click();
    const request = http.expectOne('/api/reservations');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toMatchObject({
      fecha: upcomingDateNotMonday(),
      hora: '19:00',
      personas: 2,
      telefono: '0991234567',
    });
    request.flush({
      reserva: {
        id: '21',
        codigo: 'RES-20261026-0021',
        fecha: upcomingDateNotMonday(),
        hora: '19:00',
        hora_fin: '20:30',
        personas: 2,
        mesa: 2,
        zona: 'Interior',
        estado: 'confirmada',
        observaciones: '',
      },
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.confirmation h2')?.textContent).toContain(
      'Ana Pérez',
    );
    expect(fixture.nativeElement.querySelector('.intro')?.textContent).toContain(
      'Tu reserva quedó guardada',
    );
    expect(fixture.nativeElement.querySelector('.summary')?.textContent).toContain(
      'RES-20261026-0021',
    );
  });

  it('shows the server error when availability is empty', () => {
    const fixture = TestBed.createComponent(ReservationPage);
    fixture.detectChanges();
    const dateInput = fixture.nativeElement.querySelector('#fecha') as HTMLInputElement;
    dateInput.value = upcomingDateNotMonday();
    dateInput.dispatchEvent(new Event('change'));
    fixture.nativeElement.querySelector('.search-form button').click();
    http
      .expectOne((req) => req.url.startsWith('/api/reservations/availability'))
      .flush({
        horarios: [],
        anticipacion_maxima_dias: 30,
        duracion_reserva_hasta_6_minutos: 90,
        duracion_reserva_mas_de_6_minutos: 120,
      });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'No hay horarios disponibles',
    );
    expect(fixture.nativeElement.querySelectorAll('.time-option')).toHaveLength(0);
  });
});

function upcomingDateNotMonday(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  while (date.getDay() === 1) date.setDate(date.getDate() + 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
