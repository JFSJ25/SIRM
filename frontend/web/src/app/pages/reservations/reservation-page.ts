import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, type ParamMap } from '@angular/router';
import { apiErrorMessage } from '../../core/api-error';
import { Reservation } from '../../core/reservations/reservation.models';
import { ReservationsService } from '../../core/reservations/reservations.service';
import { todayInputValue } from '../../shared/format';
import { AvailabilityForm } from './components/availability-form/availability-form';
import { ChosenSlot } from './components/chosen-slot/chosen-slot';
import { GuestDetailsForm } from './components/guest-details-form/guest-details-form';
import { ReservationConfirmation } from './components/reservation-confirmation/reservation-confirmation';
import { ReservationCriteria, SelectedSlot } from './reservation.models';

type ReservationStep = 'search' | 'details' | 'confirmation';

@Component({
  selector: 'app-reservation-page',
  imports: [AvailabilityForm, ChosenSlot, GuestDetailsForm, ReservationConfirmation],
  templateUrl: './reservation-page.html',
  styleUrl: './reservation-page.css',
})
export class ReservationPage {
  private readonly reservations = inject(ReservationsService);
  protected readonly step = signal<ReservationStep>('search');
  // Lo que se eligió en el inicio y, después, la última búsqueda
  protected criteria = getCriteria(inject(ActivatedRoute).snapshot.queryParamMap);
  protected readonly slot = signal<SelectedSlot | null>(null);
  protected readonly reservation = signal<Reservation | null>(null);
  protected readonly errorMessage = signal('');
  protected readonly submitting = signal(false);

  protected chooseSlot(slot: SelectedSlot): void {
    this.slot.set(slot);
    this.criteria = slot;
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

// /reservar?personas=4&fecha=2026-12-15&zona=Terraza. Sin una fecha válida se empieza de cero
function getCriteria(params: ParamMap): ReservationCriteria | null {
  const date = params.get('fecha') ?? '';
  const partySize = Number(params.get('personas'));
  const zone = params.get('zona') ?? '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < todayInputValue() || !(partySize >= 1))
    return null;
  return { date, partySize, zone: ['Interior', 'Terraza'].includes(zone) ? zone : '' };
}
