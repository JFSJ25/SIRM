import { Component, input } from '@angular/core';
import { Reservation } from '../../../../core/reservations/reservation.models';
import { formatDate, formatPeople, statusColors, statusLabel } from '../../../../shared/format';
import { TableMark } from '../../../../shared/table-mark/table-mark';

// Datos de una reserva. La usan la confirmación, el detalle y la modificación.
@Component({
  selector: 'app-reservation-summary',
  imports: [TableMark],
  templateUrl: './reservation-summary.html',
  styleUrl: './reservation-summary.css',
})
export class ReservationSummary {
  readonly reservation = input.required<Reservation>();
  protected readonly formatDate = formatDate;
  protected readonly formatPeople = formatPeople;
  protected readonly statusColors = statusColors;
  protected readonly statusLabel = statusLabel;
}
