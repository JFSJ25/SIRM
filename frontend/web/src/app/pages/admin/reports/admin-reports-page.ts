import { Component, computed, inject, signal } from '@angular/core';
import { AdminApiService, adminApiErrorMessage } from '../../../core/admin/admin-api.service';

@Component({
  selector: 'app-admin-reports-page',
  templateUrl: './admin-reports-page.html',
  styleUrl: '../admin-shared.css',
})
export class AdminReportsPage {
  protected readonly data = inject(AdminApiService);
  protected readonly period = signal(7);
  protected readonly errorMessage = signal('');
  protected readonly report = computed(() => {
    const records = this.data.reportReservations();
    const total = records.length;
    const countStatus = (status: string) =>
      records.filter((reservation) => reservation.status === status).length;
    const byHour = [
      {
        label: '12:00–14:00',
        count: records.filter((reservation) => this.minutes(reservation.time) < 14 * 60).length,
      },
      {
        label: '14:00–16:00',
        count: records.filter(
          (reservation) =>
            this.minutes(reservation.time) >= 14 * 60 && this.minutes(reservation.time) < 16 * 60,
        ).length,
      },
      {
        label: '18:00–20:00',
        count: records.filter(
          (reservation) =>
            this.minutes(reservation.time) >= 18 * 60 && this.minutes(reservation.time) < 20 * 60,
        ).length,
      },
      {
        label: '20:00–22:00',
        count: records.filter((reservation) => this.minutes(reservation.time) >= 20 * 60).length,
      },
    ];
    const largestHourCount = Math.max(1, ...byHour.map((item) => item.count));
    return {
      records,
      total,
      cancelled: countStatus('cancelada'),
      noShows: countStatus('no_asistio'),
      completed: countStatus('completada'),
      confirmed: countStatus('confirmada'),
      byHour: byHour.map((item) => ({
        ...item,
        percentage: Math.round((item.count / largestHourCount) * 100),
      })),
    };
  });

  constructor() {
    void this.loadReport();
  }

  protected updatePeriod(event: Event): void {
    const period = Number((event.target as HTMLSelectElement).value);
    if ([7, 30].includes(period)) {
      this.period.set(period);
      void this.loadReport();
    }
  }

  protected exportCsv(): void {
    const headers = [
      'codigo',
      'nombre',
      'telefono',
      'fecha',
      'hora',
      'personas',
      'mesa',
      'zona',
      'estado',
      'origen',
    ];
    const rows = this.report().records.map((reservation) => [
      reservation.code,
      reservation.guestName,
      reservation.phone,
      reservation.date,
      reservation.time,
      reservation.guests,
      reservation.tableNumber,
      reservation.zone,
      reservation.status,
      reservation.origin,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(','))
      .join('\r\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hermos-reservas-${this.period()}-dias.csv`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  private async loadReport(): Promise<void> {
    try {
      await this.data.loadReports(this.period());
      this.errorMessage.set('');
    } catch (error) {
      this.errorMessage.set(adminApiErrorMessage(error, 'No se pudo cargar el reporte.'));
    }
  }

  private minutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }
}
