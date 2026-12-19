import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { todayInputValue } from '../../../shared/format';
import { StaffReservationsPage } from './staff-reservations-page';

const code = 'RES-20261215-0001';
const reservation = {
  codigo: code,
  usuario_id: '15',
  nombre_contacto: 'Olga Suárez',
  telefono_contacto: '0991000015',
  fecha: '2026-12-15',
  hora: '13:00',
  hora_fin: '14:30',
  personas: 2,
  mesa: 1,
  zona: 'Interior',
  zona_preferida_id: null,
  estado: 'confirmada',
  origen: 'cliente',
  observaciones: null,
};
const alert = {
  usuario_id: '15',
  nombre: 'Olga Suárez',
  telefono: '0991000015',
  estado: 'activo',
  inasistencias: 3,
  ultima_inasistencia: '2026-12-01',
};
const summary = { reservas_activas_hoy: 1, comensales_hoy: 2, mesas_reservadas_hoy: 1 };

describe('StaffReservationsPage', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<StaffReservationsPage>;
  let page: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(StaffReservationsPage);
    page = fixture.nativeElement;
  });

  afterEach(() => http.verify());

  // Responde las consultas de la página y devuelve los filtros enviados
  function load(reservations: object[], alerts: object[] = [], relocations: object[] = []): string {
    const list = http.expectOne((request) => request.url === '/api/personal/reservas');
    list.flush({ reservas: reservations });
    http.expectOne('/api/personal/resumen-dia').flush({ resumen: summary });
    http.expectOne('/api/personal/alertas-inasistencia').flush({ alertas: alerts });
    http.expectOne('/api/personal/reservas-por-reubicar').flush({ reservas: relocations });
    fixture.detectChanges();
    return list.request.params.toString();
  }

  const statusButtons = () =>
    Array.from(page.querySelectorAll<HTMLButtonElement>('.status-button'));

  function click(selector: string): void {
    (page.querySelector(selector) as HTMLElement).click();
    fixture.detectChanges();
  }

  it('starts with today and filters again when a filter changes', () => {
    expect(load([reservation])).toContain(`fecha=${todayInputValue()}`);

    const zone = page.querySelector('#filtro-zona') as HTMLSelectElement;
    zone.value = 'Terraza';
    zone.dispatchEvent(new Event('change'));
    expect(load([])).toContain('zona=Terraza');
    expect(page.textContent).toContain('No hay reservas con esos filtros');
  });

  it('drops the previous list and its pending request when a filter changes', () => {
    load([reservation]);
    const search = page.querySelector('#filtro-cliente') as HTMLInputElement;
    search.value = 'Ana';
    search.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    // Mientras llega la lista nueva no se puede actuar sobre la anterior
    expect(page.querySelector('.reservation-card')).toBeNull();

    const pending = http.match(() => true);
    search.value = 'Olga';
    search.dispatchEvent(new Event('change'));
    expect(pending.every((request) => request.cancelled)).toBe(true);
    expect(load([reservation])).toContain('cliente=Olga');
  });

  it('shows the no-show alert next to the customer (CP-20)', () => {
    load([reservation, { ...reservation, codigo: 'RES-2', usuario_id: null }], [alert]);
    expect(page.querySelector('.no-show-alerts')?.textContent).toContain('3 inasistencias');
    const cards = page.querySelectorAll('.reservation-card');
    expect(cards[0].textContent).toContain('Varias inasistencias');
    expect(cards[1].textContent).not.toContain('Varias inasistencias');
  });

  it('warns about reservations on tables out of service until they are solved (RF-60)', () => {
    const relocation = { ...reservation, motivo: 'Mesa desactivada', hay_mesa: true };
    const noTable = {
      ...relocation,
      codigo: 'RES-2',
      motivo: 'Bloqueo: Limpieza',
      hay_mesa: false,
    };
    load([reservation, { ...reservation, codigo: 'RES-3' }], [], [relocation, noTable]);
    const items = page.querySelectorAll('.relocation-alerts li');
    expect(items[0].textContent).toContain('Hay otra mesa libre');
    expect(items[1].textContent).toContain('Sin otra mesa libre');
    const cards = page.querySelectorAll('.reservation-card');
    expect(cards[0].textContent).toContain('Mesa fuera de servicio');
    expect(cards[1].textContent).not.toContain('Mesa fuera de servicio');

    // Atender deja solo esa reserva, aunque hubiera otro filtro
    const zone = page.querySelector('#filtro-zona') as HTMLSelectElement;
    zone.value = 'Terraza';
    zone.dispatchEvent(new Event('change'));
    load([], [], [relocation]);
    click('.attend-button');
    const sent = load([reservation], [], [relocation]);
    expect(sent).toContain(`fecha=2026-12-15&estado=todas&zona=todas&cliente=${code}`);
    expect(zone.value).toBe('todas');

    click('.table-button');
    http
      .expectOne(`/api/personal/reservas/${code}/mesas-disponibles`)
      .flush({ mesas: [{ id: '9', numero: 2, capacidad: 2, zona: 'Interior' }] });
    fixture.detectChanges();
    click('.table-form [type="submit"]');
    http.expectOne(`/api/personal/reservas/${code}/mesa`).flush({});
    load([{ ...reservation, mesa: 2 }]);
    expect(page.querySelector('.relocation-alerts')).toBeNull();
  });

  it('offers the actions of each status and shows why the API rejects one (CP-19)', () => {
    load([reservation]);
    expect(statusButtons().map((button) => button.textContent?.trim())).toEqual([
      'Llegó',
      'No asistió',
    ]);

    statusButtons()[1].click();
    const request = http.expectOne(`/api/personal/reservas/${code}/estado`);
    expect(request.request.body.estado).toBe('no_asistio');
    request.flush(
      { mensaje: 'Solo se puede marcar la inasistencia cuando pasan 15 minutos.' },
      { status: 409, statusText: 'Conflict' },
    );
    fixture.detectChanges();
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('15 minutos');
  });

  it('offers no actions for a cancelled reservation', () => {
    load([{ ...reservation, estado: 'cancelada' }]);
    expect(page.querySelectorAll('.reservation-card button, .reservation-card a')).toHaveLength(0);
  });

  it('asks for a reason before cancelling and reloads the list', () => {
    load([reservation]);
    click('.cancel-button');
    http.expectNone(`/api/personal/reservas/${code}/estado`);
    const reason = page.querySelector('.cancel-form input') as HTMLInputElement;
    expect(reason.required).toBe(true);
    reason.value = 'Llamó para cancelar';
    click('.cancel-form [type="submit"]');

    const request = http.expectOne(`/api/personal/reservas/${code}/estado`);
    expect(request.request.body).toEqual({ estado: 'cancelada', motivo: 'Llamó para cancelar' });
    request.flush({});
    load([{ ...reservation, estado: 'cancelada' }]);
    expect(page.querySelector('[role="status"]')?.textContent).toContain('fue cancelada');
  });

  it('moves the reservation to one of the free tables', () => {
    load([reservation]);
    click('.table-button');
    http
      .expectOne(`/api/personal/reservas/${code}/mesas-disponibles`)
      .flush({ mesas: [{ id: '9', numero: 2, capacidad: 2, zona: 'Interior' }] });
    fixture.detectChanges();
    click('.table-form [type="submit"]');

    const request = http.expectOne(`/api/personal/reservas/${code}/mesa`);
    expect(request.request.body).toEqual({ mesa_id: '9' });
    request.flush({});
    load([{ ...reservation, mesa: 2 }]);
    expect(page.textContent).toContain('cambió de mesa');
  });
});
