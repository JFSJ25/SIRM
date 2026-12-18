import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { todayInputValue } from '../../../shared/format';
import { NewReservationPage } from './new-reservation-page';

const common = {
  fecha: todayInputValue(),
  hora: '19:00',
  personas: 2,
  origen: 'telefono',
  observaciones: '',
};

describe('NewReservationPage', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<NewReservationPage>;
  let page: HTMLElement;

  // Todas las pruebas empiezan con un horario ya elegido
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(NewReservationPage);
    fixture.detectChanges();
    page = fixture.nativeElement;

    click('.search-button');
    http
      .expectOne((request) => request.url === '/api/disponibilidad')
      .flush({ horarios: [{ hora: '19:00' }], otra_zona: null });
    fixture.detectChanges();
    click('.time-option');
  });

  afterEach(() => http.verify());

  function click(selector: string): void {
    (page.querySelector(selector) as HTMLElement).click();
    fixture.detectChanges();
  }

  function write(selector: string, value: string): void {
    (page.querySelector(selector) as HTMLInputElement).value = value;
  }

  it('speaks of "zona" to the staff, as the rest of the panel does', () => {
    expect(page.querySelector('app-chosen-slot')?.textContent).toContain('Sin preferencia de zona');
    // Al volver, la búsqueda consulta otra vez los horarios con lo elegido
    click('.back-button');
    http
      .expectOne((request) => request.url === '/api/disponibilidad')
      .flush({ horarios: [{ hora: '19:00' }], otra_zona: null });
    fixture.detectChanges();
    expect(page.querySelector('#zona-titulo')?.textContent).toBe('Zona');
  });

  it('registers a customer without an account (CP-18) and keeps the data if it fails', () => {
    write('#nombre', 'Rosa Vera');
    write('#telefono', '0981234567');
    click('.reservation-form [type="submit"]');

    const request = http.expectOne('/api/personal/reservas');
    expect(request.request.body).toEqual({
      ...common,
      nombre: 'Rosa Vera',
      telefono: '0981234567',
    });
    request.flush(
      { mensaje: 'No hay mesas disponibles en ese horario.' },
      { status: 409, statusText: 'Conflict' },
    );
    fixture.detectChanges();
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('No hay mesas disponibles');
    expect((page.querySelector('#nombre') as HTMLInputElement).value).toBe('Rosa Vera');
  });

  it('requires choosing the customer and sends only the id of the account', () => {
    click('.account-button');
    click('.reservation-form [type="submit"]');
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('elige al cliente');

    write('#busqueda', 'ana');
    click('.customer-search button');
    http.expectOne('/api/personal/clientes?busqueda=ana').flush({
      clientes: [
        { id: '3', nombre: 'Ana Baja', telefono: '0991000003', estado: 'inactivo' },
        { id: '4', nombre: 'Ana Pérez', telefono: '0991000001', estado: 'activo' },
      ],
    });
    fixture.detectChanges();
    const results = page.querySelectorAll<HTMLButtonElement>('.customer-results button');
    expect(results[0].disabled).toBe(true);
    results[1].click();
    fixture.detectChanges();

    click('.reservation-form [type="submit"]');
    const request = http.expectOne('/api/personal/reservas');
    expect(request.request.body).toEqual({ ...common, cliente_id: '4' });
    request.flush({}, { status: 500, statusText: 'Error' });
  });
});
