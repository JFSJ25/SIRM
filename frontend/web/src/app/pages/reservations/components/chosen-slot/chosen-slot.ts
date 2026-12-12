import { Component, input } from '@angular/core';
import { formatDate, formatPeople } from '../../../../shared/format';
import { TableMark } from '../../../../shared/table-mark/table-mark';
import { SelectedSlot } from '../../reservation.models';

// Lo elegido antes de guardar. Lo usan crear y modificar, del cliente y del personal
@Component({
  selector: 'app-chosen-slot',
  imports: [TableMark],
  templateUrl: './chosen-slot.html',
  styleUrl: './chosen-slot.css',
})
export class ChosenSlot {
  readonly slot = input.required<SelectedSlot>();
  readonly title = input('Tu mesa');
  protected readonly formatDate = formatDate;
  protected readonly formatPeople = formatPeople;
}
