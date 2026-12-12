import { Component, inject, signal } from '@angular/core';
import { apiErrorMessage } from '../../core/api-error';
import { Reservation } from '../../core/reservations/reservation.models';
import { ReservationsService } from '../../core/reservations/reservations.service';
import { formatDate, formatPeople } from '../../shared/format';
import { AvailabilityForm } from './components/availability-form/availability-form';
import { GuestDetailsForm } from './components/guest-details-form/guest-details-form';
import { ReservationConfirmation } from './components/reservation-confirmation/reservation-confirmation';
import { SelectedSlot } from './reservation.models';

type ReservationStep = 'search' | 'details' | 'confirmation';

@Component({
  selector: 'app-reservation-page',
  imports: [AvailabilityForm, GuestDetailsForm, ReservationConfirmation],
  templateUrl: './reservation-page.html',
  styleUrl: './reservation-page.css',
})
export class ReservationPage {
  private readonly reservations = inject(ReservationsService);
  protected readonly step = signal<ReservationStep>('search');
  protected readonly slot = signal<SelectedSlot | null>(null);
  protected readonly reservation = signal<Reservation | null>(null);
  protected readonly errorMessage = signal('');
  protected readonly submitting = signal(false);
  protected readonly formatDate = formatDate;
  protected readonly formatPeople = formatPeople;

  protected chooseSlot(slot: SelectedSlot): void {
    this.slot.set(slot);
    this.errorMessage.set('');
    this.step.set('details');
  }

  protected backToSearch(): void {
    this.errorMessage.set('');
    this.step.set('search');
  }

  protected completeReservation(notes: string): void {
    const slot = this.slot();
    if (!slot || this.submitting()) return;

    this.errorMessage.set('');
    this.submitting.set(true);
    this.reservations
      .create({
        fecha: slot.date,
        hora: slot.time,
        personas: slot.partySize,
        ...(slot.zone && { zona: slot.zone }),
        observaciones: notes,
      })
      .subscribe({
        next: (reservation) => {
          this.submitting.set(false);
          this.reservation.set(reservation);
          this.step.set('confirmation');
        },
        error: (error: unknown) => {
          this.submitting.set(false);
          this.errorMessage.set(apiErrorMessage(error));
        },
      });
  }
}
