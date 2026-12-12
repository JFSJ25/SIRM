import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AdminAuditPage } from './admin-audit-page';

const entry = { fecha: '2026-12-12', hora: '10:00', actor: 'Ana', reserva: 'RES-20261215-0001' };

describe('AdminAuditPage', () => {
  it('shows only what changed, in words (RF-58)', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(AdminAuditPage);
    const page: HTMLElement = fixture.nativeElement;
    TestBed.inject(HttpTestingController)
      .expectOne((request) => request.url === '/api/admin/auditoria')
      .flush({
        auditoria: [
          {
            ...entry,
            id: '2',
            accion: 'reserva_cancelada',
            valor_anterior: { estado: 'confirmada' },
            valor_nuevo: { estado: 'cancelada', motivo: 'Llamó' },
          },
          {
            ...entry,
            id: '1',
            accion: 'reserva_modificada',
            valor_anterior: { id: '5', hora: '13:00', personas: 2, estado: 'confirmada' },
            valor_nuevo: { id: '5', hora: '14:00', personas: 2, estado: 'confirmada' },
          },
        ],
      });
    fixture.detectChanges();

    const changes = [...page.querySelectorAll('.changes')].map((cell) =>
      [...cell.querySelectorAll('span')].map((change) => change.textContent),
    );
    expect(changes).toEqual([
      ['Estado: Confirmada → Cancelada', 'Motivo: Llamó'],
      ['Hora: 13:00 → 14:00'],
    ]);
  });
});
