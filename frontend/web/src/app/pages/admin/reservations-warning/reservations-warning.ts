import { Component, input, output } from '@angular/core';
import { WarningData } from '../../../core/admin/admin.models';
import { formatDate, formatPeople } from '../../../shared/format';

// Muestra las reservas que afecta un cambio y pide confirmarlo (RF-45)
@Component({
  selector: 'app-reservations-warning',
  templateUrl: './reservations-warning.html',
})
export class ReservationsWarning {
  readonly title = input('Hay reservas en esas fechas');
  readonly warning = input.required<WarningData>();
  readonly confirmed = output<void>();
  readonly cancelled = output<void>();
  protected readonly formatDate = formatDate;
  protected readonly formatPeople = formatPeople;
}
