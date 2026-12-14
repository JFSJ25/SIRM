import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  AlertController, IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonText,
  IonTitle, IonToolbar
} from '@ionic/angular';
import { apiErrorMessage } from '../../core/api-error';
import { Reservation } from '../../core/reservations/reservation.models';
import { ReservationsService } from '../../core/reservations/reservations.service';
import { confirmAction } from '../../shared/confirm';
import { formatDate } from '../../shared/format';
import { ReservationSummary } from '../reservations/components/reservation-summary/reservation-summary';

// Detalle de una reserva (RF-19), con modificar y cancelar si todavía no pasó
@Component({
  selector: 'app-reservation-detail-page',
  imports: [
    IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonText, IonTitle, IonToolbar,
    RouterLink, ReservationSummary
  ],
  templateUrl: './reservation-detail-page.html',
})
export class ReservationDetailPage {
  private readonly reservations = inject(ReservationsService);
  private readonly alerts = inject(AlertController);
  protected readonly code = inject(ActivatedRoute).snapshot.paramMap.get('codigo') ?? '';
  protected readonly reservation = signal<Reservation | null>(null);
  protected readonly error = signal('');
  protected readonly notice = signal('');
  protected readonly cancelling = signal(false);

  constructor() {
    this.load();
  }

  protected async askCancel(reservation: Reservation): Promise<void> {
    if (this.cancelling()) return;
    const accepted = await confirmAction(this.alerts, {
      title: '¿Cancelar esta reserva?',
      text: `Es la del ${formatDate(reservation.fecha)} a las ${reservation.hora}. No se puede deshacer.`,
      action: 'Cancelar reserva',
    });
    if (accepted) this.cancel();
  }

  private cancel(): void {
    this.error.set('');
    this.cancelling.set(true);
    this.reservations.cancel(this.code).subscribe({
      next: () => {
        this.cancelling.set(false);
        this.notice.set('La reserva fue cancelada.');
        this.load();
      },
      error: (error: unknown) => {
        this.cancelling.set(false);
        this.error.set(apiErrorMessage(error));
      },
    });
  }

  private load(): void {
    this.reservations.getByCode(this.code).subscribe({
      next: (reservation) => this.reservation.set(reservation),
      error: (error: unknown) => this.error.set(apiErrorMessage(error)),
    });
  }
}
