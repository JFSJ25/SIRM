import { Component, computed, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize, type Observable } from 'rxjs';
import { apiErrorMessage } from '../../../core/api-error';
import { ReservationStatus } from '../../../core/reservations/reservation.models';
import { AvailableTable, StaffReservation } from '../../../core/staff/staff.models';
import { StaffService } from '../../../core/staff/staff.service';
import { formatDate, formatPeople, statusLabel } from '../../../shared/format';

// Botones que se ofrecen según el estado (sección 7.1). La base decide si el cambio se puede hacer.
const statusActions: Record<ReservationStatus, { status: ReservationStatus; label: string }[]> = {
  pendiente: [
    { status: 'confirmada', label: 'Confirmar' },
    { status: 'no_asistio', label: 'No asistió' },
  ],
  confirmada: [
    { status: 'completada', label: 'Llegó' },
    { status: 'no_asistio', label: 'No asistió' },
  ],
  completada: [
    { status: 'confirmada', label: 'Corregir: aún no llega' },
    { status: 'no_asistio', label: 'Corregir: no asistió' },
  ],
  no_asistio: [{ status: 'completada', label: 'Corregir: llegó' }],
  cancelada: [],
};

const statusColors: Record<ReservationStatus, string> = {
  pendiente: 'text-bg-warning',
  confirmada: 'text-bg-success',
  completada: 'text-bg-secondary',
  no_asistio: 'text-bg-danger',
  cancelada: 'text-bg-light border',
};

// Una reserva con las acciones del personal (RF-33 a RF-37)
@Component({
  selector: 'app-staff-reservation-card',
  imports: [RouterLink],
  templateUrl: './staff-reservation-card.html',
})
export class StaffReservationCard {
  private readonly staff = inject(StaffService);
  readonly reservation = input.required<StaffReservation>();
  readonly showDate = input(false);
  // El cliente acumula inasistencias (RF-38)
  readonly noShowAlert = input(false);
  // Avisa a la página que debe recargar, con el mensaje para mostrar
  readonly changed = output<string>();

  protected readonly panel = signal<'cancel' | 'table' | null>(null);
  protected readonly tables = signal<AvailableTable[]>([]);
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly actions = computed(() => statusActions[this.reservation().estado]);
  protected readonly isActive = computed(() =>
    ['pendiente', 'confirmada'].includes(this.reservation().estado),
  );
  protected readonly statusColor = computed(() => statusColors[this.reservation().estado]);
  protected readonly formatDate = formatDate;
  protected readonly formatPeople = formatPeople;
  protected readonly statusLabel = statusLabel;

  protected changeStatus(status: ReservationStatus): void {
    const code = this.reservation().codigo;
    this.save(
      this.staff.changeStatus(code, status),
      `La reserva ${code} ahora está: ${statusLabel(status)}.`,
    );
  }

  protected openCancel(): void {
    this.error.set('');
    this.panel.set('cancel');
  }

  protected cancel(event: Event): void {
    event.preventDefault();
    const code = this.reservation().codigo;
    const reason = String(new FormData(event.target as HTMLFormElement).get('motivo') ?? '');
    this.save(
      this.staff.changeStatus(code, 'cancelada', reason),
      `La reserva ${code} fue cancelada.`,
    );
  }

  protected openTables(): void {
    this.error.set('');
    this.staff.getAvailableTables(this.reservation().codigo).subscribe({
      next: (tables) => {
        this.tables.set(tables);
        this.panel.set('table');
      },
      error: (error: unknown) => this.error.set(apiErrorMessage(error)),
    });
  }

  protected changeTable(event: Event): void {
    event.preventDefault();
    const code = this.reservation().codigo;
    const tableId = String(new FormData(event.target as HTMLFormElement).get('mesa'));
    this.save(this.staff.changeTable(code, tableId), `La reserva ${code} cambió de mesa.`);
  }

  private save(request: Observable<unknown>, message: string): void {
    if (this.saving()) return;
    this.error.set('');
    this.saving.set(true);
    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this.panel.set(null);
        this.changed.emit(message);
      },
      error: (error: unknown) => this.error.set(apiErrorMessage(error)),
    });
  }
}
