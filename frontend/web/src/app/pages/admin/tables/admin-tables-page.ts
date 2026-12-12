import { Component, computed, inject, signal } from '@angular/core';
import { AdminApiService, adminApiErrorMessage } from '../../../core/admin/admin-api.service';

@Component({
  selector: 'app-admin-tables-page',
  templateUrl: './admin-tables-page.html',
  styleUrl: '../admin-shared.css',
})
export class AdminTablesPage {
  protected readonly data = inject(AdminApiService);
  protected readonly filterZone = signal('Todas');
  protected readonly showForm = signal(false);
  protected readonly message = signal('');
  protected readonly error = signal('');
  protected readonly loading = signal(true);
  protected readonly blockStart = signal('');
  protected readonly blockEnd = signal('');
  protected readonly blockTable = signal('');
  protected readonly blockReason = signal('');
  protected readonly visibleTables = computed(() =>
    this.data
      .tables()
      .filter((table) => this.filterZone() === 'Todas' || table.zone === this.filterZone()),
  );

  constructor() {
    void this.load();
  }

  private async load(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    try {
      await Promise.all([this.data.loadTables(), this.data.loadTableBlocks()]);
    } catch (error: unknown) {
      this.error.set(adminApiErrorMessage(error, 'No se pudieron cargar las mesas y bloqueos.'));
    } finally {
      this.loading.set(false);
    }
  }

  protected updateZone(event: Event): void {
    this.filterZone.set((event.target as HTMLSelectElement).value);
  }

  protected updateBlockStart(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.blockStart.set(value);
    if (!this.blockEnd() || this.blockEnd() < value) this.blockEnd.set(value);
  }

  protected updateBlockEnd(event: Event): void {
    this.blockEnd.set((event.target as HTMLInputElement).value);
  }

  protected updateBlockTable(event: Event): void {
    this.blockTable.set((event.target as HTMLSelectElement).value);
  }

  protected updateBlockReason(event: Event): void {
    this.blockReason.set((event.target as HTMLInputElement).value);
  }

  protected async addBlock(event: Event): Promise<void> {
    event.preventDefault();
    const tableNumber = Number(this.blockTable());
    if (
      !tableNumber ||
      !this.blockStart() ||
      !this.blockEnd() ||
      this.blockEnd() < this.blockStart() ||
      !this.blockReason().trim()
    ) {
      this.message.set('Completa la mesa, las fechas y el motivo del bloqueo.');
      return;
    }
    this.error.set('');
    try {
      await this.data.addTableBlock(
        tableNumber,
        this.blockStart(),
        this.blockEnd(),
        this.blockReason(),
      );
      this.blockStart.set('');
      this.blockEnd.set('');
      this.blockTable.set('');
      this.blockReason.set('');
      this.message.set('Bloqueo guardado.');
    } catch (error: unknown) {
      this.error.set(adminApiErrorMessage(error, 'No se pudo guardar el bloqueo.'));
    }
  }

  protected async toggleTable(id: number): Promise<void> {
    const table = this.data.tables().find((item) => item.id === id);
    if (!table) return;
    this.error.set('');
    try {
      await this.data.setTableActive(id, !table.active);
      this.message.set(
        table.active ? `Mesa ${table.number} desactivada.` : `Mesa ${table.number} activada.`,
      );
    } catch (error: unknown) {
      this.error.set(adminApiErrorMessage(error, 'No se pudo actualizar el estado de la mesa.'));
    }
  }

  protected toggleForm(): void {
    this.showForm.update((show) => !show);
    this.message.set('');
  }

  protected async createTable(event: Event): Promise<void> {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const formData = new FormData(form);
    const capacity = Number(formData.get('capacity'));
    const zone = formData.get('zone');
    if (![2, 4, 6, 10].includes(capacity) || (zone !== 'Interior' && zone !== 'Terraza')) {
      this.message.set('Selecciona una capacidad y zona válidas.');
      return;
    }

    this.error.set('');
    try {
      await this.data.createTable(capacity, zone);
      form.reset();
      this.showForm.set(false);
      this.message.set('Mesa añadida.');
    } catch (error: unknown) {
      this.error.set(adminApiErrorMessage(error, 'No se pudo crear la mesa.'));
    }
  }

  protected async removeBlock(id: number): Promise<void> {
    this.error.set('');
    try {
      await this.data.removeTableBlock(id);
      this.message.set('Bloqueo eliminado.');
    } catch (error: unknown) {
      this.error.set(adminApiErrorMessage(error, 'No se pudo eliminar el bloqueo.'));
    }
  }
}
