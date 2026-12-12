import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-time-slot-list',
  templateUrl: './time-slot-list.html',
  styleUrl: './time-slot-list.css',
})
export class TimeSlotList {
  readonly times = input.required<string[]>();
  readonly duration = input.required<number>();
  readonly selected = output<string>();
}
