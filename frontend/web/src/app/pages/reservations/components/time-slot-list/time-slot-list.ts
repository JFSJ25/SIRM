import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-time-slot-list',
  templateUrl: './time-slot-list.html',
})
export class TimeSlotList {
  readonly title = input.required<string>();
  readonly times = input.required<string[]>();
  readonly selected = output<string>();
}
