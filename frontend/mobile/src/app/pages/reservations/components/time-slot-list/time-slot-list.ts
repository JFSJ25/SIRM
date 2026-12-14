import { Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-time-slot-list',
  templateUrl: './time-slot-list.html',
  styleUrl: './time-slot-list.css',
})
export class TimeSlotList {
  readonly title = input.required<string>();
  readonly times = input.required<string[]>();
  readonly selected = output<string>();

  // Solo para leerlos mejor, como en la web; los turnos los decide la base
  protected readonly groups = computed(() =>
    [
      { name: 'Al mediodía', times: this.times().filter((time) => time < '17:00') },
      { name: 'Por la noche', times: this.times().filter((time) => time >= '17:00') },
    ].filter((group) => group.times.length > 0),
  );
}
