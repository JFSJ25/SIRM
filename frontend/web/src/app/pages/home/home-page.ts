import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { formatPeople, todayInputValue } from '../../shared/format';
import { TableMark } from '../../shared/table-mark/table-mark';
import { menuSections } from '../public/menu-data';
import { menuPhotos } from '../public/menu-photos';
import { SearchFields } from '../reservations/components/search-fields/search-fields';
import { ReservationSearchService } from '../reservations/reservation-search.service';

// Ninguna mesa pasa de 10 personas (RN-10)
const numberNames = [
  'uno',
  'dos',
  'tres',
  'cuatro',
  'cinco',
  'seis',
  'siete',
  'ocho',
  'nueve',
  'diez',
];

// Las dos fotos del inicio: el nombre y el precio salen de la carta, así no se repiten
const menuDishes = menuSections.flatMap((section) =>
  section.groups.flatMap((group) => group.dishes),
);
const highlights = ['costilla-hermos', 't-bone'].map((photo) => ({
  ...menuDishes.find((dish) => dish.photo === photo)!,
  alt: menuPhotos[photo].alt,
}));

// El inicio ya es el primer paso de la reserva: lo que se elige aquí se guarda en
// ReservationSearchService y Reservar empieza con eso, aunque antes haya que ingresar
@Component({
  selector: 'app-home-page',
  imports: [RouterLink, SearchFields, TableMark],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
})
export class HomePage {
  private readonly router = inject(Router);
  private readonly search = inject(ReservationSearchService);
  private readonly saved = this.search.criteria();
  protected readonly user = inject(AuthService).user;
  // En Reservar se pueden escribir más de 10 personas; aquí el título llega hasta diez
  protected readonly people = signal(Math.min(this.saved?.partySize ?? 4, numberNames.length));
  protected readonly date = signal(this.saved?.date ?? todayInputValue());
  protected readonly zone = signal(this.saved?.zone ?? '');
  protected readonly maxPeople = numberNames.length;
  protected readonly peopleName = computed(() => numberNames[this.people() - 1]);
  protected readonly formatPeople = formatPeople;
  protected readonly highlights = highlights;

  protected changePeople(difference: number): void {
    this.people.update((people) => people + difference);
    this.remember();
  }

  // Cada cambio se guarda: si el cliente va a "Ingresar" o a "Reservar mesa", no se pierde
  protected remember(): void {
    this.search.save({ date: this.date(), partySize: this.people(), zone: this.zone() });
  }

  protected showTimes(event: Event): void {
    event.preventDefault();
    this.remember();
    void this.router.navigate(['/reservar']);
  }
}
