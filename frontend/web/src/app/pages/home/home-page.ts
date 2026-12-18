import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { formatPeople, partyTitle, todayInputValue } from '../../shared/format';
import { TableMark } from '../../shared/table-mark/table-mark';
import { DishCarousel } from './dish-carousel/dish-carousel';
import { SearchFields } from '../reservations/components/search-fields/search-fields';
import { ReservationSearchService } from '../reservations/reservation-search.service';

// Ninguna mesa pasa de 10 personas (RN-10)
const maxPeople = 10;

// El inicio ya es el primer paso de la reserva: lo que se elige aquí se guarda en
// ReservationSearchService y Reservar empieza con eso, aunque antes haya que ingresar
@Component({
  selector: 'app-home-page',
  imports: [DishCarousel, RouterLink, SearchFields, TableMark],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
})
export class HomePage {
  private readonly router = inject(Router);
  private readonly search = inject(ReservationSearchService);
  private readonly saved = this.search.criteria();
  protected readonly user = inject(AuthService).user;
  // En Reservar se pueden escribir más de 10 personas; aquí los botones llegan hasta 10
  protected readonly people = signal(Math.min(this.saved?.partySize ?? 4, maxPeople));
  protected readonly date = signal(this.saved?.date ?? todayInputValue());
  protected readonly zone = signal(this.saved?.zone ?? '');
  protected readonly maxPeople = maxPeople;
  protected readonly title = computed(() => partyTitle(this.people()));
  // Al cambiar el título, el texto nuevo entra con un fundido corto. No al abrir la
  // página: "animated" se enciende después del primer dibujo
  protected readonly animated = signal(false);
  private readonly submit = viewChild<ElementRef<HTMLButtonElement>>('submit');

  constructor() {
    afterNextRender(() => this.animated.set(true));
  }
  protected readonly formatPeople = formatPeople;

  protected changePeople(difference: number): void {
    this.people.update((people) => people + difference);
    this.remember();
  }

  // Cada cambio se guarda: si el cliente va a "Ingresar" o a "Reservar mesa", no se pierde
  protected remember(): void {
    this.search.save({ date: this.date(), partySize: this.people(), zone: this.zone() });
  }

  // Las tarjetas de ambiente eligen la zona en el buscador y llevan al botón "Ver horarios",
  // para que se vea el cambio en "Elige tu ambiente"
  protected pickZone(zone: string): void {
    this.zone.set(zone);
    this.remember();
    const button = this.submit()?.nativeElement;
    button?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
    button?.focus({ preventScroll: true });
  }

  protected showTimes(event: Event): void {
    event.preventDefault();
    this.remember();
    void this.router.navigate(['/reservar']);
  }
}
