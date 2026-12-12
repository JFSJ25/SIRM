import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Reservation } from '../../../../core/reservations/reservation.models';
import { ReservationSummary } from '../reservation-summary/reservation-summary';

// Mensaje final al crear o modificar (RF-17, RF-24)
@Component({
  selector: 'app-reservation-confirmation',
  imports: [ReservationSummary, RouterLink],
  templateUrl: './reservation-confirmation.html',
})
export class ReservationConfirmation {
  readonly title = input.required<string>();
  readonly reservation = input.required<Reservation>();
}
