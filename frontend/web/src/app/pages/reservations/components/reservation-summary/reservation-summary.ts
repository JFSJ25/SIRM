import { Component, input } from '@angular/core';
import { Reservation } from '../../../../core/reservations/reservation.models';
import { formatDate, formatPeople, statusLabel } from '../../../../shared/format';

// Datos de una reserva. La usan la confirmación y el detalle.
@Component({
  selector: 'app-reservation-summary',
  templateUrl: './reservation-summary.html',
})
export class ReservationSummary {
  readonly reservation = input.required<Reservation>();
  protected readonly formatDate = formatDate;
  protected readonly formatPeople = formatPeople;
  protected readonly statusLabel = statusLabel;
}
