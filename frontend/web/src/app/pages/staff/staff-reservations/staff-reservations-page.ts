import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin, type Subscription } from 'rxjs';
import { apiErrorMessage } from '../../../core/api-error';
import {
  DaySummary,
  NoShowAlert,
  ReservationFilters,
  StaffReservation,
} from '../../../core/staff/staff.models';
import { StaffService } from '../../../core/staff/staff.service';
import { addDays, formatDate, formatPeople, todayInputValue } from '../../../shared/format';
import { StaffReservationCard } from '../staff-reservation-card/staff-reservation-card';

// Reservas del día con filtros, resumen y alertas (RF-31, RF-38 a RF-40)
@Component({
  selector: 'app-staff-reservations-page',
  imports: [RouterLink, StaffReservationCard],
  templateUrl: './staff-reservations-page.html',
  styleUrl: './staff-reservations-page.css',
})
export class StaffReservationsPage {
  private readonly staff = inject(StaffService);
  private request?: Subscription;
  protected readonly filters = signal<ReservationFilters>({
    fecha: todayInputValue(),
    estado: 'todas',
    zona: 'todas',
    cliente: '',
  });
  protected readonly reservations = signal<StaffReservation[]>([]);
  // Reservas que empiezan a la misma hora, en el orden en que llegan (fecha y hora)
  protected readonly groups = computed(() => {
    const groups = new Map<string, StaffReservation[]>();
    for (const reservation of this.reservations()) {
      const key = `${reservation.fecha} ${reservation.hora}`;
      groups.set(key, [...(groups.get(key) ?? []), reservation]);
    }
    return [...groups].map(([key, reservations]) => ({ key, reservations }));
  });
  protected readonly people = computed(() =>
    this.reservations().reduce((total, reservation) => total + reservation.personas, 0),
  );
  protected readonly today = todayInputValue();
  protected readonly summary = signal<DaySummary | null>(null);
  protected readonly alerts = signal<NoShowAlert[]>([]);
  protected readonly loading = signal(true);
  protected readonly notice = signal('');
  protected readonly error = signal('');
  protected readonly addDays = addDays;
  protected readonly formatDate = formatDate;
  protected readonly formatPeople = formatPeople;

  constructor() {
    this.load();
  }

  protected updateFilter(filter: keyof ReservationFilters, event: Event): void {
    this.setFilter(filter, (event.target as HTMLInputElement | HTMLSelectElement).value);
  }

  protected setFilter(filter: keyof ReservationFilters, value: string): void {
    this.filters.update((filters) => ({ ...filters, [filter]: value }));
    this.notice.set('');
    // Vacía la lista: sus botones actuarían sobre reservas de la búsqueda anterior
    this.reservations.set([]);
    this.load();
  }

  protected reservationChanged(message: string): void {
    this.notice.set(message);
    this.load();
  }

  protected hasAlert(reservation: StaffReservation): boolean {
    return this.alerts().some((alert) => alert.usuario_id === reservation.usuario_id);
  }

  // Pide las tres cosas juntas: cambiar una reserva también cambia el resumen y las alertas
  private load(): void {
    // Si la consulta anterior no terminó, se descarta para que no reemplace a esta
    this.request?.unsubscribe();
    this.loading.set(true);
    this.error.set('');
    this.request = forkJoin({
      reservations: this.staff.getReservations(this.filters()),
      summary: this.staff.getDaySummary(),
      alerts: this.staff.getNoShowAlerts(),
    }).subscribe({
      next: ({ reservations, summary, alerts }) => {
        this.reservations.set(reservations);
        this.summary.set(summary);
        this.alerts.set(alerts);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error));
        this.loading.set(false);
      },
    });
  }
}
