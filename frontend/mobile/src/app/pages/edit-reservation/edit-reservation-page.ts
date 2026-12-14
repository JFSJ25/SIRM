import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonNote,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { apiErrorMessage } from '../../core/api-error';
import { Reservation } from '../../core/reservations/reservation.models';
import { ReservationsService } from '../../core/reservations/reservations.service';
import { formatDate, formatPeople } from '../../shared/format';
import { AvailabilityForm } from '../reservations/components/availability-form/availability-form';
import { TableMark } from '../../shared/table-mark/table-mark';
import { ReservationSummary } from '../reservations/components/reservation-summary/reservation-summary';
import { SelectedSlot } from '../reservations/reservation.models';

type EditStep = 'search' | 'review' | 'done';

// Modificar una reserva (RF-20): buscar otro horario, comparar y guardar.
// Si la base rechaza el cambio, la reserva original queda intacta (RN-20).
@Component({
  selector: 'app-edit-reservation-page',
  imports: [
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonNote,
    IonText,
    IonTitle,
    IonToolbar,
    RouterLink,
    AvailabilityForm,
    ReservationSummary,
    TableMark,
  ],
  templateUrl: './edit-reservation-page.html',
  styleUrl: './edit-reservation-page.css',
})
export class EditReservationPage {
  private readonly reservations = inject(ReservationsService);
  private readonly code = inject(ActivatedRoute).snapshot.paramMap.get('codigo') ?? '';
  protected readonly step = signal<EditStep>('search');
  protected readonly reservation = signal<Reservation | null>(null);
  // Empieza con los datos de la reserva y cambia con lo que elige el cliente
  protected readonly slot = signal<SelectedSlot | null>(null);
  protected readonly error = signal('');
  protected readonly saving = signal(false);
  protected readonly formatDate = formatDate;
  protected readonly formatPeople = formatPeople;

  constructor() {
    this.reservations.getByCode(this.code).subscribe({
      next: (reservation) => {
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
    this.reservations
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
