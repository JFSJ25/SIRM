import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { MyReservationsPage } from './my-reservations-page';

describe('MyReservationsPage', () => {
  afterEach(() => vi.unstubAllGlobals());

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

    const answer = vi.fn().mockReturnValue(false);
    vi.stubGlobal('confirm', answer);
    const cancelButton = page.querySelector('.cancel-button') as HTMLButtonElement;
    cancelButton.click();
    http.expectNone('/api/reservas/RES-20261215-0001/cancelar');

    answer.mockReturnValue(true);
    cancelButton.click();
    const request = http.expectOne('/api/reservas/RES-20261215-0001/cancelar');
    expect(request.request.method).toBe('PATCH');
    request.flush({});
    http.expectOne('/api/reservas/mias').flush({ reservas: [] });
    fixture.detectChanges();
    expect(page.querySelector('[role="status"]')?.textContent).toContain('fue cancelada');
    http.verify();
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
