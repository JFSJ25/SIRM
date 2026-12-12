import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { apiErrorMessage } from '../../../core/api-error';
import { Reservation } from '../../../core/reservations/reservation.models';
import { Customer } from '../../../core/staff/staff.models';
import { StaffService } from '../../../core/staff/staff.service';
import { formatDate, formatPeople } from '../../../shared/format';
import { AvailabilityForm } from '../../reservations/components/availability-form/availability-form';
import { ReservationSummary } from '../../reservations/components/reservation-summary/reservation-summary';
import { SelectedSlot } from '../../reservations/reservation.models';

// Reserva telefónica o presencial, con o sin cuenta (RF-32): horario, cliente y resumen
@Component({
  selector: 'app-new-reservation-page',
  imports: [AvailabilityForm, ReservationSummary, RouterLink],
  templateUrl: './new-reservation-page.html',
})
export class NewReservationPage {
  private readonly staff = inject(StaffService);
  protected readonly step = signal<'search' | 'customer' | 'done'>('search');
  protected readonly slot = signal<SelectedSlot | null>(null);
  protected readonly hasAccount = signal(false);
  protected readonly customers = signal<Customer[] | null>(null); // null: todavía no se busca
  protected readonly customer = signal<Customer | null>(null);
  protected readonly reservation = signal<Reservation | null>(null);
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly formatDate = formatDate;
  protected readonly formatPeople = formatPeople;

  protected chooseSlot(slot: SelectedSlot): void {
    this.slot.set(slot);
    this.error.set('');
    this.step.set('customer');
  }

  protected backToSearch(): void {
    this.error.set('');
    this.step.set('search');
  }

  protected setHasAccount(hasAccount: boolean): void {
    this.hasAccount.set(hasAccount);
    this.customer.set(null);
    this.customers.set(null);
    this.error.set('');
  }

  protected searchCustomers(event: Event): void {
    event.preventDefault();
    const search = String(new FormData(event.target as HTMLFormElement).get('busqueda') ?? '');
    this.error.set('');
    this.customer.set(null);
    this.staff.searchCustomers(search).subscribe({
      next: (customers) => this.customers.set(customers),
      error: (error: unknown) => this.error.set(apiErrorMessage(error)),
    });
  }

  protected save(event: Event): void {
    event.preventDefault();
    const slot = this.slot();
    const customer = this.customer();
    if (!slot || this.saving()) return;
    if (this.hasAccount() && !customer) {
      this.error.set('Busca y elige al cliente.');
      return;
    }

    const data = new FormData(event.target as HTMLFormElement);
    const text = (field: string) => String(data.get(field) ?? '').trim();
    this.error.set('');
    this.saving.set(true);
    this.staff
      .create({
        fecha: slot.date,
        hora: slot.time,
        personas: slot.partySize,
        ...(slot.zone && { zona: slot.zone }),
        ...(customer
          ? { cliente_id: customer.id }
          : { nombre: text('nombre'), telefono: text('telefono') }),
        origen: text('origen'),
        observaciones: text('observaciones'),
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
