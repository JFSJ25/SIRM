import {
  afterNextRender,
  Component,
  computed,
  inject,
  input,
  OnInit,
  output,
  signal,
} from '@angular/core';
import {
  IonButton,
  IonButtons,
  IonDatetime,
  IonDatetimeButton,
  IonIcon,
  IonInput,
  IonModal,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonText,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, remove } from 'ionicons/icons';
import type { Subscription } from 'rxjs';
import { apiErrorMessage } from '../../../../core/api-error';
import {
  AvailabilityResponse,
  Reservation,
} from '../../../../core/reservations/reservation.models';
import { ReservationsService } from '../../../../core/reservations/reservations.service';
import { dateParts, formatDate, partyTitle, todayInputValue } from '../../../../shared/format';
import { TableMark } from '../../../../shared/table-mark/table-mark';
import { ReservationCriteria, SelectedSlot } from '../../reservation.models';
import { TimeSlotList } from '../time-slot-list/time-slot-list';

// Ninguna mesa pasa de 10 personas (RN-10): el botón + se detiene ahí, como en la web.
// Si se escribe un número mayor en el campo, la API avisa el máximo (RF-13)
const maxPeople = 10;

// Busca horarios (personas, día y zona) y avisa cuál eligió el cliente.
// Lo usan la página de reservar y la de modificar, igual que en la web.
@Component({
  selector: 'app-availability-form',
  imports: [
    IonButton,
    IonButtons,
    IonDatetime,
    IonDatetimeButton,
    IonIcon,
    IonInput,
    IonModal,
    IonSegment,
    IonSegmentButton,
    IonSpinner,
    IonText,
    TableMark,
    TimeSlotList,
  ],
  templateUrl: './availability-form.html',
  styleUrl: './availability-form.css',
})
export class AvailabilityForm implements OnInit {
  private readonly reservations = inject(ReservationsService);
  private request?: Subscription;
  // Búsqueda con la que empieza el formulario: se consulta sola, sin pulsar el botón
  readonly initial = input<ReservationCriteria | null>(null);
  // Al modificar: la reserva actual. La API cuenta su mesa como ocupada, así que su hora
  // podría no aparecer; se agrega a las opciones si el día no cambia.
  readonly current = input<Reservation | null>(null);
  readonly slotSelected = output<SelectedSlot>();
  // Cada vez que cambian las personas, el día o la zona
  readonly criteriaChange = output<ReservationCriteria>();

  protected readonly today = todayInputValue();
  protected readonly formatDate = formatDate;
  protected readonly date = signal(todayInputValue());
  protected readonly partySize = signal(2);
  protected readonly zone = signal('');
  protected readonly searched = signal(false);
  protected readonly loading = signal(false);
  protected readonly error = signal('');
  protected readonly message = signal('');
  protected readonly times = signal<string[]>([]);
  protected readonly otherZone = signal<AvailabilityResponse['otra_zona']>(null);
  // "Mesa para ti y tu pareja". Si se escriben más de 10, la API avisa el máximo (RF-13)
  protected readonly title = computed(() => partyTitle(this.partySize()));
  protected readonly maxPeople = maxPeople;
  // Al cambiar el título, el texto nuevo entra con un fundido corto. No al abrir la
  // página: "animated" se enciende después del primer dibujo
  protected readonly animated = signal(false);
  // Los próximos 7 días como botones; otro día, con el calendario de "Otra fecha"
  protected readonly days = Array.from({ length: 7 }, (_, index) => {
    const value = todayInputValue(index);
    return { value, label: formatDate(value), ...dateParts(value) };
  });

  constructor() {
    addIcons({ add, remove });
    afterNextRender(() => this.animated.set(true));
  }

  ngOnInit(): void {
    const initial = this.initial();
    if (!initial) return;
    this.date.set(initial.date);
    this.partySize.set(initial.partySize);
    this.zone.set(initial.zone);
    this.load();
  }

  protected search(): void {
    this.load();
  }

  protected changePeople(difference: number): void {
    this.partySize.update((people) => Math.min(maxPeople, Math.max(1, (people || 0) + difference)));
    this.criteriaChanged();
  }

  protected changeDate(value: string): void {
    // ion-datetime devuelve "2026-12-20T00:00:00"; la API espera solo la fecha
    const date = value.split('T')[0];
    if (date === this.date()) return;
    this.date.set(date);
    this.criteriaChanged();
  }

  // Después de la primera búsqueda, cada cambio vuelve a consultar
  protected criteriaChanged(): void {
    this.criteriaChange.emit({ date: this.date(), partySize: this.partySize(), zone: this.zone() });
    if (this.searched()) this.load();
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

  private load(): void {
    // Si la consulta anterior no terminó, se descarta para que no reemplace a esta
    this.request?.unsubscribe();
    this.searched.set(true);
    this.error.set('');
    this.message.set('');
    this.times.set([]);
    this.otherZone.set(null);
    this.loading.set(true);
    this.request = this.reservations
      .getAvailability(this.date(), this.partySize(), this.zone())
      .subscribe({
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
}
