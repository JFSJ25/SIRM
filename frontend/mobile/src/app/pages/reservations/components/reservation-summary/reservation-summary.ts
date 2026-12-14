import { Component, input } from '@angular/core';
import { IonItem, IonLabel, IonList, IonNote } from '@ionic/angular';
import { Reservation } from '../../../../core/reservations/reservation.models';
import { formatDate, formatPeople, statusColors, statusLabel } from '../../../../shared/format';

// Datos de una reserva. La usan la confirmación y el detalle.
@Component({
  selector: 'app-reservation-summary',
  imports: [IonItem, IonLabel, IonList, IonNote],
  templateUrl: './reservation-summary.html',
})
export class ReservationSummary {
  readonly reservation = input.required<Reservation>();
  protected readonly formatDate = formatDate;
  protected readonly formatPeople = formatPeople;
  protected readonly statusColors = statusColors;
  protected readonly statusLabel = statusLabel;
}
