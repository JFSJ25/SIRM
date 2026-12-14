import { Component, input, output } from '@angular/core';

// Las horas disponibles como botones. Se usa dos veces: la zona pedida y, si no
// tiene horarios, la otra zona (RF-11).
@Component({
  selector: 'app-time-slot-list',
  templateUrl: './time-slot-list.html',
  styleUrl: './time-slot-list.css',
})
export class TimeSlotList {
  readonly title = input.required<string>();
  readonly times = input.required<string[]>();
  readonly selected = output<string>();
}
