import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { todayInputValue } from '../../../shared/format';
import { AdminClosuresPage } from './admin-closures-page';

const day = todayInputValue(7);

describe('AdminClosuresPage', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<AdminClosuresPage>;
  let page: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(AdminClosuresPage);
    page = fixture.nativeElement;
    load();
  });

  afterEach(() => http.verify());

  function load(): void {
    http.expectOne({ method: 'GET', url: '/api/admin/fechas-cerradas' }).flush({ fechas: [] });
    http.expectOne({ method: 'GET', url: '/api/admin/bloqueos' }).flush({ bloqueos: [] });
    http.expectOne('/api/admin/mesas').flush({
      mesas: [{ id: '11', numero: 18, capacidad: 10, zona: 'Terraza', activa: true }],
    });
    fixture.detectChanges();
  }

  function write(selector: string, value: string): void {
    (page.querySelector(selector) as HTMLInputElement).value = value;
  }

  function click(selector: string): void {
    (page.querySelector(selector) as HTMLElement).click();
    fixture.detectChanges();
  }

  it('blocks the whole restaurant for a full day (CP-22)', () => {
    write('#desde', day);
    write('#hasta', day);
    write('#motivo-bloqueo', 'Evento');
    click('.block-form [type="submit"]');

    const request = http.expectOne({ method: 'POST', url: '/api/admin/bloqueos' });
    expect(request.request.body).toEqual({
      mesa_id: null,
      fecha_inicio: day,
      fecha_fin: day,
      hora_inicio: null,
      hora_fin: null,
      motivo: 'Evento',
      confirmar: false,
    });
    request.flush({});
    load();
    expect((page.querySelector('#motivo-bloqueo') as HTMLInputElement).value).toBe('');
  });

  it('warns before closing a date with reservations and repeats the request (RF-45)', () => {
    write('#fecha', day);
    write('#motivo-cierre', 'Feriado');
    click('.closed-date-form [type="submit"]');
    http
      .expectOne({ method: 'POST', url: '/api/admin/fechas-cerradas' })
      .flush({ mensaje: 'Afecta a 1 reserva', reservas: [] }, { status: 409, statusText: 'No' });
    fixture.detectChanges();
    expect((page.querySelector('#motivo-cierre') as HTMLInputElement).value).toBe('Feriado');

    click('.confirm-button');
    const request = http.expectOne({ method: 'POST', url: '/api/admin/fechas-cerradas' });
    expect(request.request.body).toEqual({ fecha: day, motivo: 'Feriado', confirmar: true });
    request.flush({});
    load();
    expect(page.querySelector('[role="status"]')?.textContent).toContain('Fecha cerrada');
  });
});
