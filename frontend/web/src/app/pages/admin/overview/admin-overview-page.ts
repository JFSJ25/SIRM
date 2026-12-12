import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { apiErrorMessage } from '../../../core/api-error';
import { DaySummary, StaffReservation } from '../../../core/staff/staff.models';
import { StaffService } from '../../../core/staff/staff.service';
import { formatDate, statusColors, statusLabel, todayInputValue } from '../../../shared/format';

// Resumen y agenda de hoy (RF-40), con los mismos datos que ve el personal
@Component({
  selector: 'app-admin-overview-page',
  imports: [RouterLink],
  templateUrl: './admin-overview-page.html',
})
export class AdminOverviewPage {
  protected readonly today = todayInputValue();
  protected readonly summary = signal<DaySummary | null>(null);
  protected readonly reservations = signal<StaffReservation[]>([]);
  protected readonly error = signal('');
  protected readonly formatDate = formatDate;
  protected readonly statusColors = statusColors;
  protected readonly statusLabel = statusLabel;

  constructor() {
    const staff = inject(StaffService);
    forkJoin({
      summary: staff.getDaySummary(),
      reservations: staff.getReservations({ fecha: this.today, estado: 'activas' }),
    }).subscribe({
      next: ({ summary, reservations }) => {
        this.summary.set(summary);
        this.reservations.set(reservations);
      },
      error: (error: unknown) => this.error.set(apiErrorMessage(error)),
    });
  }
}
