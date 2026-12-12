import { Component, inject, input, OnInit, output, signal } from '@angular/core';
import { apiErrorMessage } from '../../../../core/api-error';
import {
  AvailabilityResponse,
  Reservation,
} from '../../../../core/reservations/reservation.models';
import { ReservationsService } from '../../../../core/reservations/reservations.service';
import { ReservationCriteria, SelectedSlot } from '../../reservation.models';
import { TimeSlotList } from '../time-slot-list/time-slot-list';

// Busca horarios y avisa cuál eligió el cliente. Lo usan crear y modificar.
@Component({
  selector: 'app-availability-form',
  imports: [TimeSlotList],
  templateUrl: './availability-form.html',
})
export class AvailabilityForm implements OnInit {
  private readonly reservations = inject(ReservationsService);
  // Búsqueda con la que empieza el formulario
  readonly initial = input<ReservationCriteria | null>(null);
  // Al modificar: la reserva actual. La API cuenta su mesa como ocupada, así que su
  // hora podría no aparecer; se agrega a las opciones si el día no cambia.
  readonly current = input<Reservation | null>(null);
  readonly slotSelected = output<SelectedSlot>();

  protected readonly minimumDate = this.toDateInputValue(new Date());
  protected readonly date = signal(this.minimumDate);
  protected readonly partySize = signal(2);
  protected readonly zone = signal('');
  protected readonly loading = signal(false);
  protected readonly error = signal('');
  protected readonly message = signal('');
  protected readonly times = signal<string[]>([]);
  protected readonly otherZone = signal<AvailabilityResponse['otra_zona']>(null);

  ngOnInit(): void {
    const initial = this.initial();
    if (!initial) return;
    this.date.set(initial.date);
    this.partySize.set(initial.partySize);
    this.zone.set(initial.zone);
  }

  protected updateDate(event: Event): void {
    this.date.set((event.target as HTMLInputElement).value);
    this.clearResults();
  }

  protected updatePartySize(event: Event): void {
    this.partySize.set((event.target as HTMLInputElement).valueAsNumber);
    this.clearResults();
  }

  protected updateZone(event: Event): void {
    this.zone.set((event.target as HTMLSelectElement).value);
    this.clearResults();
  }

  protected search(event: Event): void {
    event.preventDefault();
    this.clearResults();
    this.loading.set(true);
    this.reservations.getAvailability(this.date(), this.partySize(), this.zone()).subscribe({
      next: (result) => {
        this.loading.set(false);
        this.times.set(this.withCurrentTime(this.toTimes(result.horarios)));
        this.otherZone.set(result.otra_zona);
        if (result.horarios.length === 0) this.message.set(`${result.mensaje}.`);
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.error.set(apiErrorMessage(error));
      },
    });
  }

  protected choose(time: string, zone: string): void {
    this.slotSelected.emit({ date: this.date(), partySize: this.partySize(), zone, time });
  }

  protected toTimes(slots: { hora: string }[]): string[] {
    return slots.map((slot) => slot.hora);
  }

  private withCurrentTime(times: string[]): string[] {
    const current = this.current();
    if (current?.fecha !== this.date() || times.includes(current.hora)) return times;
    return [...times, current.hora].sort();
  }

  // Los horarios mostrados solo valen para la búsqueda que los pidió
  private clearResults(): void {
    this.error.set('');
    this.message.set('');
    this.times.set([]);
    this.otherZone.set(null);
  }

  private toDateInputValue(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
