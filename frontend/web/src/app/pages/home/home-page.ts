import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { formatPeople, todayInputValue } from '../../shared/format';
import { TableMark } from '../../shared/table-mark/table-mark';
import { SearchFields } from '../reservations/components/search-fields/search-fields';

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

// El inicio ya es el primer paso de la reserva: lo elegido pasa a /reservar en la dirección
@Component({
  selector: 'app-home-page',
  imports: [RouterLink, SearchFields, TableMark],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
})
export class HomePage {
  private readonly router = inject(Router);
  protected readonly user = inject(AuthService).user;
  protected readonly people = signal(4);
  protected readonly date = signal(todayInputValue());
  protected readonly zone = signal('');
  protected readonly maxPeople = numberNames.length;
  protected readonly peopleName = computed(() => numberNames[this.people() - 1]);
  protected readonly formatPeople = formatPeople;

  protected search(event: Event): void {
    event.preventDefault();
    const zona = this.zone();
    void this.router.navigate(['/reservar'], {
      queryParams: { personas: this.people(), fecha: this.date(), ...(zona && { zona }) },
    });
  }
}
