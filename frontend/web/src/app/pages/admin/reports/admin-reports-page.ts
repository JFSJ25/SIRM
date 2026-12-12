import { Component, computed, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import {
  CancellationsReportRow,
  OccupancyReportRow,
  ReportFilters,
  ReportType,
  ReservationsReportRow,
} from '../../../core/admin/admin.models';
import { AdminService } from '../../../core/admin/admin.service';
import { apiErrorMessage } from '../../../core/api-error';
import { formatDate, todayInputValue } from '../../../shared/format';

// Reportes calculados por la base (RF-53 a RF-55) y su descarga en CSV (RF-56)
@Component({
  selector: 'app-admin-reports-page',
  templateUrl: './admin-reports-page.html',
  // El mismo ancho en todas las filas, para que las barras empiecen y terminen igual
  styles: '.bar-label { width: 4rem }',
})
export class AdminReportsPage {
  private readonly admin = inject(AdminService);
  // Empieza con los últimos 30 días
  protected readonly filters = signal<ReportFilters>({
    desde: todayInputValue(-30),
    hasta: todayInputValue(),
    agrupar: 'dia',
  });
  protected readonly reservations = signal<ReservationsReportRow[]>([]);
  protected readonly occupancy = signal<OccupancyReportRow[]>([]);
  protected readonly cancellations = signal<CancellationsReportRow[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly formatDate = formatDate;

  // Horas con el mayor porcentaje de ocupación
  protected readonly peakHours = computed(() => {
    const highest = Math.max(0, ...this.occupancy().map((row) => row.porcentaje_ocupacion));
    return this.occupancy()
      .filter((row) => highest > 0 && row.porcentaje_ocupacion === highest)
      .map((row) => row.franja);
  });

  constructor() {
    this.load();
  }

  protected submit(event: Event): void {
    event.preventDefault();
    const data = new FormData(event.target as HTMLFormElement);
    this.filters.set({
      desde: String(data.get('desde')),
      hasta: String(data.get('hasta')),
      agrupar: String(data.get('agrupar')),
    });
    this.load();
  }

  protected download(type: ReportType): void {
    this.error.set('');
    this.admin.getReportCsv(type, this.filters()).subscribe({
      next: (file) => {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(file);
        link.download = `${type}_${this.filters().desde}_${this.filters().hasta}.csv`;
        link.click();
        URL.revokeObjectURL(link.href);
      },
      error: (error: unknown) => this.error.set(apiErrorMessage(error)),
    });
  }

  private load(): void {
    this.error.set('');
    forkJoin({
      reservations: this.admin.getReservationsReport(this.filters()),
      occupancy: this.admin.getOccupancyReport(this.filters()),
      cancellations: this.admin.getCancellationsReport(this.filters()),
    }).subscribe({
      next: ({ reservations, occupancy, cancellations }) => {
        this.reservations.set(reservations);
        this.occupancy.set(occupancy);
        // Solo los días que tuvieron alguna
        this.cancellations.set(cancellations.filter((row) => row.canceladas + row.no_asistio > 0));
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error));
        this.loading.set(false);
      },
    });
  }
}
