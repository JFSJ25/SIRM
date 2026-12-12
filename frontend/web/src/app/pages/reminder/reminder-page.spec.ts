import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { ReminderPage } from './reminder-page';

describe('ReminderPage', () => {
  it('does nothing on open, shows why an answer failed and then the reservation', () => {
    const { http, page, detectChanges } = createPage({ token: 'token-del-correo' });
    http.expectNone('/api/recordatorios/responder');

    const confirmButton = page.querySelector('.confirm-button') as HTMLButtonElement;
    confirmButton.click();
    http
      .expectOne('/api/recordatorios/responder')
      .flush({ mensaje: 'El enlace no es válido o ya venció' }, { status: 400, statusText: 'Bad' });
    detectChanges();
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('ya venció');

    confirmButton.click();
    const request = http.expectOne('/api/recordatorios/responder');
    expect(request.request.body).toEqual({ token: 'token-del-correo', accion: 'confirmar' });
    request.flush({
      mensaje: 'Confirmaste tu asistencia',
      reserva: {
        codigo: 'RES-20261215-0001',
        fecha: '2026-12-15',
        hora: '19:00',
        hora_fin: '20:30',
        personas: 2,
        mesa: 1,
        zona: 'Interior',
        zona_preferida_id: null,
        estado: 'confirmada',
        observaciones: null,
      },
    });
    detectChanges();
    expect(page.querySelector('[role="status"]')?.textContent).toContain('Confirmaste');
    expect(page.textContent).toContain('RES-20261215-0001');
    expect(page.querySelector('.confirm-button')).toBeNull();
    http.verify();
  });

  it('has no buttons when the link has no token', () => {
    const { page } = createPage({});
    expect(page.querySelector('button')).toBeNull();
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('incompleto');
  });
});

function createPage(queryParams: Record<string, string>) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideHttpClient(),
      provideHttpClientTesting(),
      {
        provide: ActivatedRoute,
        useValue: { snapshot: { queryParamMap: convertToParamMap(queryParams) } },
      },
    ],
  });
  const fixture = TestBed.createComponent(ReminderPage);
  fixture.detectChanges();
  return {
    http: TestBed.inject(HttpTestingController),
    page: fixture.nativeElement as HTMLElement,
    detectChanges: () => fixture.detectChanges(),
  };
}
