import { Component, input, output } from '@angular/core';
import { GuestDetails, ReservationCriteria } from '../../reservation.models';

@Component({
  selector: 'app-reservation-confirmation',
  templateUrl: './reservation-confirmation.html',
  styleUrl: './reservation-confirmation.css',
})
export class ReservationConfirmation {
  readonly guest = input.required<GuestDetails>();
  readonly criteria = input.required<ReservationCriteria>();
  readonly time = input.required<string>();
  readonly code = input.required<string>();
  readonly tableNumber = input.required<number>();
  readonly startAgain = output<void>();
}
