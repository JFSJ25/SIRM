import { Component, inject, signal, viewChild } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { apiErrorMessage } from '../../core/api-error';
import { ReminderAction, Reservation } from '../../core/reservations/reservation.models';
import { ReservationsService } from '../../core/reservations/reservations.service';
import { ConfirmDialog } from '../../shared/confirm-dialog/confirm-dialog';
import { ReservationSummary } from '../reservations/components/reservation-summary/reservation-summary';

// Responde al enlace del correo de recordatorio (RF-29). No pide iniciar sesión:
// el token del enlace identifica al cliente y la reserva. Abrirla no cambia nada.
@Component({
  selector: 'app-reminder-page',
  imports: [ConfirmDialog, ReservationSummary, RouterLink],
  templateUrl: './reminder-page.html',
})
export class ReminderPage {
  private readonly reservations = inject(ReservationsService);
  private readonly dialog = viewChild.required(ConfirmDialog);
  protected readonly token = inject(ActivatedRoute).snapshot.queryParamMap.get('token') ?? '';
  protected readonly reservation = signal<Reservation | null>(null);
  protected readonly notice = signal('');
  protected readonly error = signal('');
  protected readonly sending = signal(false);

  protected askCancel(): void {
    this.dialog().ask(
      {
        title: '¿Cancelar esta reserva?',
        text: 'La mesa queda libre para otras personas. No se puede deshacer.',
        action: 'Cancelar reserva',
      },
      () => this.answer('cancelar'),
    );
  }

  protected answer(action: ReminderAction): void {
    this.error.set('');
    this.sending.set(true);
    this.reservations.answerReminder(this.token, action).subscribe({
      next: ({ mensaje, reserva }) => {
        this.sending.set(false);
        this.notice.set(mensaje);
        this.reservation.set(reserva);
      },
      error: (error: unknown) => {
        this.sending.set(false);
        this.error.set(apiErrorMessage(error));
      },
    });
  }
}
