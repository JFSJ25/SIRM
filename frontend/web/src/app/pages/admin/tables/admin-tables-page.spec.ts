import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { enableDialogs } from '../../../shared/confirm-dialog/confirm-dialog.testing';
import { AdminTablesPage } from './admin-tables-page';

const table = { id: '11', numero: 18, capacidad: 10, zona: 'Terraza', activa: true };
const warning = {
  mensaje: 'Este cambio afecta a 1 reserva futura, que no se cancela sola',
  reservas: [
    {
      codigo: 'RES-20261215-0001',
      nombre_contacto: 'Ana Pérez',
      telefono_contacto: '0991000001',
      fecha: '2026-12-15',
      hora: '13:00',
      personas: 8,
      mesa: 18,
    },
  ],
};

describe('AdminTablesPage', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<AdminTablesPage>;
  let page: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(AdminTablesPage);
    page = fixture.nativeElement;
    load();
  });

  afterEach(() => http.verify());

  function load(tables: object[] = [table]): void {
    http.expectOne({ method: 'GET', url: '/api/admin/mesas' }).flush({ mesas: tables });
    http.expectOne('/api/admin/zonas').flush({
      zonas: [
        { id: '1', nombre: 'Interior' },
        { id: '2', nombre: 'Terraza' },
      ],
    });
    fixture.detectChanges();
  }

  function click(selector: string): void {
    (page.querySelector(selector) as HTMLElement).click();
    fixture.detectChanges();
  }

  it('creates a table with its number (RF-42)', () => {
    click('.new-button');
    (page.querySelector('#numero') as HTMLInputElement).value = '19';
    (page.querySelector('#capacidad') as HTMLInputElement).value = '4';
    click('.table-form [type="submit"]');

    const request = http.expectOne({ method: 'POST', url: '/api/admin/mesas' });
    expect(request.request.body).toEqual({ numero: 19, capacidad: 4, zona: 'Interior' });
    request.flush({});
    load();
    expect(page.querySelector('[role="status"]')?.textContent).toContain('Mesa 19 creada');
  });

  it('warns about the reservations and deactivates only after confirming (CP-21)', () => {
    const url = '/api/admin/mesas/11/estado';
    click('.toggle-button');
    const first = http.expectOne(url);
    expect(first.request.body).toEqual({ activa: false, confirmar: false });
    first.flush(warning, { status: 409, statusText: 'Conflict' });
    fixture.detectChanges();
    expect(page.querySelector('.reservations-warning')?.textContent).toContain('Ana Pérez');

    click('.confirm-button');
    const second = http.expectOne(url);
    expect(second.request.body).toEqual({ activa: false, confirmar: true });
    second.flush({});
    load([{ ...table, activa: false }]);
    expect(page.querySelector('.reservations-warning')).toBeNull();
    expect(page.querySelector('.badge')?.textContent).toContain('Inactiva');
  });

  it('shows why a table with reservations cannot be deleted (CP-21)', () => {
    enableDialogs();
    click('.delete-button');
    click('.accept-button');
    http
      .expectOne({ method: 'DELETE', url: '/api/admin/mesas/11' })
      .flush(
        { mensaje: 'La mesa tiene reservas: solo se puede desactivar' },
        { status: 409, statusText: 'Conflict' },
      );
    fixture.detectChanges();
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('solo se puede desactivar');
  });
});
