import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { apiErrorMessage } from '../../core/api-error';
import { CustomerReservation } from '../../core/reservations/reservation.models';
import { ReservationsService } from '../../core/reservations/reservations.service';
import { formatDate, formatPeople, statusLabel } from '../../shared/format';

type ReservationTab = 'upcoming' | 'history';

@Component({
  selector: 'app-my-reservations-page',
  imports: [RouterLink],
  templateUrl: './my-reservations-page.html',
})
export class MyReservationsPage {
  private readonly reservationService = inject(ReservationsService);
  protected readonly activeTab = signal<ReservationTab>('upcoming');
  protected readonly notice = signal('');
  protected readonly error = signal('');
  protected readonly loading = signal(true);
  protected readonly cancellingCode = signal('');
  private readonly reservations = signal<CustomerReservation[]>([]);
  // La base decide cuáles son próximas, con la hora del restaurante
  protected readonly visibleReservations = computed(() =>
    this.reservations().filter(
      (reservation) => reservation.proxima === (this.activeTab() === 'upcoming'),
    ),
  );
  protected readonly formatDate = formatDate;
  protected readonly formatPeople = formatPeople;
  protected readonly statusLabel = statusLabel;

  constructor() {
    this.loadReservations();
  }

  protected selectTab(tab: ReservationTab): void {
    this.activeTab.set(tab);
    this.notice.set('');
    this.error.set('');
  }

  protected cancel(code: string): void {
    if (this.cancellingCode()) return;
    if (!confirm(`¿Cancelar la reserva ${code}? No se puede deshacer.`)) return;
    this.notice.set('');
    this.error.set('');
    this.cancellingCode.set(code);
    this.reservationService.cancel(code).subscribe({
      next: () => {
        this.cancellingCode.set('');
        this.notice.set(`La reserva ${code} fue cancelada.`);
        this.loadReservations();
      },
      error: (error: unknown) => {
        this.cancellingCode.set('');
        this.error.set(apiErrorMessage(error));
      },
    });
  }

  private loadReservations(): void {
    this.loading.set(true);
    this.reservationService.getMine().subscribe({
      next: (reservations) => {
        this.reservations.set(reservations);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error));
        this.loading.set(false);
      },
    });
  }
}
