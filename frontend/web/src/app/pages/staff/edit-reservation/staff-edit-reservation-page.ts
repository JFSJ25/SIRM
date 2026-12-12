import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { apiErrorMessage } from '../../../core/api-error';
import { Reservation } from '../../../core/reservations/reservation.models';
import { StaffService } from '../../../core/staff/staff.service';
import { formatDate, formatPeople } from '../../../shared/format';
import { AvailabilityForm } from '../../reservations/components/availability-form/availability-form';
import { ChosenSlot } from '../../reservations/components/chosen-slot/chosen-slot';
import { ReservationSummary } from '../../reservations/components/reservation-summary/reservation-summary';
import { SelectedSlot } from '../../reservations/reservation.models';

// Modificar la reserva de un cliente (RF-34): buscar otro horario, comparar y guardar
@Component({
  selector: 'app-staff-edit-reservation-page',
  imports: [AvailabilityForm, ChosenSlot, ReservationSummary, RouterLink],
  templateUrl: './staff-edit-reservation-page.html',
})
export class StaffEditReservationPage {
  private readonly staff = inject(StaffService);
  private readonly code = inject(ActivatedRoute).snapshot.paramMap.get('codigo') ?? '';
  protected readonly step = signal<'search' | 'review' | 'done'>('search');
  protected readonly customerName = signal('');
  protected readonly reservation = signal<Reservation | null>(null);
  // Empieza con los datos de la reserva y cambia con lo que se elige
  protected readonly slot = signal<SelectedSlot | null>(null);
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly formatDate = formatDate;
  protected readonly formatPeople = formatPeople;

  constructor() {
    this.staff.getByCode(this.code).subscribe({
      next: (reservation) => {
        if (!reservation) {
          this.error.set('Reserva no encontrada.');
          return;
        }
        this.customerName.set(reservation.nombre_contacto);
        this.reservation.set(reservation);
        this.slot.set({
          date: reservation.fecha,
          time: reservation.hora,
          partySize: reservation.personas,
          // Sin zona preferida, "zona" es solo la de la mesa que le tocó
          zone: reservation.zona_preferida_id === null ? '' : reservation.zona,
        });
      },
      error: (error: unknown) => this.error.set(apiErrorMessage(error)),
    });
  }

  protected chooseSlot(slot: SelectedSlot): void {
    this.slot.set(slot);
    this.step.set('review');
  }

  protected backToSearch(): void {
    this.error.set('');
    this.step.set('search');
  }

  protected save(): void {
    const slot = this.slot();
    if (!slot || this.saving()) return;

    this.error.set('');
    this.saving.set(true);
    // La API recibe la reserva completa; sin zona queda sin preferencia
    this.staff
      .update(this.code, {
        fecha: slot.date,
        hora: slot.time,
        personas: slot.partySize,
        ...(slot.zone && { zona: slot.zone }),
      })
      .subscribe({
        next: (reservation) => {
          this.saving.set(false);
          this.reservation.set(reservation);
          this.step.set('done');
        },
        error: (error: unknown) => {
          this.saving.set(false);
          this.error.set(apiErrorMessage(error));
        },
      });
  }
}
