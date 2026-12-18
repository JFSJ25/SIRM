import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonNote,
  IonText,
  IonTextarea,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { locationOutline, musicalNotesOutline, restaurantOutline } from 'ionicons/icons';
import { apiErrorMessage } from '../../core/api-error';
import { AuthService } from '../../core/auth/auth.service';
import { Reservation } from '../../core/reservations/reservation.models';
import { ReservationsService } from '../../core/reservations/reservations.service';
import { formatDate, formatPeople } from '../../shared/format';
import { AvailabilityForm } from './components/availability-form/availability-form';
import { TableMark } from '../../shared/table-mark/table-mark';
import { ReservationSummary } from './components/reservation-summary/reservation-summary';
import { SelectedSlot } from './reservation.models';
import { ReservationSearchService } from './reservation-search.service';

type ReservationStep = 'search' | 'details' | 'confirmation';

// Reservar en 3 pasos desde el ingreso (RNF-11): buscar, elegir la hora y confirmar
@Component({
  selector: 'app-reservation-page',
  imports: [
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonNote,
    IonText,
    IonTextarea,
    IonToolbar,
    RouterLink,
    AvailabilityForm,
    ReservationSummary,
    TableMark,
  ],
  templateUrl: './reservation-page.html',
  styleUrl: './reservation-page.css',
})
export class ReservationPage {
  private readonly reservations = inject(ReservationsService);
  protected readonly user = inject(AuthService).user;
  // "Hola, Ana" sobre la búsqueda: muestra que la sesión está iniciada (solo el primer nombre)
  protected readonly firstName = computed(() => this.user()?.nombre.trim().split(/\s+/)[0] ?? '');
  protected readonly step = signal<ReservationStep>('search');
  // Lo que el cliente ya había buscado en esta sesión; si hay algo, se consulta solo
  protected readonly search = inject(ReservationSearchService);
  // Al volver de "Elegir otra hora", el formulario empieza con lo elegido (slot) y busca solo
  protected readonly initial = this.search.criteria();
  protected readonly slot = signal<SelectedSlot | null>(null);
  protected readonly reservation = signal<Reservation | null>(null);
  protected readonly notes = signal('');
  protected readonly errorMessage = signal('');
  protected readonly submitting = signal(false);
  protected readonly formatDate = formatDate;
  protected readonly formatPeople = formatPeople;

  constructor() {
    // Íconos de los accesos al menú, a los eventos y a dónde estamos, en la barra de arriba
    addIcons({ locationOutline, musicalNotesOutline, restaurantOutline });
  }

  protected chooseSlot(slot: SelectedSlot): void {
    this.slot.set(slot);
    this.search.save({ date: slot.date, partySize: slot.partySize, zone: slot.zone });
    this.errorMessage.set('');
    this.step.set('details');
  }

  protected backToSearch(): void {
    this.errorMessage.set('');
    this.step.set('search');
  }

  // Vuelve a empezar después de reservar, por si el cliente quiere otra reserva
  protected startAgain(): void {
    this.reservation.set(null);
    this.slot.set(null);
    this.notes.set('');
    this.step.set('search');
  }

  protected completeReservation(): void {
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
        observaciones: this.notes().trim(),
      })
      .subscribe({
        next: (reservation) => {
          this.submitting.set(false);
          this.reservation.set(reservation);
          this.search.clear();
          this.step.set('confirmation');
        },
        error: (error: unknown) => {
          this.submitting.set(false);
          this.errorMessage.set(apiErrorMessage(error));
        },
      });
  }
}
