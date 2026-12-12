import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminApiService } from '../../../core/admin/admin-api.service';
import { adminApiErrorMessage } from '../../../core/admin/admin-api.service';

@Component({
  selector: 'app-admin-overview-page',
  imports: [RouterLink],
  templateUrl: './admin-overview-page.html',
  styleUrl: '../admin-shared.css',
})
export class AdminOverviewPage {
  protected readonly data = inject(AdminApiService);
  protected readonly today = this.formatDate(new Date());
  protected readonly errorMessage = signal('');

  constructor() {
    void this.data.loadOverview().catch((error: unknown) => {
      this.errorMessage.set(adminApiErrorMessage(error, 'No se pudo cargar el resumen.'));
    });
  }

  protected statusLabel(status: string): string {
    const labels: Record<string, string> = {
      pendiente: 'Pendiente',
      confirmada: 'Confirmada',
    };
    return labels[status] ?? status;
  }

  protected statusClass(status: string): string {
    return status === 'pendiente' ? 'pending' : '';
  }

  private formatDate(date: Date): string {
    return new Intl.DateTimeFormat('es-EC', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(date);
  }
}
