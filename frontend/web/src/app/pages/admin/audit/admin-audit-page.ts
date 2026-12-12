import { Component, inject, signal } from '@angular/core';
import { AuditEntry, AuditFilters } from '../../../core/admin/admin.models';
import { AdminService } from '../../../core/admin/admin.service';
import { apiErrorMessage } from '../../../core/api-error';
import { ReservationStatus } from '../../../core/reservations/reservation.models';
import { statusLabel } from '../../../shared/format';

const actionLabels: Record<string, string> = {
  reserva_creada: 'Creó la reserva',
  reserva_modificada: 'Modificó la reserva',
  reserva_cancelada: 'Canceló la reserva',
  estado_reserva_actualizado: 'Cambió el estado',
  mesa_reasignada: 'Cambió la mesa',
};

// Datos que se muestran, en este orden. Los demás (id, código) no ayudan a entender el cambio
const fieldLabels: Record<string, string> = {
  estado: 'Estado',
  fecha: 'Fecha',
  hora: 'Hora',
  personas: 'Personas',
  mesa: 'Mesa',
  zona: 'Zona',
  motivo: 'Motivo',
};

// Auditoría con filtros (RF-58)
@Component({
  selector: 'app-admin-audit-page',
  templateUrl: './admin-audit-page.html',
  styles: '.changes span { margin-right: 1rem; display: inline-block; }',
})
export class AdminAuditPage {
  private readonly admin = inject(AdminService);
  protected readonly entries = signal<AuditEntry[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');

  constructor() {
    this.load({ reserva: '', usuario: '', desde: '', hasta: '' });
  }

  protected submit(event: Event): void {
    event.preventDefault();
    const data = new FormData(event.target as HTMLFormElement);
    const text = (field: string) => String(data.get(field) ?? '');
    this.load({
      reserva: text('reserva'),
      usuario: text('usuario'),
      desde: text('desde'),
      hasta: text('hasta'),
    });
  }

  protected actionLabel(action: string): string {
    return actionLabels[action] ?? action;
  }

  // Solo lo que cambió: "Hora: 19:00 → 20:00". Al crear no hay valor anterior: "Hora: 19:00"
  protected changes(entry: AuditEntry): string[] {
    return Object.entries(fieldLabels)
      .map(([field, label]) => ({
        label,
        before: entry.valor_anterior?.[field] ?? null,
        after: entry.valor_nuevo?.[field] ?? null,
      }))
      .filter(({ before, after }) => after !== null && after !== before)
      .map(({ label, before, after }) => {
        const show = (value: string | number | null) =>
          label === 'Estado' ? statusLabel(value as ReservationStatus) : value;
        return `${label}: ${before === null ? '' : `${show(before)} → `}${show(after)}`;
      });
  }

  private load(filters: AuditFilters): void {
    this.error.set('');
    this.admin.getAudit(filters).subscribe({
      next: (entries) => {
        this.entries.set(entries);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error));
        this.loading.set(false);
      },
    });
  }
}
