import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { apiErrorMessage } from '../../core/api-error';
import { Reservation } from '../../core/reservations/reservation.models';
import { ReservationsService } from '../../core/reservations/reservations.service';
import { ReservationSummary } from '../reservations/components/reservation-summary/reservation-summary';

@Component({
  selector: 'app-reservation-detail-page',
  imports: [ReservationSummary, RouterLink],
  templateUrl: './reservation-detail-page.html',
})
export class ReservationDetailPage {
  private readonly code = inject(ActivatedRoute).snapshot.paramMap.get('codigo') ?? '';
  protected readonly reservation = signal<Reservation | null>(null);
  protected readonly error = signal('');

  constructor() {
    inject(ReservationsService)
      .getByCode(this.code)
      .subscribe({
        next: (reservation) => this.reservation.set(reservation),
        error: (error: unknown) => this.error.set(apiErrorMessage(error)),
      });
  }
}
