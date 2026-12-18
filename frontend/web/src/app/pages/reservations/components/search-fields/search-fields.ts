import { Component, computed, input, model } from '@angular/core';
import { dateParts, formatDate, todayInputValue } from '../../../../shared/format';

// Ninguna mesa pasa de 10 personas (RN-10): el botón + se detiene ahí. Si se escribe un
// número mayor en el campo, la API avisa el máximo (RF-13)
const maxPeople = 10;

// Personas, día y zona. Los usan el inicio y la búsqueda de horarios
@Component({
  selector: 'app-search-fields',
  templateUrl: './search-fields.html',
  styleUrl: './search-fields.css',
})
export class SearchFields {
  readonly date = model.required<string>();
  readonly partySize = model.required<number>();
  readonly zone = model.required<string>();
  // El inicio muestra las personas en el título, con sus propios botones
  readonly showPeople = input(true);
  // Al cliente se le habla de "ambiente"; el personal sigue con "Zona", como en su panel
  readonly zoneLabel = input('Elige tu ambiente');

  protected readonly maxPeople = maxPeople;
  protected readonly today = todayInputValue();
  // Los próximos 7 días como botones; los demás, con el campo de fecha
  protected readonly days = Array.from({ length: 7 }, (_, index) => {
    const value = todayInputValue(index);
    return { value, label: formatDate(value), ...dateParts(value) };
  });
  protected readonly zones = [
    { value: '', id: 'zona-cualquiera', label: 'Sin preferencia' },
    { value: 'Interior', id: 'zona-interior', label: 'Interior' },
    { value: 'Terraza', id: 'zona-terraza', label: 'Terraza' },
  ];
  protected readonly dateLabel = computed(() => (this.date() ? formatDate(this.date()) : ''));

  protected changePeople(difference: number): void {
    this.partySize.update((people) => Math.min(maxPeople, Math.max(1, (people || 0) + difference)));
  }

  protected updateDate(event: Event): void {
    this.date.set((event.target as HTMLInputElement).value);
  }

  protected updatePartySize(event: Event): void {
    this.partySize.set((event.target as HTMLInputElement).valueAsNumber);
  }
}
