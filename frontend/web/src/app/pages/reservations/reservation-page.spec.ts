import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { AuthUser } from '../../core/auth/auth.models';
import { ReservationSearchService } from './reservation-search.service';
import { ReservationPage } from './reservation-page';

const tomorrow = tomorrowDate();

describe('ReservationPage', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<ReservationPage>;
  let page: HTMLElement;

  beforeEach(() => {
    sessionStorage.clear();
    const user: AuthUser = {
      id: '15',
      nombre: 'Ana Pérez',
      correo: 'ana@example.com',
      telefono: '0991234567',
      rol: 'cliente',
      estado: 'activo',
    };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: { user: signal(user) } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    open();
  });

  function open(): void {
    fixture = TestBed.createComponent(ReservationPage);
    fixture.detectChanges();
    page = fixture.nativeElement;
  }

  afterEach(() => http.verify());

  function change(selector: string, value: string): void {
    const field = page.querySelector(selector) as HTMLInputElement;
    field.value = value;
    field.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }

  function click(selector: string): void {
    (page.querySelector(selector) as HTMLButtonElement).click();
    fixture.detectChanges();
  }

  function search(response: object, options = {}): string {
    click('.search-button');
    return answer(response, options);
  }

  function answer(response: object, options = {}): string {
    const request = http.expectOne((req) => req.url === '/api/disponibilidad');
    request.flush(response, options);
    fixture.detectChanges();
    return request.request.urlWithParams;
  }

  const times = () =>
    Array.from(page.querySelectorAll('.time-option')).map((button) => button.textContent?.trim());

  it('does not send the zone when there is no preference', () => {
    change('#fecha', tomorrow);
    change('#personas', '10');
    const url = search({ horarios: [{ hora: '19:30' }, { hora: '20:00' }], otra_zona: null });

    expect(url).toBe(`/api/disponibilidad?fecha=${tomorrow}&personas=10`);
    expect(times()).toEqual(['19:30', '20:00']);
  });

  it('starts with the search of the home page, looks for times right away and keeps changes', () => {
    fixture.destroy();
    const search = TestBed.inject(ReservationSearchService);
    search.save({ date: tomorrow, partySize: 6, zone: 'Terraza' });
    open();
    expect(answer({ horarios: [{ hora: '13:00' }], otra_zona: null })).toBe(
      `/api/disponibilidad?fecha=${tomorrow}&personas=6&zona=Terraza`,
    );
    expect((page.querySelector('#personas') as HTMLInputElement).value).toBe('6');

    // Lo que cambia aquí también vale para el inicio
    click('#zona-interior');
    answer({ horarios: [], otra_zona: null, mensaje: 'No hay horarios disponibles' });
    expect(search.criteria()).toEqual({ date: tomorrow, partySize: 6, zone: 'Interior' });
  });

  it('creates the reservation and shows what the API saved', () => {
    change('#fecha', tomorrow);
    search({ horarios: [{ hora: '19:00' }], otra_zona: null });
    click('.time-option');
    click('.details-form button');

    const request = http.expectOne('/api/reservas');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      fecha: tomorrow,
      hora: '19:00',
      personas: 2,
      observaciones: '',
    });
    request.flush({
      reserva: {
        codigo: 'RES-20261026-0021',
        fecha: tomorrow,
        hora: '19:00',
        hora_fin: '20:30',
        personas: 2,
        mesa: 2,
        zona: 'Interior',
        zona_preferida_id: null,
        estado: 'confirmada',
        observaciones: null,
      },
    });
    fixture.detectChanges();

    expect(page.querySelector('.confirmation')?.textContent).toContain('RES-20261026-0021');
    // La siguiente reserva empieza de cero
    expect(TestBed.inject(ReservationSearchService).criteria()).toBeNull();
  });

  it('suggests the other zone and changes it only when the customer picks one of its times', () => {
    click('#zona-interior');
    search({
      mensaje: 'No hay horarios disponibles',
      horarios: [],
      otra_zona: { zona: 'Terraza', horarios: [{ hora: '18:00' }] },
    });
    expect((page.querySelector('#zona-interior') as HTMLInputElement).checked).toBe(true);
    expect(page.textContent).toContain('No hay horarios disponibles');
    expect(page.textContent).toContain('En Terraza sí hay horarios');

    click('.time-option');
    expect(page.querySelector('.chosen-slot')?.textContent).toContain('Terraza');
  });

  it('stops the + button at 10 people, the most for a table (RN-10)', () => {
    change('#personas', '9');
    const more = page.querySelector<HTMLButtonElement>('[aria-label="Una persona más"]')!;
    expect(more.disabled).toBe(false);
    click('[aria-label="Una persona más"]');
    expect((page.querySelector('#personas') as HTMLInputElement).value).toBe('10');
    expect(more.disabled).toBe(true);
  });

  it('shows the message of the API and keeps the search when going back', () => {
    change('#personas', '11');
    search(
      { mensaje: 'El máximo es de 10 personas por reserva.' },
      { status: 400, statusText: 'Bad Request' },
    );
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('El máximo es de 10');

    // Después de la primera búsqueda, cambiar un dato vuelve a consultar
    change('#personas', '4');
    answer({ horarios: [{ hora: '19:00' }], otra_zona: null });
    click('.time-option');
    click('.back-button');
    expect((page.querySelector('#personas') as HTMLInputElement).value).toBe('4');
    answer({ horarios: [{ hora: '19:00' }], otra_zona: null });
    expect(times()).toEqual(['19:00']);
  });
});

function tomorrowDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
