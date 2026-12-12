import { Component, computed, inject, signal } from '@angular/core';
import { AdminApiService, adminApiErrorMessage } from '../../../core/admin/admin-api.service';
import { AdminReservationStatus } from '../admin.models';

@Component({
  selector: 'app-admin-reservations-page',
  templateUrl: './admin-reservations-page.html',
  styleUrl: '../admin-shared.css',
})
export class AdminReservationsPage {
  protected readonly data = inject(AdminApiService);
  protected readonly filterDate = signal('');
  protected readonly filterStatus = signal('activas');
  protected readonly filterZone = signal('todas');
  protected readonly filterSearch = signal('');
  protected readonly filteredReservations = computed(() => {
    const query = this.filterSearch().trim().toLocaleLowerCase('es');
    return [...this.data.reservations()]
      .filter(
        (reservation) =>
          !query ||
          `${reservation.guestName} ${reservation.code} ${reservation.phone}`
            .toLocaleLowerCase('es')
            .includes(query),
      )
      .sort(
        (first, second) =>
          first.date.localeCompare(second.date) || first.time.localeCompare(second.time),
      );
  });

  constructor() {
    void this.loadReservations();
  }

  protected updateDate(event: Event): void {
    this.filterDate.set((event.target as HTMLInputElement).value);
    void this.loadReservations();
  }

  protected updateStatus(event: Event): void {
    this.filterStatus.set((event.target as HTMLSelectElement).value);
    void this.loadReservations();
  }

  protected updateZone(event: Event): void {
    this.filterZone.set((event.target as HTMLSelectElement).value);
    void this.loadReservations();
  }

  protected updateSearch(event: Event): void {
    this.filterSearch.set((event.target as HTMLInputElement).value);
    void this.loadReservations();
  }

  protected async updateReservation(id: string | number, event: Event): Promise<void> {
    const status = (event.target as HTMLSelectElement).value as AdminReservationStatus;
    const select = event.target as HTMLSelectElement;
    select.disabled = true;
    this.errorMessage.set('');
    try {
      await this.data.updateReservationStatus(id, status);
      await this.loadReservations();
    } catch (error) {
      this.errorMessage.set(adminApiErrorMessage(error, 'No se pudo actualizar la reserva.'));
      select.value = this.data.reservations().find((item) => item.id === id)?.status ?? 'pendiente';
    } finally {
      select.disabled = false;
    }
  }

  private async loadReservations(): Promise<void> {
    try {
      await this.data.loadReservations({
        fecha: this.filterDate(),
        estado: this.filterStatus(),
        zona:
          this.filterZone() === 'todas'
            ? 'todas'
            : this.filterZone() === 'interior'
              ? 'Interior'
              : 'Terraza',
        q: this.filterSearch(),
      });
      this.errorMessage.set('');
    } catch (error) {
      this.errorMessage.set(adminApiErrorMessage(error, 'No se pudieron cargar las reservas.'));
    }
  }

  protected statusLabel(status: AdminReservationStatus): string {
    const labels: Record<AdminReservationStatus, string> = {
      pendiente: 'Pendiente',
      confirmada: 'Confirmada',
      completada: 'Completada',
      no_asistio: 'No asistió',
      cancelada: 'Cancelada',
    };
    return labels[status];
  }

  protected statusClass(status: AdminReservationStatus): string {
    if (status === 'pendiente') return 'pending';
    if (status === 'cancelada') return 'cancelled';
    if (status === 'no_asistio') return 'absent';
    return '';
  }

  protected readonly errorMessage = signal('');
}
