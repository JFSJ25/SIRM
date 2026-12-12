import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';
import {
  AvailabilityResponse,
  CreatedReservation,
} from '../../core/reservations/reservation.models';
import { ReservationsService } from '../../core/reservations/reservations.service';
import { AvailabilityForm } from './components/availability-form/availability-form';
import { GuestDetailsForm } from './components/guest-details-form/guest-details-form';
import { ReservationConfirmation } from './components/reservation-confirmation/reservation-confirmation';
import { TimeSlotList } from './components/time-slot-list/time-slot-list';
import { GuestDetails, ReservationCriteria } from './reservation.models';

type ReservationStep = 'search' | 'details' | 'confirmation';

@Component({
  selector: 'app-reservation-page',
  imports: [AvailabilityForm, TimeSlotList, GuestDetailsForm, ReservationConfirmation],
  templateUrl: './reservation-page.html',
  styleUrl: './reservation-page.css',
})
export class ReservationPage {
  private readonly auth = inject(AuthService);
  private readonly reservations = inject(ReservationsService);
  protected readonly step = signal<ReservationStep>('search');
  protected readonly criteria = signal<ReservationCriteria | null>(null);
  protected readonly guest = signal<GuestDetails | null>(null);
  protected readonly availableTimes = signal<string[]>([]);
  protected readonly selectedTime = signal('');
  protected readonly errorMessage = signal('');
  protected readonly searched = signal(false);
  protected readonly confirmationCode = signal('');
  protected readonly assignedTable = signal(0);
  protected readonly maxAdvanceDays = signal(30);
  protected readonly searching = signal(false);
  protected readonly submitting = signal(false);
  protected readonly duration = computed(() => {
    const criteria = this.criteria();
    const rules = this.rules();
    if (!criteria || !rules) return 90;
    return criteria.partySize > 6
      ? rules.duracion_reserva_mas_de_6_minutos
      : rules.duracion_reserva_hasta_6_minutos;
  });
  private readonly rules = signal<AvailabilityResponse | null>(null);
  private availabilityRequestId = 0;

  protected search(criteria: ReservationCriteria): void {
    const requestId = ++this.availabilityRequestId;
    this.errorMessage.set('');
    this.searched.set(true);
    this.selectedTime.set('');
    this.step.set('search');
    this.criteria.set(criteria);
    this.availableTimes.set([]);
    this.searching.set(true);
    this.reservations.getAvailability(criteria.date, criteria.partySize, criteria.zone).subscribe({
      next: (result) => {
        if (requestId !== this.availabilityRequestId) return;
        this.searching.set(false);
        this.rules.set(result);
        this.maxAdvanceDays.set(result.anticipacion_maxima_dias);
        this.availableTimes.set(result.horarios.map((slot) => slot.hora));
        if (result.horarios.length === 0) {
          this.errorMessage.set('No hay horarios disponibles para esa fecha y tamaño de grupo.');
        }
      },
      error: (error: unknown) => {
        if (requestId !== this.availabilityRequestId) return;
        this.searching.set(false);
        this.errorMessage.set(this.errorMessageFor(error));
      },
    });
  }

  protected chooseTime(time: string): void {
    if (!this.availableTimes().includes(time)) return;
    this.selectedTime.set(time);
    this.errorMessage.set('');
    this.step.set('details');
  }

  protected backToSearch(): void {
    this.step.set('search');
    this.errorMessage.set('');
  }

  protected completeReservation(guest: GuestDetails): void {
    if (this.submitting()) return;
    const criteria = this.criteria();
    if (!criteria || !this.selectedTime() || !this.availableTimes().includes(this.selectedTime())) {
      this.errorMessage.set('Vuelve a elegir un horario antes de continuar.');
      this.step.set('search');
      return;
    }

    this.errorMessage.set('');
    this.submitting.set(true);
    this.reservations
      .create({
        fecha: criteria.date,
        hora: this.selectedTime(),
        personas: criteria.partySize,
        zona: criteria.zone,
        telefono: guest.phone,
        observaciones: guest.notes,
      })
      .subscribe({
        next: (reservation: CreatedReservation) => {
          this.submitting.set(false);
          this.guest.set({
            ...guest,
            name: this.auth.user()?.nombre ?? '',
            email: this.auth.user()?.correo ?? '',
          });
          this.confirmationCode.set(reservation.codigo);
          this.assignedTable.set(reservation.mesa);
          this.step.set('confirmation');
        },
        error: (error: unknown) => {
          this.submitting.set(false);
          this.errorMessage.set(this.errorMessageFor(error));
          this.step.set('search');
          this.searched.set(true);
          this.availableTimes.set([]);
        },
      });
  }

  protected startAgain(): void {
    this.step.set('search');
    this.searched.set(false);
    this.selectedTime.set('');
    this.availableTimes.set([]);
    this.errorMessage.set('');
  }

  private errorMessageFor(error: unknown): string {
    if (error instanceof HttpErrorResponse && typeof error.error?.error?.mensaje === 'string') {
      return error.error.error.mensaje;
    }
    return 'No se pudo conectar con el servidor. Intenta de nuevo.';
  }
}
