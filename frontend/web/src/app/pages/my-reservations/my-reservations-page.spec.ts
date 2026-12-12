import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { enableDialogs } from '../../shared/confirm-dialog/confirm-dialog.testing';
import { MyReservationsPage } from './my-reservations-page';

describe('MyReservationsPage', () => {
  beforeEach(enableDialogs);

  it('separates upcoming and past reservations with "proxima" and cancels after confirming', () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(MyReservationsPage);
    const page = fixture.nativeElement as HTMLElement;
    // La misma fecha y estado en las dos: solo "proxima" las separa
    http.expectOne('/api/reservas/mias').flush({
      reservas: [
        createReservation('RES-20261215-0001', true),
        createReservation('RES-20261215-0002', false),
      ],
    });
    fixture.detectChanges();

    expect(page.querySelectorAll('.reservation-card')).toHaveLength(1);
    expect(page.textContent).toContain('RES-20261215-0001');

    (page.querySelector('.cancel-button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(page.querySelector('dialog')?.textContent).toContain('15 de diciembre de 2026');
    http.expectNone('/api/reservas/RES-20261215-0001/cancelar');

    (page.querySelector('.accept-button') as HTMLButtonElement).click();
    const request = http.expectOne('/api/reservas/RES-20261215-0001/cancelar');
    expect(request.request.method).toBe('PATCH');
    request.flush({});
    http.expectOne('/api/reservas/mias').flush({ reservas: [] });
    fixture.detectChanges();
    expect(page.querySelector('[role="status"]')?.textContent).toContain('fue cancelada');
    http.verify();
  });

  it('shows the closest upcoming reservation first', () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(MyReservationsPage);
    TestBed.inject(HttpTestingController)
      .expectOne('/api/reservas/mias')
      .flush({
        reservas: [
          { ...createReservation('RES-20261220-0001', true), fecha: '2026-12-20' },
          createReservation('RES-20261215-0001', true),
        ],
      });
    fixture.detectChanges();
    const cards = (fixture.nativeElement as HTMLElement).querySelectorAll('.reservation-card');
    expect(cards[0].textContent).toContain('RES-20261215-0001');
  });
});

function createReservation(codigo: string, proxima: boolean) {
  return {
    codigo,
    fecha: '2026-12-15',
    hora: '19:00',
    hora_fin: '20:30',
    personas: 2,
    mesa: 1,
    zona: 'Interior',
    zona_preferida_id: null,
    estado: 'confirmada',
    observaciones: null,
    proxima,
  };
}
