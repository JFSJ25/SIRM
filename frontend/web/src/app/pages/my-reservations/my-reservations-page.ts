import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CustomerReservation, ReservationStatus } from '../../core/reservations/reservation.models';
import { ReservationsService } from '../../core/reservations/reservations.service';

type ReservationTab = 'upcoming' | 'history';

@Component({
  selector: 'app-my-reservations-page',
  imports: [RouterLink],
  templateUrl: './my-reservations-page.html',
  styleUrl: './my-reservations-page.css',
})
export class MyReservationsPage {
  private readonly reservationService = inject(ReservationsService);
  protected readonly activeTab = signal<ReservationTab>('upcoming');
  protected readonly notice = signal('');
  protected readonly error = signal('');
  protected readonly loading = signal(true);
  protected readonly cancellingCode = signal('');
  private readonly reservations = signal<CustomerReservation[]>([]);
  protected readonly visibleReservations = computed(() => {
    const today = this.toDateInputValue(new Date());
    return this.reservations().filter((reservation) =>
      this.activeTab() === 'upcoming'
        ? reservation.fecha >= today && this.isActive(reservation.estado)
        : reservation.fecha < today || !this.isActive(reservation.estado),
    );
  });

  constructor() {
    this.loadReservations();
  }

  protected selectTab(tab: ReservationTab): void {
    this.activeTab.set(tab);
    this.notice.set('');
  }

  protected cancel(code: string): void {
    if (this.cancellingCode()) return;
    this.error.set('');
    this.cancellingCode.set(code);
    this.reservationService.cancel(code).subscribe({
      next: () => {
        this.cancellingCode.set('');
        this.notice.set('La reserva fue cancelada.');
        this.loadReservations();
      },
      error: (error: unknown) => {
        this.cancellingCode.set('');
        this.error.set(this.errorMessage(error));
      },
    });
  }

  protected statusLabel(status: ReservationStatus): string {
    const labels: Record<ReservationStatus, string> = {
      pendiente: 'Pendiente',
      confirmada: 'Confirmada',
      completada: 'Completada',
      no_asistio: 'No asistió',
      cancelada: 'Cancelada',
    };
    return labels[status];
  }

  protected canCancel(reservation: CustomerReservation): boolean {
    return (
      this.isActive(reservation.estado) && reservation.fecha >= this.toDateInputValue(new Date())
    );
  }

  protected formatDate(value: string): string {
    const [year, month, day] = value.split('-').map(Number);
    return new Intl.DateTimeFormat('es-EC', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(year, month - 1, day));
  }

  private loadReservations(): void {
    this.loading.set(true);
    this.reservationService.getMine().subscribe({
      next: (reservations) => {
        this.reservations.set(reservations);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(this.errorMessage(error));
        this.loading.set(false);
      },
    });
  }

  private isActive(status: ReservationStatus): boolean {
    return status === 'pendiente' || status === 'confirmada';
  }

  private errorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse && typeof error.error?.error?.mensaje === 'string') {
      return error.error.error.mensaje;
    }
    return 'No se pudo conectar con el servidor. Intenta de nuevo.';
  }

  private toDateInputValue(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
