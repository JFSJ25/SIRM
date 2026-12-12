import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminSettingsPage } from './admin-settings-page';

const shift = {
  id: '1',
  nombre: 'Almuerzo',
  hora_inicio: '12:00',
  ultimo_ingreso: '15:30',
  personas_min: 1,
  personas_max: 10,
  activo: true,
};

describe('AdminSettingsPage', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<AdminSettingsPage>;
  let page: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(AdminSettingsPage);
    page = fixture.nativeElement;
    http.expectOne('/api/admin/horarios').flush({
      horarios: [
        { dia_semana: 1, apertura: null, cierre: null },
        { dia_semana: 2, apertura: '12:00', cierre: '22:00' },
      ],
    });
    http.expectOne('/api/admin/turnos').flush({ turnos: [shift] });
    http.expectOne('/api/admin/configuracion').flush({
      configuracion: [
        {
          clave: 'tolerancia_llegada_minutos',
          valor: 15,
          descripcion: 'Tolerancia de llegada',
          minimo: 0,
          maximo: 120,
        },
      ],
    });
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  function click(selector: string): void {
    (page.querySelector(selector) as HTMLElement).click();
    fixture.detectChanges();
  }

  it('opens and closes days and saves the whole week (RF-46)', () => {
    click('#dia-1');
    click('#dia-2');
    click('.schedule-form [type="submit"]');
    const request = http.expectOne('/api/admin/horarios');
    expect(request.request.body).toEqual({
      horarios: [
        { dia_semana: 1, apertura: '12:00', cierre: '22:00' },
        { dia_semana: 2, apertura: null, cierre: null },
      ],
    });
    request.flush({});
  });

  it('saves one shift at a time (RF-47)', () => {
    (page.querySelector('#turno-ultimo-1') as HTMLInputElement).value = '15:00';
    (page.querySelector('#turno-activo-1') as HTMLInputElement).checked = false;
    click('.shift-form [type="submit"]');
    const request = http.expectOne({ method: 'PUT', url: '/api/admin/turnos/1' });
    const { id, ...fields } = shift;
    expect(request.request.body).toEqual({ ...fields, ultimo_ingreso: '15:00', activo: false });
    request.flush({});
    http.expectOne({ method: 'GET', url: '/api/admin/turnos' }).flush({ turnos: [shift] });
  });

  it('uses the limits of the database and shows its error (RF-48)', () => {
    const field = page.querySelector('#tolerancia_llegada_minutos') as HTMLInputElement;
    expect([field.value, field.min, field.max]).toEqual(['15', '0', '120']);
    field.value = '20';
    click('.settings-form [type="submit"]');
    const request = http.expectOne('/api/admin/configuracion');
    expect(request.request.body).toEqual({ parametros: { tolerancia_llegada_minutos: 20 } });
    request.flush({ mensaje: 'Fuera del rango' }, { status: 400, statusText: 'Bad Request' });
    fixture.detectChanges();
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('Fuera del rango');
  });
});
