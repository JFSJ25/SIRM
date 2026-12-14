import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  AlertController,
  IonButton,
  IonContent,
  IonHeader,
  IonRefresher,
  IonRefresherContent,
  IonSegment,
  IonSegmentButton,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { apiErrorMessage } from '../../core/api-error';
import { CustomerReservation } from '../../core/reservations/reservation.models';
import { ReservationsService } from '../../core/reservations/reservations.service';
import { confirmAction } from '../../shared/confirm';
import {
  formatDate,
  formatPeople,
  dateParts,
  formatShortDate,
  statusColors,
  statusLabel,
} from '../../shared/format';

type ReservationTab = 'upcoming' | 'history';

@Component({
  selector: 'app-my-reservations-page',
  imports: [
    IonButton,
    IonContent,
    IonHeader,
    IonRefresher,
    IonRefresherContent,
    IonSegment,
    IonSegmentButton,
    IonText,
    IonTitle,
    IonToolbar,
    RouterLink,
  ],
  templateUrl: './my-reservations-page.html',
  styleUrl: './my-reservations-page.css',
})
export class MyReservationsPage {
  private readonly reservationService = inject(ReservationsService);
  private readonly alerts = inject(AlertController);
  protected readonly activeTab = signal<ReservationTab>('upcoming');
  protected readonly notice = signal('');
  protected readonly error = signal('');
  protected readonly loading = signal(true);
  protected readonly cancellingCode = signal('');
  private readonly reservations = signal<CustomerReservation[]>([]);
  // La base decide cuáles son próximas, con la hora del restaurante. Las próximas van de la
  // más cercana a la más lejana; el historial, como llega: la última primero
  protected readonly visibleReservations = computed(() => {
    const upcoming = this.activeTab() === 'upcoming';
    const visible = this.reservations().filter((reservation) => reservation.proxima === upcoming);
    const when = (reservation: CustomerReservation) => reservation.fecha + reservation.hora;
    return upcoming ? visible.sort((a, b) => when(a).localeCompare(when(b))) : visible;
  });
  protected readonly formatPeople = formatPeople;
  protected readonly dateParts = dateParts;
  protected readonly formatShortDate = formatShortDate;
  protected readonly statusColors = statusColors;
  protected readonly statusLabel = statusLabel;

  constructor() {
    this.loadReservations();
  }

  // Se vuelve a consultar cada vez que se entra a la pestaña: la reserva pudo cambiar
  // en la web o en otro dispositivo (RNF-35)
  protected ionViewWillEnter(): void {
    this.loadReservations();
  }

  protected selectTab(tab: ReservationTab): void {
    this.activeTab.set(tab);
    this.notice.set('');
    this.error.set('');
  }

  // Deslizar hacia abajo para actualizar la lista
  protected refresh(event: CustomEvent): void {
    this.loadReservations(() => void (event.target as HTMLIonRefresherElement).complete());
  }

  protected async askCancel(reservation: CustomerReservation): Promise<void> {
    if (this.cancellingCode()) return;
    const accepted = await confirmAction(this.alerts, {
      title: '¿Cancelar esta reserva?',
      text: `Es la del ${formatDate(reservation.fecha)} a las ${reservation.hora}. No se puede deshacer.`,
      action: 'Cancelar reserva',
    });
    if (accepted) this.cancel(reservation.codigo);
  }

  private cancel(code: string): void {
    this.notice.set('');
    this.error.set('');
    this.cancellingCode.set(code);
    this.reservationService.cancel(code).subscribe({
      next: () => {
        this.cancellingCode.set('');
        this.notice.set(`La reserva ${code} fue cancelada.`);
        this.loadReservations();
      },
      error: (error: unknown) => {
        this.cancellingCode.set('');
        this.error.set(apiErrorMessage(error));
      },
    });
  }

  private loadReservations(done?: () => void): void {
    this.loading.set(true);
    this.reservationService.getMine().subscribe({
      next: (reservations) => {
        this.reservations.set(reservations);
        this.loading.set(false);
        done?.();
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error));
        this.loading.set(false);
        done?.();
      },
    });
  }
}
