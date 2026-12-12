import { Component, computed, input, output, signal } from '@angular/core';
import { ReservationCriteria, ZonePreference } from '../../reservation.models';

@Component({
  selector: 'app-availability-form',
  templateUrl: './availability-form.html',
  styleUrl: './availability-form.css',
})
export class AvailabilityForm {
  readonly minimumDate = this.toDateInputValue(new Date());
  readonly maxAdvanceDays = input(30);
  readonly loading = input(false);
  readonly maximumDate = computed(() =>
    this.toDateInputValue(this.addDays(new Date(), this.maxAdvanceDays())),
  );
  readonly criteriaSubmitted = output<ReservationCriteria>();
  protected readonly date = signal(this.minimumDate);
  protected readonly partySize = signal(2);
  protected readonly zone = signal<ZonePreference>('Cualquier zona');

  protected updateDate(event: Event): void {
    this.date.set((event.target as HTMLInputElement).value);
  }

  protected updatePartySize(event: Event): void {
    const size = Number((event.target as HTMLSelectElement).value);
    if (Number.isInteger(size) && size >= 1 && size <= 10) {
      this.partySize.set(size);
    }
  }

  protected updateZone(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    if (value === 'Cualquier zona' || value === 'Interior' || value === 'Terraza') {
      this.zone.set(value);
    }
  }

  protected submit(): void {
    this.criteriaSubmitted.emit({
      date: this.date(),
      partySize: this.partySize(),
      zone: this.zone(),
    });
  }

  private toDateInputValue(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private addDays(date: Date, days: number): Date {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }
}
